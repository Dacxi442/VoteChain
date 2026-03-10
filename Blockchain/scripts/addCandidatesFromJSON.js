import hre from "hardhat";
import { config } from "../config.js";
import { ethers } from "ethers";

const FALLBACK_GAS_ADD = ethers.BigNumber.from("300000");
const FALLBACK_GAS_VERIFY = ethers.BigNumber.from("150000");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("🔐 Deployer:", deployer.address);
  console.log("💰 Balance:", hre.ethers.utils.formatEther(await deployer.getBalance()), "ETH");

  // Check contract existence
  const code = await hre.ethers.provider.getCode(config.CONTRACT_ADDRESS);
  if (code === "0x") throw new Error(`❌ Contract not found at ${config.CONTRACT_ADDRESS}`);

  const votingSystem = await hre.ethers.getContractAt("VotingSystem", config.CONTRACT_ADDRESS);
  console.log(`✅ Connected to VotingSystem at ${votingSystem.address}`);

  // Fetch existing candidates
  const [ids, names, departments, positions, , , verifiedFlags] = await votingSystem.getAllCandidates();

  // Format existing candidates
  const existingCandidates = names.map((n, i) => ({
    id: ids[i].toNumber(),
    name: names[i],
    position: positions[i],
    department: departments[i],
    isVerified: verifiedFlags[i]
  }));

  const candidates = [
    { name: "Nik Suzzie", position: "Male Delegate", department: "Business" },
    { name: "Bien Baraza", position: "General Delegate", department: "Business" },
    { name: "John Gpt", position: "Female Delegate", department: "Business" },
    { name: "Jennifer takiona", position: "Female Delegate", department: "Business" },
    { name: "Ochran Ongeri", position: "Male Delegate", department: "Business" },
    { name: "Felix Kamau", position: "Male Delegate", department: "Business" },
    { name: "Jerry Campiano", position: "Female Delegate", department: "Business" },
    { name: "Mary Anne", position: "General Delegate", department: "Business" },
    { name: "Ray Hamilton", position: "General Delegate", department: "Business" },
    { name: "Esther Wendy", position: "Female Delegate", department: "Business" },
    { name: "John Simba", position: "Female Delegate", department: "Arts" }
  ];

  for (const { name, position, department } of candidates) {
    const trimmedName = name.trim();
    const trimmedPosition = position.trim();
    const trimmedDepartment = department.trim();

    const match = existingCandidates.find(c =>
      c.name === trimmedName &&
      c.position === trimmedPosition &&
      c.department === trimmedDepartment
    );

    try {
      let candidateId;

      if (match) {
        console.log(`🔁 Candidate "${name}" already exists with ID ${match.id}`);
        candidateId = match.id;
      } else {
        // Estimate gas for addCandidate
        let gasLimitAdd = FALLBACK_GAS_ADD;
        try {
          gasLimitAdd = await votingSystem.estimateGas.addCandidate(trimmedName, trimmedDepartment, trimmedPosition);
          gasLimitAdd = gasLimitAdd.mul(110).div(100); // +10%
        } catch (e) {
          console.warn(`⚠️ Gas estimation for addCandidate failed, using fallback: ${FALLBACK_GAS_ADD.toString()}`);
        }

        const tx = await votingSystem.addCandidate(
          trimmedName,
          trimmedDepartment,
          trimmedPosition,
          { gasLimit: gasLimitAdd }
        );
        const receipt = await tx.wait();

        const event = receipt.events.find((e) => e.event === "CandidateAdded");
        candidateId = event?.args?.id?.toNumber();

        if (candidateId === undefined) throw new Error("CandidateAdded event missing or malformed");
        console.log(`✅ Candidate "${name}" added with ID ${candidateId} (Tx: ${tx.hash})`);
      }

      // Verify candidate
      let gasLimitVerify = FALLBACK_GAS_VERIFY;
      try {
        gasLimitVerify = await votingSystem.estimateGas.verifyCandidate(candidateId);
        gasLimitVerify = gasLimitVerify.mul(110).div(100);
      } catch (e) {
        console.warn(`⚠️ Gas estimation for verifyCandidate failed, using fallback: ${FALLBACK_GAS_VERIFY.toString()}`);
      }

      const verifyTx = await votingSystem.verifyCandidate(candidateId, { gasLimit: gasLimitVerify });
      await verifyTx.wait();

      console.log(`🔐 Candidate "${name}" verified (ID ${candidateId})`);
    } catch (err) {
      console.error(`❌ Error for candidate "${name}":`, err.reason || err.message || err);
    }

    console.log("----------------------------------------------------");
  }

  console.log("🎯 All candidates processed.");
}

main().catch((err) => {
  console.error("💥 Script Error:", err.message || err);
  process.exit(1);
});
