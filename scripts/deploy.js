const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const addresses = {};

  // Get the ethers object from Hardhat Runtime Environment
  const { ethers } = hre;

  // 1. LandRegistry
  const LandRegistryFactory = await ethers.getContractFactory("LandRegistry");
  const landRegistry = await LandRegistryFactory.deploy();
  console.log("LandRegistry deployed to:", landRegistry.target); // ethers v6: use .target
  addresses.LandRegistry = landRegistry.target;

  // 2. ParcelRegistry
  const ParcelRegistryFactory = await ethers.getContractFactory("ParcelRegistry");
  const parcelRegistry = await ParcelRegistryFactory.deploy();
  console.log("ParcelRegistry deployed to:", parcelRegistry.target);
  addresses.ParcelRegistry = parcelRegistry.target;

  // 3. DocumentManager
  const DocumentManagerFactory = await ethers.getContractFactory("DocumentManager");
  const documentManager = await DocumentManagerFactory.deploy();
  console.log("DocumentManager deployed to:", documentManager.target);
  addresses.DocumentManager = documentManager.target;

  // 4. OwnershipTransfer
  const OwnershipTransferFactory = await ethers.getContractFactory("OwnershipTransfer");
  const ownershipTransfer = await OwnershipTransferFactory.deploy();
  console.log("OwnershipTransfer deployed to:", ownershipTransfer.target);
  addresses.OwnershipTransfer = ownershipTransfer.target;

  // 5. UserManagement
  const UserManagementFactory = await ethers.getContractFactory("UserManagement");
  const userManagement = await UserManagementFactory.deploy();
  console.log("UserManagement deployed to:", userManagement.target);
  addresses.UserManagement = userManagement.target;

  // Save addresses for backend
  const addressesPath = path.join(__dirname, "../backend/contracts/addresses.json");
  fs.writeFileSync(addressesPath, JSON.stringify(addresses, null, 2));
  console.log("All contract addresses saved to:", addressesPath);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
