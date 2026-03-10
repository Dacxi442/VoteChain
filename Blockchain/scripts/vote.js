import { getContract } from "../utils/contractInstance.js";
import { ethers } from 'ethers';

const GAS_LIMIT_BUFFER_PERCENT = 20; // 20% buffer
const DEFAULT_GAS_LIMIT = 500000; // Fallback gas limit

/**
 * Submits votes with gas estimation and comprehensive error handling
 * @param {number[]} candidateIds - Array of candidate IDs
 * @returns {Promise<{success: boolean, txHash?: string, error?: string, errorType?: string}>}
 */
async function vote(candidateIds) {
  try {
    const contract = getContract();
    
    // 1. Pre-flight checks
    const electionStatus = await contract.getElectionStatus();
    if (electionStatus.state !== 1) {
      return {
        success: false,
        error: electionStatus.state === 0 ? "Election not started" : "Election ended",
        errorType: "ELECTION_STATE_ERROR"
      };
    }

    // 2. Gas estimation with buffer
    let gasEstimate;
    try {
      gasEstimate = await contract.estimateGas.voteForMultipleCandidates(candidateIds);
      gasEstimate = gasEstimate.mul(100 + GAS_LIMIT_BUFFER_PERCENT).div(100);
    } catch (estimateError) {
      console.warn("Gas estimation failed, using default:", estimateError);
      gasEstimate = DEFAULT_GAS_LIMIT;
    }

    // 3. Transaction execution
    const tx = await contract.voteForMultipleCandidates(candidateIds, {
      gasLimit: gasEstimate
    });
    
    // 4. Transaction receipt with timeout
    const receipt = await Promise.race([
      tx.wait(),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Transaction timeout")), 60000)
    )]);

    if (!receipt || receipt.status !== 1) {
      throw new Error("Transaction failed on-chain");
    }

    return {
      success: true,
      txHash: receipt.transactionHash,
      gasUsed: receipt.gasUsed.toString()
    };

  } catch (err) {
    console.error("Voting error:", err);
    
    // Classify error types
    let errorType = "BLOCKCHAIN_ERROR";
    if (err.message.includes("Voter not verified")) errorType = "VERIFICATION_ERROR";
    if (err.message.includes("Already voted")) errorType = "DUPLICATE_VOTE_ERROR";
    if (err.message.includes("Department mismatch")) errorType = "DEPARTMENT_ERROR";
    if (err.message.includes("Transaction timeout")) errorType = "TIMEOUT_ERROR";

    return {
      success: false,
      error: err.reason || err.message,
      errorType,
      candidateIds // Return attempted votes for debugging
    };
  }
}

/**
 * Checks if voter is verified on blockchain
 * @param {string} voterAddress 
 * @returns {Promise<{success: boolean, verified?: boolean, error?: string}>}
 */
async function checkVoterVerification(voterAddress) {
  try {
    const contract = getContract();
    const [registered, verified] = await contract.getVoterStatus(voterAddress);
    
    return {
      success: true,
      registered,
      verified
    };
  } catch (err) {
    console.error("Verification check error:", err);
    return {
      success: false,
      error: err.message
    };
  }
}

/**
 * Gets all candidates data
 * @returns {Promise<{success: boolean, candidates?: Array, error?: string}>}
 */
async function getAllCandidates() {
  try {
    const contract = getContract();
    const result = await contract.getAllCandidates();
    
    // Transform into array of candidate objects
    const candidates = result[0].map((id, index) => ({
      id: id.toString(),
      name: result[1][index],
      department: result[2][index],
      position: result[3][index],
      voteCount: result[4][index].toString(),
      isActive: result[5][index],
      isVerified: result[6][index]
    }));
    
    return {
      success: true,
      candidates
    };
  } catch (err) {
    console.error("Get candidates error:", err);
    return {
      success: false,
      error: err.message
    };
  }
}

/**
 * Gets election status
 * @returns {Promise<{success: boolean, status?: {state: number, start: number, end: number}, error?: string}>}
 */
