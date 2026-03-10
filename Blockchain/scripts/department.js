import hre from "hardhat";
import { config } from "../config.js";

async function main() {
  try {
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deployer balance:", ethers.utils.formatEther(await deployer.getBalance()));
    
    // Add verification check
    const provider = hre.ethers.provider;
    const code = await provider.getCode(config.CONTRACT_ADDRESS);
    console.log("Contract bytecode length:", code.length);
    if (code === '0x') {
      throw new Error("No contract deployed at address: " + config.CONTRACT_ADDRESS);
    }

    const votingSystem = await hre.ethers.getContractAt("VotingSystem", config.CONTRACT_ADDRESS);
    console.log(`Interacting with VotingSystem at: ${votingSystem.address}`);
    console.log(`Using account: ${deployer.address}`);

    // Test a simple view function first
    const electionStatus = await votingSystem.getElectionStatus();
    console.log("Election status:", electionStatus);
    
    // --- Add Departments ---
    console.log("\n--- Adding Departments ---");
    const departmentsToAdd = ["Arts", "Science", "Engineering", "Business", "Law"];
    const existingDepartments = await votingSystem.getDepartments();

    for (const dept of departmentsToAdd) {
      const exists = existingDepartments.some(
        (d) => d.toLowerCase() === dept.toLowerCase()
      );
      if (exists) {
        console.log(`✔️ "${dept}" already exists`);
        continue;
      }
      try {
        const tx = await votingSystem.addDepartment(dept);
        await tx.wait();
        console.log(`➕ Added department: "${dept}"`);
      } catch (err) {
        console.error(`❌ Failed to add "${dept}":`, err.reason || err.message);
      }
    }

    // --- Add Positions ---
    console.log("\n--- Adding Positions ---");
    const positionsToAdd = ["General Delegate", "Male Delegate", "Female Delegate"];

    console.log("Fetching existing positions...");
    const existingPositions = await votingSystem.getPositions();
    console.log("Existing positions:", existingPositions);

    for (const pos of positionsToAdd) {
        console.log(`Processing position: "${pos}"`);
        const exists = existingPositions.some(
            (p) => p.toLowerCase() === pos.toLowerCase()
        );
        if (exists) {
            console.log(`✔️ "${pos}" already exists`);
            continue;
        }
        try {
            console.log(`Attempting to add position: "${pos}"`);
            const tx = await votingSystem.addPosition(pos);
            console.log("Transaction hash:", tx.hash);
            await tx.wait();
            console.log(`➕ Added position: "${pos}"`);
        } catch (err) {
            console.error(`❌ Failed to add "${pos}":`, {
                reason: err.reason,
                message: err.message,
                code: err.code,
                data: err.data
            });
        }
    }

    console.log("\n✅ Setup completed!");
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
}

main();
