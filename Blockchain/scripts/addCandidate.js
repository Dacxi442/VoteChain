import hre from "hardhat";
import { CONTRACT_ADDRESS } from "../contracts/address.js";

const candidate = {
  name: "Bien Baraza",
  department: "Business",
  position: "General Delegate",
};

async function main() {
  const [signer] = await hre.ethers.getSigners();
  const contract = await hre.ethers.getContractAt("VotingSystem", CONTRACT_ADDRESS, signer);

  const departments = await contract.getDepartments();
  const positions = await contract.getPositions();

  console.log("📚 Available Departments:", departments);
  console.log("🧾 Available Positions:", positions);

  const deptExists = departments.includes(candidate.department);
  const posExists = positions.includes(candidate.position);

  if (!deptExists) {
    console.error(`❌ Department "${candidate.department}" not found.`);
    return;
  }

  if (!posExists) {
    console.error(`❌ Position "${candidate.position}" not found.`);
    return;
  }

  console.log(`✅ Adding candidate "${candidate.name}" for ${candidate.department} - ${candidate.position}...`);

  try {
    const tx = await contract.addCandidate(
      candidate.name,
      candidate.department,
      candidate.position,
      { gasLimit: 300_000 } // Avoid estimation error for now
    );
    console.log("⏳ Waiting for transaction...");
    await tx.wait();
    console.log("✅ Candidate added successfully!");
  } catch (err) {
    console.error("❌ Failed to add candidate:");
    if (err.error && err.error.message) {
      console.error("Reason:", err.error.message);
    } else {
      console.error(err);
    }
  }
}

main().catch((err) => {
  console.error("❌ Script Error:", err);
  process.exit(1);
});
