import { vote as voteOnChain, getContract } from '../../../../../../Blockchain/scripts/vote.js';
import VotingService from './VotingService';

// Helper to parse revert reason from error object
function parseRevertReason(err) {
  // Try to extract revert reason from error data/message
  if (err && err.data && err.data.message) {
    return err.data.message;
  }
  if (err && err.message) {
    return err.message;
  }
  return 'Transaction reverted for unknown reason';
}

export async function submitVotesToBlockchain(votes) {
  try {
    // 1. Prepare data
    const candidateIds = Object.values(votes).map(id => parseInt(id));
const electionEnd = await getContract.electionEndTime();
if (Math.floor(Date.now() / 1000) > Number(electionEnd)) {
    throw new Error("Election ended");
}

try {
    const gasEstimate = await getContract.estimateGas.voteForMultipleCandidates(candidateIds);
    const tx = await getContract.voteForMultipleCandidates(candidateIds, {
        gasLimit: gasEstimate.mul(2) // safe buffer
    });
    await tx.wait();
} catch (err) {
    console.error("Vote submission error:", err);
    throw new Error(parseRevertReason(err));
}

    // 2. Submit to blockchain
    const blockchainResult = await voteOnChain(candidateIds);
    if (!blockchainResult.success) {
      throw {
        message: blockchainResult.error,
        type: 'BLOCKCHAIN_ERROR',
        isBlocking: true,
        txHash: blockchainResult.txHash
      };
    }

    // 3. Record in backend
    const backendResult = await VotingService.submitVotes({
      txHash: blockchainResult.txHash,
      candidateIds
    });

    return {
      success: true,
      txHash: blockchainResult.txHash,
      backendResult
    };

  } catch (error) {
    console.error('Vote submission error:', error);

    // Handle backend recording failures
    if (error.isBackendError && error.txHash) {
      return {
        partialSuccess: true,
        txHash: error.txHash,
        error: 'Vote succeeded on blockchain but backend recording failed',
        recoveryInstructions: 'Contact support with your transaction hash'
      };
    }

    return {
      success: false,
      error: error.message,
      errorType: error.type || 'UNKNOWN_ERROR',
      isBlocking: error.isBlocking !== false,
      txHash: error.txHash
    };
  }
}

// Enhanced vote counts with caching
const voteCountsCache = { timestamp: 0, data: null };
const CACHE_TTL = 30000; // 30 seconds

export async function getVoteCounts() {
  try {
    // Return cached data if valid
    if (voteCountsCache.data && Date.now() - voteCountsCache.timestamp < CACHE_TTL) {
      return { 
        success: true, 
        counts: voteCountsCache.data,
        cached: true 
      };
    }

    const contract = getContract();
    const counts = await contract.getVoteCounts();
    
    // Update cache
    voteCountsCache.data = counts;
    voteCountsCache.timestamp = Date.now();

    return {
      success: true,
      counts,
      cached: false
    };
  } catch (error) {
    console.error('Error fetching vote counts:', error);
    
    // Return cached data even if stale when possible
    if (voteCountsCache.data) {
      return {
        success: false,
        error: error.message,
        counts: voteCountsCache.data,
        cached: true,
        stale: true
      };
    }

    return {
      success: false,
      error: error.message
    };
  }
}


