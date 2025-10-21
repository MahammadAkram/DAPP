// backend/index.js
const express = require("express");
const { JsonRpcProvider, Contract } = require("ethers");
const path = require("path");
const fs = require("fs");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// --------------------------
// Utility: Detect parcel overlap (placeholder)
// --------------------------
function detectOverlap(parcel1, parcel2) {
  // TODO: Implement real overlap detection logic
  return false;
}

function safeJSON(obj) {
  return JSON.parse(
    JSON.stringify(obj, (_, v) =>
      typeof v === "bigint" ? v.toString() : v
    )
  );
}

let landABI = null, parcelABI = null, transferABI = null;

try {
  landABI = require(path.join(
    __dirname,
    "../artifacts/contracts/LandRegistry.sol/LandRegistry.json"
  )).abi;
  console.log("Loaded LandRegistry ABI");
} catch (err) {
  console.warn("Could not load LandRegistry ABI:", err.message);
}

try {
  parcelABI = require(path.join(
    __dirname,
    "../artifacts/contracts/ParcelRegistry.sol/ParcelRegistry.json"
  )).abi;
  console.log("Loaded ParcelRegistry ABI");
} catch (err) {
  console.warn("Could not load ParcelRegistry ABI:", err.message);
}

try {
  transferABI = require(path.join(
    __dirname,
    "../artifacts/contracts/OwnershipTransfer.sol/OwnershipTransfer.json"
  )).abi;
  console.log("Loaded OwnershipTransfer ABI");
} catch (err) {
  console.warn("Could not load OwnershipTransfer ABI:", err.message);
}

// --------------------------
// Load deployed contract addresses
// --------------------------
let addresses = {};
try {
  const addressesPath = path.join(__dirname, "./contracts/addresses.json");
  if (fs.existsSync(addressesPath)) {
    addresses = require(addressesPath);
    console.log("Loaded deployed contract addresses:", addresses);
  } else {
    console.warn("addresses.json not found. Deploy contracts first.");
  }
} catch (err) {
  console.warn("Could not load addresses.json:", err.message);
}

// --------------------------
// Connect to JSON-RPC provider
// --------------------------
const RPC_URL = "http://127.0.0.1:8545";
const provider = new JsonRpcProvider(RPC_URL);

// --------------------------
// Create contract instances
// --------------------------
let landContract = addresses.LandRegistry && landABI
  ? new Contract(addresses.LandRegistry, landABI, provider)
  : null;
if (landContract) console.log("LandRegistry contract instance created.");

let parcelContract = addresses.ParcelRegistry && parcelABI
  ? new Contract(addresses.ParcelRegistry, parcelABI, provider)
  : null;
if (parcelContract) console.log("ParcelRegistry contract instance created.");

let transferContract = addresses.OwnershipTransfer && transferABI
  ? new Contract(addresses.OwnershipTransfer, transferABI, provider)
  : null;
if (transferContract) console.log("OwnershipTransfer contract instance created.");

// --------------------------
// Routes
// --------------------------

// Lands
app.get("/lands", async (req, res) => {
  if (!landContract) return res.status(500).json({ error: "LandRegistry not configured" });
  try {
    const landCount = Number(await landContract.landCount());
    const lands = [];
    for (let i = 1; i <= landCount; i++) {
      const land = await landContract.lands(i);
      lands.push({
        id: Number(land.id),
        owner: land.owner,
        location: land.location,
        area: Number(land.area),
        isForSale: Boolean(land.isForSale),
      });
    }
    res.json(safeJSON(lands));
  } catch (err) {
    console.error("Failed to fetch lands:", err);
    res.status(500).json({ error: "Failed to fetch lands", details: err.message });
  }
});

// Parcels
app.get("/parcels", async (req, res) => {
  if (!parcelContract) return res.status(500).json({ error: "ParcelRegistry not configured" });
  try {
    const parcelCount = Number(await parcelContract.parcelCounter());
    const parcels = [];
    for (let i = 1; i <= parcelCount; i++) {
      const p = await parcelContract.parcels(i);
      parcels.push({
        parcelID: Number(p.parcelID),
        coordinates: p.coordinates,
        area: Number(p.area),
        district: p.district,
        deedHash: p.deedHash,
        owner: p.owner,
        timestamp: Number(p.timestamp),
      });
    }
    res.json(safeJSON(parcels));
  } catch (err) {
    console.error("Failed to fetch parcels:", err);
    res.status(500).json({ error: "Failed to fetch parcels", details: err.message });
  }
});

// Transfers
app.get("/transfers", async (req, res) => {
  if (!transferContract) return res.status(500).json({ error: "OwnershipTransfer not configured" });
  try {
    const transfers = [];
    const count = 10; // Or implement transferCount in Solidity
    for (let i = 1; i <= count; i++) {
      try {
        const t = await transferContract.transferRequests(i);
        if (t.parcelID && t.parcelID.toString() !== "0") transfers.push(t);
      } catch {}
    }
    res.json(safeJSON(transfers));
  } catch (err) {
    console.error("Failed to fetch transfers:", err);
    res.status(500).json({ error: "Failed to fetch transfers", details: err.message });
  }
});

// Contract addresses
app.get("/contract-addresses", (req, res) => {
  res.json(addresses);
});

// --------------------------
// Start server
// --------------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
  console.log(`RPC URL: ${RPC_URL}`);
  if (!landContract) console.log("Warning: LandRegistry not configured");
  if (!parcelContract) console.log("Warning: ParcelRegistry not configured");
  if (!transferContract) console.log("Warning: OwnershipTransfer not configured");
});

// --------------------------
// User Registration (Signup)
// --------------------------
// --------------------------
// Users (Off-chain signup/login)
// --------------------------




// Register
// backend/index.js
const usersFile = path.join(__dirname, "users.json");

function loadUsers() {
  if (!fs.existsSync(usersFile)) return {};
  return JSON.parse(fs.readFileSync(usersFile, "utf8"));
}

function saveUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

// Registration endpoint
// POST /users/register
app.post("/users/register", (req, res) => {
  const { address, username, role } = req.body;
  if (!address || !username || !role) {
    return res.status(400).json({ error: "Missing fields" });
  }

  let users = {};
  if (fs.existsSync(usersFile)) {
    users = JSON.parse(fs.readFileSync(usersFile, "utf-8"));
  }

  if (users[address]) {
    return res.status(400).json({ error: "User already exists" });
  }

  // Citizens auto-approved, others need registrar approval
  const approved = role === "citizen";

  users[address] = { username, role, approved };
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));

  res.json({ success: true, user: users[address] });
});

// GET /users/:address
app.get("/users/:address", (req, res) => {
  if (!fs.existsSync(usersFile)) return res.json({});
  const users = JSON.parse(fs.readFileSync(usersFile, "utf-8"));
  res.json(users[req.params.address] || {});
});





// Export utilities
module.exports = { detectOverlap };
