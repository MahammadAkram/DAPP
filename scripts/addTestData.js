const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const { ethers } = hre;

  // Load deployed addresses
  const addressesPath = path.join(__dirname, "../backend/contracts/addresses.json");
  const addresses = JSON.parse(fs.readFileSync(addressesPath));

  // --- Use Hardhat Runtime Environment signer ---
  const [deployer] = await ethers.getSigners(); // automatically provides a Signer
  console.log("Using account:", deployer.address);

  // Load LandRegistry contract and connect signer
  const LandRegistryArtifact = require("../artifacts/contracts/LandRegistry.sol/LandRegistry.json");
  const landRegistry = new ethers.Contract(addresses.LandRegistry, LandRegistryArtifact.abi, deployer);
// const landRegistry = new ethers.Contract(address, abi, deployer);


  console.log("Adding test lands...");
  await landRegistry.registerLand("Alice", "123 Main St", 100);
  await landRegistry.registerLand("Bob", "456 Oak Ave", 200);
  await landRegistry.registerLand("Charlie", "789 Pine Rd", 150);
  console.log("Added 3 test lands.");

  // Load ParcelRegistry contract and connect signer
  const ParcelRegistryArtifact = require("../artifacts/contracts/ParcelRegistry.sol/ParcelRegistry.json");
  const parcelRegistry = new ethers.Contract(addresses.ParcelRegistry, ParcelRegistryArtifact.abi, deployer);

  console.log("Adding test parcels...");
  await parcelRegistry.registerParcel(
    "10,10-20,20",
    100,
    "District A",
    ethers.keccak256(ethers.toUtf8Bytes("deed1")),
    deployer.address  // <-- fixed
  );

  await parcelRegistry.registerParcel(
    "30,30-40,40",
    200,
    "District B",
    ethers.keccak256(ethers.toUtf8Bytes("deed2")),
    deployer.address  // <-- fixed
  );

  console.log("Added 2 test parcels.");
}

main()
  .then(() => process.exit(0))
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
