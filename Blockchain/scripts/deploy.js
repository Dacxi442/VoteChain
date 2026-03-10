import hre from "hardhat";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// __dirname workaround in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  const VotingSystem = await hre.ethers.getContractFactory("VotingSystem");
  const contract = await VotingSystem.deploy();

  await contract.deployed();
  const address = contract.address;
  console.log("✅ Contract deployed at:", address);

  // Ensure directory exists
  const contractsDir = path.join(__dirname, "../contracts");
  if (!fs.existsSync(contractsDir)) {
    fs.mkdirSync(contractsDir);
  }

  // Save ABI and address
  fs.writeFileSync(
    path.join(contractsDir, "address.js"),
    `export const CONTRACT_ADDRESS = \"${address}\";`
  );

  fs.copyFileSync(
    path.join(__dirname, "../artifacts/contracts/VotingSystem.sol/VotingSystem.json"),
    path.join(contractsDir, "VotingSystem.json")
  );
  
  console.log("📁 ABI and address synced");
}

main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exitCode = 1;
});
