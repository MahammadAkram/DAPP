const hre = require("hardhat");

async function main() {
  console.log("🔍 Checking Registrar Status");
  console.log("============================");
  
  const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  const userAddress = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
  
  console.log("Contract:", contractAddress);
  console.log("User:", userAddress);
  
  const LandRegistry = await hre.ethers.getContractFactory("LandRegistry");
  const contract = await LandRegistry.attach(contractAddress);
  
  const isRegistrar = await contract.isRegistrar(userAddress);
  
  console.log("\n============================");
  console.log("IS REGISTRAR:", isRegistrar);
  console.log("============================");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
