  // File: blockchain-shared/scripts/results.js
  import { getContract } from "../utils/contractInstance.js";
  
  export async function getResults() {
    const contract = getContract();
    try {
      const results = await contract.getResults();
      console.log("📊 Results:", results);
      return results;
    } catch (err) {
      console.error("❌ Error getting results:", err.message);
    }
  }
  