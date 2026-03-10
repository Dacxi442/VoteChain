import { getContract } from "../utils/contractInstance.js";

export const CandidateBlockchainService = {
  async addCandidate(name, department, position) {
  try {
    const contract = getContract();

    // 1. Clean user inputs
    const cleanName = name.trim();
    const cleanDept = department.trim();
    const cleanPos = position.trim();

    console.log(`[DEBUG] 🧼 Cleaned Candidate:`, {
      name: cleanName,
      department: cleanDept,
      position: cleanPos
    });

    // 2. Fetch on-chain departments and positions for validation
    const onChainDepartments = await contract.getDepartments();
    const onChainPositions = await contract.getPositions();

    console.log("[CHECK] ✅ Departments on chain:", onChainDepartments);
    console.log("[CHECK] ✅ Positions on chain:", onChainPositions);

    if (!onChainDepartments.includes(cleanDept)) {
      throw new Error(`❌ Department "${cleanDept}" does not exist on chain`);
    }

    if (!onChainPositions.includes(cleanPos)) {
      throw new Error(`❌ Position "${cleanPos}" does not exist on chain`);
    }

    // 3. Estimate gas with buffer to prevent out-of-gas reverts
    const estimatedGas = await contract.estimateGas.addCandidate(
      cleanName, cleanDept, cleanPos
    );

    const gasLimit = estimatedGas.mul(12).div(10); // 20% buffer
    console.log(`[GAS] ⛽ Estimated: ${estimatedGas.toString()}, Buffer Applied: ${gasLimit.toString()}`);

    // 4. Send transaction
    const tx = await contract.addCandidate(
      cleanName,
      cleanDept,
      cleanPos,
      { gasLimit }
    );

    console.log("[TX] 📤 Sending addCandidate transaction...");
    const receipt = await tx.wait();
    console.log("[TX] ✅ Confirmed. Hash:", receipt.transactionHash);

    // 5. Parse emitted event
    const event = receipt.events?.find(e => e.event === "CandidateAdded");
    const candidateId = event?.args?.id?.toNumber?.();

    return {
      success: true,
      candidateId,
      txHash: receipt.transactionHash
    };
  } catch (error) {
    // 6. Report with more context
    const reason = error?.reason || error?.error?.message || error?.data?.message || error?.message || "Unknown error";
    console.error("[ERROR] ❌ addCandidate failed:", reason);

    return {
      success: false,
      error: reason
    };
  }
}
,

  async verifyVoter(voterAddress) {
    const contract = getContract();
    try {
      const tx = await contract.verifyVoter(voterAddress);
      await tx.wait();
      return { success: true, txHash: tx.hash };
    } catch (err) {
      console.error("❌ Error verifying voter:", err.message);
      return { success: false, error: err.message };
    }
  },

  async getElectionStatus() {
    const contract = getContract();
    try {
      return await contract.electionState();
    } catch (err) {
      console.error("❌ Error getting election status:", err.message);
      return 0; // NotStarted
    }
  },

    async getAllCandidates() {
    const contract = getContract();
    try {
      const result = await contract.getAllCandidates();

      // Destructure and normalize
      const [ids, names, departments, positions, voteCounts, isActiveList, isVerifiedList] = result;

      return {
        ids: ids.map(id => id.toNumber?.() ?? id),
        names,
        departments,
        positions,
        voteCounts: voteCounts.map(v => v.toNumber?.() ?? v),
        isActive: isActiveList,
        isVerified: isVerifiedList
      };
    } catch (error) {
      console.error("❌ Error in getAllCandidates:", error.message);
      throw new Error("Unable to retrieve blockchain candidates");
    }
  }

};
