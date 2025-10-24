const hre = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  const registrarAddress = process.env.REGISTRAR_ADDRESS || "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC";
  
  console.log("📋 Adding Registrar to Blockchain");
  console.log("==================================");
  
  // Load deployment
  const deploymentPath = path.join(__dirname, '../deployments/latest.json');
  const deployment = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));
  const contractAddress = deployment.contractAddress;
  
  console.log(`Contract: ${contractAddress}`);
  console.log(`New Registrar: ${registrarAddress}`);
  
  // Get contract
  const LandRegistry = await hre.ethers.getContractFactory("LandRegistry");
  const contract = await LandRegistry.attach(contractAddress);
  
  // Check if already registrar
  const isAlready = await contract.isRegistrar(registrarAddress);
  if (isAlready) {
    console.log("✅ Already a registrar!");
    return;
  }
  
  // Add registrar
  console.log("\n🔄 Adding as registrar...");
  const tx = await contract.addRegistrar(registrarAddress);
  await tx.wait();
  console.log("✅ Successfully added as registrar!");
  
  // Verify
  const isNow = await contract.isRegistrar(registrarAddress);
  console.log(`✅ Verified: ${isNow ? "YES" : "NO"}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
