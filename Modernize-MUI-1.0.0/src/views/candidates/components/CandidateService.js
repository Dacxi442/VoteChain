// candidate.service.js
import axios from 'axios';
import { CandidateBlockchainService } from '@blockchain/scripts/candidate.js';

const API_BASE_URL = 'http://localhost:5001/api/candidates';

/* ---------- Custom Error Classes ---------- */
class DatabaseError extends Error {
  constructor(message, originalError = null) {
    super(message);
    this.name = 'DatabaseError';
    this.originalError = originalError;
  }
}

class BlockchainError extends Error {
  constructor(message, originalError = null) {
    super(message);
    this.name = 'BlockchainError';
    this.originalError = originalError;
  }
}
/* ---------- Helpers ---------- */
const unwrap = (res) => res?.data?.data ?? res?.data ?? res;
const toIdStr = (v) => (v === null || v === undefined ? null : v.toString());

/**
 * Build a fast lookup map from the blockchain snapshot:
 * key = id (string), value = { voteCount, isVerified, isActive }
 */
const buildChainIndex = (snapshot) => {
  if (!snapshot || !snapshot.ids) return new Map();

  const m = new Map();
  const { ids, voteCounts, isVerified, isActive } = snapshot;

  for (let i = 0; i < ids.length; i++) {
    const key = toIdStr(ids[i]);
    m.set(key, {
      voteCount: Number(voteCounts[i] ?? 0),
      isVerified: !!isVerified[i],
      isActive: isActive ? !!isActive[i] : true
    });
  }
  return m;
};

export const CandidateService = {
  /* -------------------- CREATE -------------------- */
  async createCandidate(formData) {
    try {
      const response = await axios.post(API_BASE_URL, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: 'application/json',
        },
      });
      return unwrap(response);
    } catch (error) {
      throw new DatabaseError(
        `Failed to create candidate: ${error.response?.data?.message || error.message}`,
        error
      );
    }
  },

  /* -------------------- READ (MERGED) -------------------- */
  async fetchCandidates() {
    try {
      // 1) DB
      const dbResponse = await axios.get(API_BASE_URL);
      const dbCandidates = unwrap(dbResponse) ?? [];

      // 2) Blockchain snapshot (safe)
      let chainIndex = new Map();
      try {
        const blockchainCandidates = await CandidateBlockchainService.getAllCandidates();
        chainIndex = buildChainIndex(blockchainCandidates);
      } catch (chainErr) {
        console.warn('⚠️ Blockchain snapshot unavailable, proceeding with DB only:', chainErr?.message || chainErr);
      }

      // 3) Merge
      return dbCandidates.map((c) => {
        const key = toIdStr(c.blockchainId);
        const chainRow = key ? chainIndex.get(key) : undefined;

        const isVerified = !!(chainRow && chainRow.isVerified);
        const voteCount = isVerified && chainRow ? chainRow.voteCount : 0;

        return { ...c, isVerified, voteCount };
      });
    } catch (error) {
      console.error('❌ Failed to fetch candidates:', error.message);
      throw new DatabaseError(`Failed to fetch candidates: ${error.message}`, error);
    }
  },

  /* -------------------- UPDATE (PROFILE) -------------------- */
  async updateCandidate(id, formData) {
    try {
      // Block edits to verified candidates
      const { data } = await axios.get(`${API_BASE_URL}/${id}`);
      const candidate = unwrap(data);
      if (candidate?.isVerified) {
        throw new DatabaseError('Cannot update a verified candidate.');
      }

      const response = await axios.put(`${API_BASE_URL}/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Accept: 'application/json',
        },
      });
      return unwrap(response);
    } catch (error) {
      throw new DatabaseError(
        `Failed to update candidate: ${error.response?.data?.message || error.message}`,
        error
      );
    }
  },

  /* -------------------- DELETE -------------------- */
  async deleteCandidate(id) {
    try {
      // Optional: fetch to see if there is a blockchainId
      const { data } = await axios.get(`${API_BASE_URL}/${id}`);
      const candidate = unwrap(data);
      const blockchainId = candidate?.blockchainId;

      await axios.delete(`${API_BASE_URL}/${id}`);

      // Only attempt blockchain-side deletion if the method exists
      if (blockchainId && typeof CandidateBlockchainService.markAsDeleted === 'function') {
        try {
          await CandidateBlockchainService.markAsDeleted(blockchainId);
        } catch (bcError) {
          // Don't block DB deletion if on-chain "delete" fails / isn't supported
          console.warn('⚠️ Blockchain deletion failed (non-fatal):', bcError?.message || bcError);
        }
      }

      return { success: true };
    } catch (error) {
      throw new DatabaseError(
        `Failed to delete candidate: ${error.response?.data?.message || error.message}`,
        error
      );
    }
  },

  /* -------------------- VERIFY / UNVERIFY -------------------- */
  async updateVerification(id, isVerified) {
    try {
      // 1) Fetch current candidate (for name/department/position)
      const { data } = await axios.get(`${API_BASE_URL}/${id}`);
      const candidate = unwrap(data);

      if (!candidate) {
        throw new DatabaseError('Candidate not found.');
      }

      // UNVERIFY FLOW
      if (!isVerified) {
        // Step 1: flip flag
        await axios.patch(`${API_BASE_URL}/${id}/verify`, { isVerified: false });

        // Step 2: clear blockchain metadata
        await axios.patch(`${API_BASE_URL}/${id}/blockchain`, {
          blockchainId: null,
          blockchainTx: null,
        });

        // Step 3: return fresh candidate from DB
        const fresh = await axios.get(`${API_BASE_URL}/${id}`);
        return unwrap(fresh);
      }

      // VERIFY FLOW
      // 2) Add to blockchain
      const result = await CandidateBlockchainService.addCandidate(
        candidate.name,
        candidate.department,
        candidate.position
      );

      

      if (!result?.success) {
        throw new BlockchainError(`Blockchain error: ${result?.error || 'Unknown failure'}`);
      }

      // 3) Mark verified in DB
      await axios.patch(`${API_BASE_URL}/${id}/verify`, { isVerified: true });

      // 4) Save blockchain refs
      await axios.patch(`${API_BASE_URL}/${id}/blockchain`, {
        blockchainId: result.candidateId,
        blockchainTx: result.txHash,
      });

      // 5) Return fresh candidate (single object) — perfect for your onUpdate()
      const fresh = await axios.get(`${API_BASE_URL}/${id}`);
      return unwrap(fresh);
    } catch (error) {
      console.error('❌ Verification failed:', error.message);
      // Bubble up appropriately typed error
      if (error instanceof BlockchainError || error instanceof DatabaseError) throw error;
      throw new Error(error.message || 'Verification failed');
    }
  },

  /* -------------------- HEALTH: checkBlockchainConnection -------------------- */
  async checkBlockchainConnection() {
    try {
      // If this call succeeds, we consider the chain reachable
      const status = await CandidateBlockchainService.getElectionStatus();
      // You can enhance this to actually fetch network/chainId if you expose it in your blockchain layer
      return { connected: true, network: 'Sepolia', chainId: 11155111, status };
    } catch (err) {
      return { connected: false, error: err?.message || 'Unable to reach blockchain' };
    }
  },
};
