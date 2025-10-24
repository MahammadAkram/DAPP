const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const { ethers } = require('ethers');
require('dotenv').config();

const { authenticateToken, JWT_SECRET } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// File paths for persistent storage
const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const PARCELS_FILE = path.join(DATA_DIR, 'parcels.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper functions for file-based storage
function loadUsers() {
    try {
        if (fs.existsSync(USERS_FILE)) {
            const data = fs.readFileSync(USERS_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('Error loading users:', error);
    }
    return [];
}

function saveUsers(users) {
    try {
        fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
        console.log('✅ Users saved to file');
    } catch (error) {
        console.error('Error saving users:', error);
    }
}

function loadParcels() {
    try {
        if (fs.existsSync(PARCELS_FILE)) {
            const data = fs.readFileSync(PARCELS_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('Error loading parcels:', error);
    }
    return [];
}

function saveParcels(parcels) {
    try {
        fs.writeFileSync(PARCELS_FILE, JSON.stringify(parcels, null, 2));
        console.log('✅ Parcels saved to file');
    } catch (error) {
        console.error('Error saving parcels:', error);
    }
}

// Load data from files on startup
let parcelsDatabase = loadParcels();
let usersDatabase = loadUsers();

console.log(`📊 Loaded ${usersDatabase.length} users and ${parcelsDatabase.length} parcels from storage`);

/**
 * Blockchain helper function to add registrar on smart contract
 */
async function addBlockchainRegistrar(walletAddress) {
    try {
        console.log(`🔗 Adding ${walletAddress} as blockchain registrar...`);
        
        // Load contract deployment info
        const deploymentPath = path.join(__dirname, '../deployments/latest.json');
        if (!fs.existsSync(deploymentPath)) {
            console.error('❌ Deployment file not found');
            return false;
        }

        const deployment = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));
        const contractAddress = deployment.contractAddress;
        console.log(`📋 Contract Address: ${contractAddress}`);

        // Load contract ABI
        const abiPath = path.join(__dirname, '../artifacts/contracts/LandRegistry.sol/LandRegistry.json');
        if (!fs.existsSync(abiPath)) {
            console.error('❌ Contract ABI not found');
            return false;
        }

        const contractJson = JSON.parse(fs.readFileSync(abiPath, 'utf8'));
        const abi = contractJson.abi;

        // Connect to blockchain
        const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
        
        // Use the first account (deployer) as signer - Hardhat default account #0
        const privateKey = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
        const signer = new ethers.Wallet(privateKey, provider);
        console.log(`👤 Using deployer account: ${signer.address}`);

        // Get contract instance
        const contract = new ethers.Contract(contractAddress, abi, signer);

        // Check if already a registrar
        const isAlreadyRegistrar = await contract.isRegistrar(walletAddress);
        if (isAlreadyRegistrar) {
            console.log(`✅ ${walletAddress} is already a blockchain registrar`);
            return true;
        }

        // Add as registrar on blockchain
        console.log(`🔄 Sending transaction to add registrar...`);
        const tx = await contract.addRegistrar(walletAddress);
        console.log(`📝 Transaction sent: ${tx.hash}`);
        
        const receipt = await tx.wait();
        console.log(`✅ Transaction confirmed! ${walletAddress} is now a blockchain registrar`);
        
        return true;
    } catch (error) {
        console.error('❌ Error adding blockchain registrar:', error.message);
        console.error('Stack:', error.stack);
        return false;
    }
}

/**
 * Helper function to check if two polygons overlap
 * Uses simple bounding box overlap detection
 */
function checkOverlap(coords1, coords2) {
    try {
        // Parse coordinate strings if they're in JSON format
        const polygon1 = typeof coords1 === 'string' ? JSON.parse(coords1) : coords1;
        const polygon2 = typeof coords2 === 'string' ? JSON.parse(coords2) : coords2;

        // Simple bounding box overlap check
        const bbox1 = getBoundingBox(polygon1);
        const bbox2 = getBoundingBox(polygon2);

        return boxesOverlap(bbox1, bbox2);
    } catch (error) {
        console.error('Error checking overlap:', error);
        return false;
    }
}

function getBoundingBox(coordinates) {
    let minLat = Infinity, maxLat = -Infinity;
    let minLon = Infinity, maxLon = -Infinity;

    coordinates.forEach(coord => {
        const lat = coord.lat || coord.latitude || coord[0];
        const lon = coord.lon || coord.longitude || coord[1];
        
        minLat = Math.min(minLat, lat);
        maxLat = Math.max(maxLat, lat);
        minLon = Math.min(minLon, lon);
        maxLon = Math.max(maxLon, lon);
    });

    return { minLat, maxLat, minLon, maxLon };
}

function boxesOverlap(box1, box2) {
    return !(box1.maxLat < box2.minLat || 
             box1.minLat > box2.maxLat || 
             box1.maxLon < box2.minLon || 
             box1.minLon > box2.maxLon);
}

// Routes

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Backend API is running' });
});

/**
 * User Signup
 * POST /api/users/signup
 * Body: { name, email, walletAddress }
 */
app.post('/api/users/signup', async (req, res) => {
    try {
        const { name, email, walletAddress, role } = req.body;

        // Validation
        if (!name || !email || !walletAddress) {
            return res.status(400).json({
                status: 'error',
                message: 'All fields are required'
            });
        }

        // Validate and set role
        const userRole = role && (role === 'registrar' || role === 'user') ? role : 'user';

        console.log(`📝 Signup attempt: ${name}, ${email}, ${walletAddress}, Role: ${userRole}`);
        console.log(`📊 Current users in database: ${usersDatabase.length}`);

        // Check if user already exists (case-insensitive comparison)
        const existingUser = usersDatabase.find(
            u => u.email.toLowerCase() === email.toLowerCase() || 
                 u.walletAddress.toLowerCase() === walletAddress.toLowerCase()
        );

        if (existingUser) {
            console.log(`❌ User already exists: ${existingUser.walletAddress}`);
            return res.status(409).json({
                status: 'error',
                message: 'User with this email or wallet address already exists'
            });
        }

        // Create new user
        const newUser = {
            id: Date.now().toString(),
            name,
            email,
            walletAddress,
            createdAt: new Date().toISOString(),
            role: userRole
        };

        usersDatabase.push(newUser);
        
        // Save to file
        saveUsers(usersDatabase);
        
        console.log(`✅ New user registered: ${newUser.name} (${newUser.walletAddress}) as ${userRole}`);
        console.log(`📊 Total users: ${usersDatabase.length}`);

        // If role is registrar, add to blockchain (async, non-blocking)
        if (userRole === 'registrar') {
            console.log(`🏛️ User selected registrar role, adding to blockchain...`);
            // Run in background, don't block the response
            addBlockchainRegistrar(walletAddress).then(success => {
                if (success) {
                    console.log(`✅ Successfully added ${walletAddress} to blockchain as registrar`);
                } else {
                    console.error(`⚠️ Failed to add ${walletAddress} to blockchain (user still registered in DB)`);
                }
            }).catch(err => {
                console.error(`⚠️ Error adding blockchain registrar (non-blocking):`, err.message);
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { 
                id: newUser.id, 
                walletAddress: newUser.walletAddress,
                email: newUser.email,
                role: newUser.role
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(201).json({
            status: 'ok',
            message: 'User registered successfully',
            token,
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                walletAddress: newUser.walletAddress,
                role: newUser.role
            }
        });
    } catch (error) {
        console.error('Error in signup:', error);
        res.status(500).json({
            status: 'error',
            message: 'Internal server error during signup'
        });
    }
});

/**
 * User Login (Auto-registration for new users)
 * POST /api/users/login
 * Body: { walletAddress }
 */
app.post('/api/users/login', (req, res) => {
    try {
        const { walletAddress } = req.body;

        console.log(`🔍 Login attempt with wallet: ${walletAddress}`);
        console.log(`📊 Total users in database: ${usersDatabase.length}`);
        console.log(`📝 Users:`, usersDatabase.map(u => ({ wallet: u.walletAddress, name: u.name })));

        if (!walletAddress) {
            return res.status(400).json({
                status: 'error',
                message: 'Wallet address is required'
            });
        }

        // Find user by wallet address (case-insensitive comparison)
        let user = usersDatabase.find(u => 
            u.walletAddress.toLowerCase() === walletAddress.toLowerCase()
        );

        // Auto-register new users on first login
        if (!user) {
            console.log(`🆕 New wallet detected: ${walletAddress}. Auto-registering...`);
            
            // Create new user with minimal information (MetaMask only)
            user = {
                id: Date.now().toString(),
                name: `User ${walletAddress.substring(0, 8)}`, // Default name from wallet prefix
                email: `${walletAddress.toLowerCase()}@metamask.user`, // Dummy email
                walletAddress,
                createdAt: new Date().toISOString(),
                role: 'user' // Default role
            };

            usersDatabase.push(user);
            saveUsers(usersDatabase);
            
            console.log(`✅ New user auto-registered: ${user.name} (${user.walletAddress})`);
            console.log(`📊 Total users: ${usersDatabase.length}`);
        } else {
            console.log(`✅ Login successful: ${user.name} (${user.walletAddress})`);
        }

        // Generate JWT token
        const token = jwt.sign(
            { 
                id: user.id, 
                walletAddress: user.walletAddress,
                email: user.email,
                role: user.role
            },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            status: 'ok',
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                walletAddress: user.walletAddress,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Error in login:', error);
        res.status(500).json({
            status: 'error',
            message: 'Internal server error during login'
        });
    }
});

/**
 * Verify Token
 * GET /api/verify-token
 */
app.get('/api/verify-token', authenticateToken, (req, res) => {
    try {
        const user = usersDatabase.find(u => u.id === req.user.id);
        
        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'User not found'
            });
        }

        res.json({
            status: 'ok',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                walletAddress: user.walletAddress,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Error verifying token:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to verify token'
        });
    }
});

/**
 * Get User Profile
 * GET /api/users/:walletAddress
 */
app.get('/api/users/:walletAddress', authenticateToken, (req, res) => {
    try {
        const { walletAddress } = req.params;
        const user = usersDatabase.find(u => u.walletAddress === walletAddress);

        if (!user) {
            return res.status(404).json({
                status: 'error',
                message: 'User not found'
            });
        }

        res.json({
            status: 'ok',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                walletAddress: user.walletAddress,
                role: user.role,
                createdAt: user.createdAt
            }
        });
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch user profile'
        });
    }
});

