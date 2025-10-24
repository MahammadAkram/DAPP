const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

async function main() {
  console.log("Starting deployment...\n");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH\n");

  // Deploy LandRegistry contract
  console.log("Deploying LandRegistry contract...");
  const LandRegistry = await ethers.getContractFactory("LandRegistry");
  const landRegistry = await LandRegistry.deploy();
  
  await landRegistry.waitForDeployment();
  const contractAddress = await landRegistry.getAddress();
  
  console.log("✅ LandRegistry deployed to:", contractAddress);
  console.log("✅ Deployer is set as the first registrar\n");

  // Save contract address and ABI
  const deploymentInfo = {
    contractAddress: contractAddress,
    deployer: deployer.address,
    network: (await ethers.provider.getNetwork()).name,
    timestamp: new Date().toISOString()
  };

  // Save to JSON file
  const deploymentPath = path.join(__dirname, '../deployments');
  if (!fs.existsSync(deploymentPath)) {
    fs.mkdirSync(deploymentPath, { recursive: true });
  }

  fs.writeFileSync(
    path.join(deploymentPath, 'latest.json'),
    JSON.stringify(deploymentInfo, null, 2)
  );

  // Save ABI for frontend
  const artifactPath = path.join(__dirname, '../artifacts/contracts/LandRegistry.sol/LandRegistry.json');
  const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
  
  const abiPath = path.join(deploymentPath, 'LandRegistry.abi.json');
  fs.writeFileSync(abiPath, JSON.stringify(artifact.abi, null, 2));

  console.log("📄 Deployment info saved to:", path.join(deploymentPath, 'latest.json'));
  console.log("📄 Contract ABI saved to:", abiPath);
  console.log("\n" + "=".repeat(60));
  console.log("IMPORTANT: Update your frontend .env file with:");
  console.log("REACT_APP_CONTRACT_ADDRESS=" + contractAddress);
  console.log("=".repeat(60) + "\n");

  // Verify initial state
  console.log("Verifying contract...");
  const isRegistrar = await landRegistry.isRegistrar(deployer.address);
  console.log("Deployer is registrar:", isRegistrar);
  
  const totalParcels = await landRegistry.getTotalParcels();
  console.log("Total parcels registered:", totalParcels.toString());

  console.log("\n✅ Deployment completed successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
