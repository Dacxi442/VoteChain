import { execSync } from "child_process";

try {
  console.log("📦 Compiling contract...");
  execSync("npx hardhat compile", { stdio: "inherit" });
  console.log("✅ Compile complete");
} catch (err) {
  console.error("❌ Compilation failed:", err.message);
}
