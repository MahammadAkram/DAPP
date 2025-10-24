const hre = require("hardhat");
const fs = require('fs');

async function main() {
  console.log("🔧 Adding registrars to smart contract...\n");

  // Load deployment info
  const deployment = JSON.parse(fs.readFileSync('deployments/latest.json', 'utf8'));
  const contractAddress = deployment.contractAddress;
  
  // Load users
  const users = JSON.parse(fs.readFileSync('backend/data/users.json', 'utf8'));
  
  // Get contract
  const LandRegistry = await hre.ethers.getContractFactory("LandRegistry");
  const contract = LandRegistry.attach(contractAddress);
  
  console.log(`📄 Contract: ${contractAddress}\n`);
  
  // Add each registrar
  for (const user of users) {
    if (user.role === 'registrar') {
      const isReg = await contract.isRegistrar(user.walletAddress);
      
      if (isReg) {
        console.log(`✅ Already registrar: ${user.name} (${user.walletAddress})`);
      } else {
        console.log(`Adding: ${user.name} (${user.walletAddress})`);
        const tx = await contract.addRegistrar(user.walletAddress);
        await tx.wait();
        console.log(`✅ Added: ${user.name}`);
      }
    }
  }
  
  console.log("\n✅ All registrars have been added!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