async function getElectionStatus() {
  try {
    const contract = getContract();
    const [state, start, end] = await contract.getElectionStatus();
    
    return {
      success: true,
      status: {
        state: state, // 0=NotStarted, 1=Ongoing, 2=Ended
        start: start.toString(),
        end: end.toString()
      }
    };
  } catch (err) {
    console.error("Get election status error:", err);
    return {
      success: false,
      error: err.message
    };
  }
}

/**
 * Gets voter's department
 * @param {string} voterAddress 
 * @returns {Promise<{success: boolean, department?: string, error?: string}>}
 */
async function getVoterDepartment(voterAddress) {
  try {
    const contract = getContract();
    const department = await contract.getVoterDepartment(voterAddress);
    
    return {
      success: true,
      department
    };
  } catch (err) {
    console.error("Get department error:", err);
    return {
      success: false,
      error: err.message
    };
  }
}

// /**
//  * Verify voters on blockchain
//  * @param {string[]} walletAddresses - Array of voter wallet addresses
//  * @returns {Promise<{success: boolean, txHash?: string, error?: string}>}
//  */
// /**
//  * Verify single voter on blockchain
//  * @param {string} walletAddress - Voter's wallet address
//  * @returns {Promise<{success: boolean, txHash?: string, error?: string}>}
//  */
// export async function verifyVoter(walletAddress) {
//   try {
//     const contract = getContract();
//     const tx = await contract.verifyVoter(walletAddress);
//     const receipt = await tx.wait();

//     return {
//       success: receipt.status === 1,
//       txHash: receipt.transactionHash
//     };
//   } catch (error) {
//     console.error('Verification error:', error);
//     return {
//       success: false,
//       error: error.reason || error.message
//     };
//   }
// }

// /**
//  * Verify multiple voters (sequential processing)
//  * @param {string[]} walletAddresses - Array of voter wallet addresses
//  * @returns {Promise<Array<{success: boolean, txHash?: string, error?: string}>>}
//  */
// export async function verifyVoters(walletAddresses) {
//   const results = [];
//   for (const address of walletAddresses) {
//     const result = await verifyVoter(address);
//     results.push(result);
//     if (!result.success) break; // Optional: stop on first error
//   }
//   return results;
// }

/**
 * Register and verify a voter on-chain
 * Only admin wallet can perform this
 * @param {string} voterAddress - Voter's wallet address
 * @param {string} voterDepartment - Voter's department
 * @returns {Promise<{success: boolean, txHash?: string, error?: string}>}
 */
export async function registerAndVerifyVoter(walletAddress, department) {
  const contract = getContract();

  try {
    if (!walletAddress || !ethers.utils.isAddress(walletAddress)) {
      throw new Error("Invalid wallet address");
    }

    if (!department || typeof department !== 'string') {
      throw new Error("Invalid department");
    }

    // --- Register voter ---
    let registerTx;
    try {
      registerTx = await contract.registerVoter(walletAddress, department);
      console.log("Registering voter, tx hash:", registerTx.hash);
      await registerTx.wait();
    } catch (registerErr) {
      const reason = registerErr?.error?.message || registerErr?.reason || registerErr.message;
      if (reason.includes("already registered")) {
        console.warn("Voter already registered, continuing to verification.");
      } else {
        throw new Error(`Registration failed: ${reason}`);
      }
    }

    // --- Verify voter ---
    let verifyTx;
    try {
      verifyTx = await contract.verifyVoter(walletAddress);
      console.log("Verifying voter, tx hash:", verifyTx.hash);
      const receipt = await verifyTx.wait();
      return {
        success: receipt.status === 1,
        txHash: verifyTx.hash
      };
    } catch (verifyErr) {
      const reason = verifyErr?.error?.message || verifyErr?.reason || verifyErr.message;
      throw new Error(`Verification failed: ${reason}`);
    }

  } catch (error) {
    console.error('Register+Verify error:', error);
    return {
      success: false,
      error: error.message
    };
  }
}


// Single export object at the end
export { 
  getContract,
  vote,
  checkVoterVerification,
  getAllCandidates,
  getElectionStatus,
  getVoterDepartment,
  // registerAndVerifyVoter
  // verifyVoters,
  // verifyVoter
};