/**
 * Check if coordinates overlap with existing parcels
 * POST /api/check-overlap
 * Body: { coordinates: [...], parcelId: "optional-exclude-id" }
 */
app.post('/api/check-overlap', (req, res) => {
    try {
        const { coordinates, parcelId } = req.body;

        if (!coordinates || !Array.isArray(coordinates) || coordinates.length < 3) {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid coordinates. Must be an array of at least 3 points.'
            });
        }

        // Check against all existing parcels
        for (const parcel of parcelsDatabase) {
            // Skip if checking against the same parcel (for updates)
            if (parcelId && parcel.parcelId === parcelId) {
                continue;
            }

            if (checkOverlap(coordinates, parcel.coordinates)) {
                return res.status(409).json({
                    status: 'error',
                    message: `Overlap detected with Parcel ID: ${parcel.parcelId}`,
                    conflictingParcel: parcel.parcelId
                });
            }
        }

        res.json({
            status: 'ok',
            message: 'No overlap detected'
        });
    } catch (error) {
        console.error('Error in overlap check:', error);
        res.status(500).json({
            status: 'error',
            message: 'Internal server error during overlap check'
        });
    }
});

/**
 * Store parcel coordinates after successful blockchain registration
 * POST /api/parcels
 * Body: { parcelId, coordinates, physicalAddress }
 */
