import hre from "hardhat";
import { CONTRACT_ADDRESS } from "../contracts/address.js";

async function main() {
  const [signer] = await hre.ethers.getSigners();
  const contract = await hre.ethers.getContractAt("VotingSystem", CONTRACT_ADDRESS);

  // Fetch departments
  const departments = await contract.getDepartments();
  console.log("📚 Departments:");
  departments.forEach((dept, index) => {
    console.log(`  ${index + 1}. ${dept}`);
  });
  console.log(`Total Departments: ${departments.length}`);

  // Fetch positions
  const positions = await contract.getPositions();
  console.log("\n🧾 Positions:");
  positions.forEach((pos, index) => {
    console.log(`  ${index + 1}. ${pos}`);
  });
  console.log(`Total Positions: ${positions.length}`);
}

main().catch((error) => {
  console.error("❌ Error checking contract data:", error);
  process.exit(1);
});
