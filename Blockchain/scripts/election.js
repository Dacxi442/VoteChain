import { getContract } from "../utils/contractInstance.js";
import { config } from "../config.js";
import { ethers } from "ethers";

const DEFAULT_CONTRACT_ADDRESS = config.CONTRACT_ADDRESS;
const BUFFER_SECONDS = 120; // 2 minutes buffer
const FALLBACK_GAS_LIMIT = ethers.BigNumber.from("5000000"); // Increased fallback gas

/**
 * Starts an election by calling the contract with provided timestamps.
 * @param {number} startTime - UNIX timestamp (seconds) for start
 * @param {number} endTime - UNIX timestamp (seconds) for end
 * @param {string} contractAddress - Optional contract override
 */
const startElection = async (startTime, endTime, contractAddress = DEFAULT_CONTRACT_ADDRESS) => {
  
  
  try {
    
    // Initial validation
    if (!startTime || !endTime || isNaN(startTime) || isNaN(endTime)) {
      throw new Error("Start and end times must be valid UNIX timestamps.");
    }

    

    const now = Math.floor(Date.now() / 1000);
    let adjustedStartTime = startTime;

    // Adjust start time if too close to current time
    if (startTime < now + BUFFER_SECONDS) {
      adjustedStartTime = now + BUFFER_SECONDS;
      console.log(`[INFO] Adjusted start time from ${startTime} to ${adjustedStartTime}`);
    }

    // Validate time relationship
    if (adjustedStartTime >= endTime) {
      throw new Error("Adjusted start time must be before end time.");
    }

    const contracts = getContract();
const [ids, names, departments, positions, votes, actives, verified] = await contracts.getAllCandidates();

console.log("Candidates Found:", ids.length);
verified.forEach((v, i) => {
  console.log(`ID ${ids[i]}: ${names[i]} (${positions[i]} - ${departments[i]}) | Verified: ${v}`);
});

    // Contract address validation
    if (!contractAddress || typeof contractAddress !== 'string' || contractAddress.length !== 42) {
      console.warn(`[WARNING] Invalid contract address: "${contractAddress}". Using default.`);
      contractAddress = DEFAULT_CONTRACT_ADDRESS;
    }

    const contract = await getContract(contractAddress);
    if (!contract.startElection) {
      throw new Error("startElection method not found in contract.");
    }

    console.log("[DEBUG] Starting election with:", { 
      contractAddress, 
      originalStart: startTime,
      adjustedStart: adjustedStartTime,
      endTime 
    });

    // Gas estimation with error details
    let gasLimit = FALLBACK_GAS_LIMIT;
    try {
      const estimatedGas = await contract.estimateGas.startElection(adjustedStartTime, endTime);
      gasLimit = estimatedGas.mul(120).div(100); // Add 20% buffer
      console.log("[DEBUG] Gas estimation successful:", gasLimit.toString());
    } catch (estimationError) {
      console.warn("[WARNING] Gas estimation failed:", estimationError.reason || estimationError.message);
      console.warn(`[WARNING] Using fallback gas limit: ${gasLimit.toString()}`);
    }

    // Execute transaction
    const tx = await contract.startElection(adjustedStartTime, endTime, { 
      gasLimit,
      gasPrice: await contract.provider.getGasPrice() // Explicit gas price
    });

    console.log("[DEBUG] Transaction submitted, waiting for confirmation...");
    const receipt = await tx.wait();

    if (receipt.status === 0) {
      throw new Error("Transaction reverted in the blockchain");
    }

    console.log("[DEBUG] Election started successfully. TX:", tx.hash);

    return {
      success: true,
      message: "Election started successfully!",
      txHash: tx.hash,
      adjustedStartTime // Return the actual used start time
    };
  } catch (error) {
    console.error("Start election error:", error);
    
    // Enhanced error message
    let errorMessage = "Failed to start election";
    if (error.reason) {
      errorMessage += `: ${error.reason}`;
    } else if (error.data?.message) {
      errorMessage += `: ${error.data.message}`;
    } else if (error.message) {
      errorMessage += `: ${error.message}`;
    }

    throw new Error(errorMessage);
  }
};

/**
 * Ends the election.
 * @param {string} contractAddress - Optional contract override
 */
const endElection = async (contractAddress = DEFAULT_CONTRACT_ADDRESS) => {
  try {
    if (!contractAddress || typeof contractAddress !== 'string' || contractAddress.length !== 42) {
      console.warn(`[WARNING] Invalid contract address: "${contractAddress}". Using default.`);
      contractAddress = DEFAULT_CONTRACT_ADDRESS;
    }

    const contract = await getContract(contractAddress);
    if (!contract.endElection) {
      throw new Error("endElection method not found in contract.");
    }

    console.log("[DEBUG] Ending election:", { contractAddress });

    let gasLimit;
    try {
      gasLimit = await contract.estimateGas.endElection();
    } catch {
      gasLimit = ethers.BigNumber.from("150000");
      console.warn("[WARNING] Gas estimation failed. Using fallback.");
    }

    const tx = await contract.endElection({ gasLimit });
    await tx.wait();

    console.log("[DEBUG] Election ended TX:", tx.hash);

    return {
      success: true,
      message: "Election ended!",
      txHash: tx.hash,
    };
  } catch (error) {
    console.error("End election error:", error);
    throw new Error(error?.reason || error?.message || "Failed to end election on blockchain.");
  }
};

export {
  startElection,
  endElection
};