app.post('/api/parcels', (req, res) => {
    try {
        const { parcelId, coordinates, physicalAddress, tokenId } = req.body;

        if (!parcelId || !coordinates) {
            return res.status(400).json({
                status: 'error',
                message: 'Parcel ID and coordinates are required'
            });
        }

        // Check if parcel already exists
        const existingIndex = parcelsDatabase.findIndex(p => p.parcelId === parcelId);
        
        if (existingIndex >= 0) {
            // Update existing parcel
            parcelsDatabase[existingIndex] = {
                ...parcelsDatabase[existingIndex],
                coordinates,
                physicalAddress,
                tokenId,
                updatedAt: new Date().toISOString()
            };
        } else {
            // Add new parcel
            parcelsDatabase.push({
                parcelId,
                coordinates,
                physicalAddress,
                tokenId,
                createdAt: new Date().toISOString()
            });
        }

        // Save to file
        saveParcels(parcelsDatabase);

        res.json({
            status: 'ok',
            message: 'Parcel coordinates stored successfully'
        });
    } catch (error) {
        console.error('Error storing parcel:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to store parcel data'
        });
    }
});

/**
 * Search for parcels
 * GET /api/search?q=searchTerm
 */
app.get('/api/search', (req, res) => {
    try {
        const query = req.query.q || '';

        if (!query) {
            return res.json({
                status: 'ok',
                parcels: parcelsDatabase
            });
        }

        const results = parcelsDatabase.filter(parcel => {
            const searchString = `${parcel.parcelId} ${parcel.physicalAddress}`.toLowerCase();
            return searchString.includes(query.toLowerCase());
        });

        res.json({
            status: 'ok',
            parcels: results,
            count: results.length
        });
    } catch (error) {
        console.error('Error searching parcels:', error);
        res.status(500).json({
            status: 'error',
            message: 'Search failed'
        });
    }
});

/**
 * Get parcel by ID
 * GET /api/parcels/:parcelId
 */
app.get('/api/parcels/:parcelId', (req, res) => {
    try {
        const { parcelId } = req.params;
        const parcel = parcelsDatabase.find(p => p.parcelId === parcelId);

        if (!parcel) {
            return res.status(404).json({
                status: 'error',
                message: 'Parcel not found'
            });
        }

        res.json({
            status: 'ok',
            parcel
        });
    } catch (error) {
        console.error('Error fetching parcel:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch parcel'
        });
    }
});

/**
 * Get all parcels
 * GET /api/parcels
 */
app.get('/api/parcels', (req, res) => {
    try {
        res.json({
            status: 'ok',
            parcels: parcelsDatabase,
            count: parcelsDatabase.length
        });
    } catch (error) {
        console.error('Error fetching parcels:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch parcels'
        });
    }
});

/**
 * Delete parcel (for testing purposes)
 * DELETE /api/parcels/:parcelId
 */
app.delete('/api/parcels/:parcelId', (req, res) => {
    try {
        const { parcelId } = req.params;
        const initialLength = parcelsDatabase.length;
        parcelsDatabase = parcelsDatabase.filter(p => p.parcelId !== parcelId);

        if (parcelsDatabase.length === initialLength) {
            return res.status(404).json({
                status: 'error',
                message: 'Parcel not found'
            });
        }

        res.json({
            status: 'ok',
            message: 'Parcel deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting parcel:', error);
        res.status(500).json({
            status: 'error',
            message: 'Failed to delete parcel'
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Backend API server running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app;
