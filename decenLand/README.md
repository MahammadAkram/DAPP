# 🏠 Decentralized Land Registration and Property Transfer System

A blockchain-based DApp for secure, transparent, and immutable land title management using Ethereum/Polygon smart contracts.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Authentication System](#authentication-system)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [Smart Contract Functions](#smart-contract-functions)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### Core Functionality

- **User Authentication**: JWT-based secure login and registration system
- **Protected Routes**: Dashboard accessible only after authentication
- **Digital Registration**: Registrars can digitize and register land parcels as NFTs on the blockchain
- **Transparent Verification**: Public access to verify ownership and view complete transaction history
- **Secure Transfer**: Landowners can securely transfer property ownership
- **Dispute Management**: Flag properties under dispute to prevent unauthorized transfers
- **GIS Overlap Detection**: Backend API validates that new parcels don't overlap with existing ones
- **Role-Based Access**: Registrar-only functions for administrative tasks

### Security Features

- JWT token authentication (24-hour expiration)
- Web3 wallet authentication (MetaMask)
- Protected routes with automatic redirection
- Token validation on client and server
- Immutable blockchain records
- Role-based access control
- Dispute flagging system
- GIS coordinate validation
- Automatic logout on wallet change

## 🛠 Tech Stack

### Blockchain
- **Solidity** ^0.8.20 - Smart contract development
- **Hardhat** - Development environment
- **OpenZeppelin** - ERC721 NFT standard implementation
- **Ethers.js** - Blockchain interaction library

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **JWT (jsonwebtoken)** - Authentication tokens
- **bcryptjs** - Password hashing (future use)
- **CORS** - Cross-origin resource sharing
- **In-memory storage** (for development, use PostgreSQL/PostGIS in production)

### Frontend
- **React.js** - UI framework
- **React Router** - Client-side routing
- **Ethers.js** - Web3 integration
- **Axios** - HTTP client with JWT interceptors
- **CSS3** - Styling

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** - Package manager
- **MetaMask** - Browser extension - [Install](https://metamask.io/)
- **Git** - Version control - [Download](https://git-scm.com/)

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd decenLand
```

### 2. Install Dependencies

```bash
# Install root dependencies (Hardhat & smart contract tools)
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 3. Configure Environment Variables

Create `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env`:
```env
# For local development, you can leave these as-is
PRIVATE_KEY=your_wallet_private_key_here
POLYGON_MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com
POLYGONSCAN_API_KEY=your_polygonscan_api_key
```

Create `backend/.env`:
```bash
cd backend
cp .env.example .env
```

Create `frontend/.env`:
```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env` (after deployment):
```env
REACT_APP_BACKEND_URL=http://localhost:3001
REACT_APP_CONTRACT_ADDRESS=<your_deployed_contract_address>
REACT_APP_NETWORK_ID=1337
```

## 💻 Usage

### Step 1: Start Local Blockchain

Open a terminal and start Hardhat local node:

```bash
npm run node
```

This will start a local Ethereum network at `http://127.0.0.1:8545/`

### Step 2: Deploy Smart Contract

Open a new terminal and deploy the contract:

```bash
npm run deploy:local
```

**Important**: Copy the contract address from the deployment output and update `frontend/.env`:

```env
REACT_APP_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### Step 3: Start Backend API

Open a new terminal:

```bash
npm run backend
```

Backend will run on `http://localhost:3001`

### Step 4: Start Frontend DApp

Open a new terminal:

```bash
npm run frontend
```

Frontend will run on `http://localhost:3000`

### Step 5: Configure MetaMask

1. Open MetaMask browser extension
2. Click on network dropdown → Add Network → Add Network Manually
3. Enter the following details:
   - **Network Name**: Hardhat Local
   - **RPC URL**: http://127.0.0.1:8545
   - **Chain ID**: 1337
   - **Currency Symbol**: ETH

4. Import a test account:
   - Copy a private key from the Hardhat node output
   - MetaMask → Account Menu → Import Account → Paste private key

### Step 6: Register and Login

1. Open `http://localhost:3000` in your browser
2. You'll be redirected to the login page
3. **For first-time users**:
   - Click "Sign Up" link
   - Navigate to `http://localhost:3000/register`
   - Fill in your name and email
   - Click "Connect Wallet" and approve MetaMask connection
   - Click "Sign Up"
   - You'll be automatically logged in and redirected to the dashboard
4. **For returning users**:
   - Click "Connect Wallet" on the login page
   - Click "Login"
   - Access the dashboard at `http://localhost:3000/dashboard`

### Step 7: Use the DApp

The dashboard provides access to all land registry features:
- **Search**: Find and verify parcels
- **Register**: Register new parcels (Registrar only)
- **Transfer**: Transfer property ownership
- **Disputes**: Manage property disputes

## 📁 Project Structure

```
decenLand/
├── contracts/
│   └── LandRegistry.sol          # Main smart contract
├── scripts/
│   └── deploy.js                 # Deployment script
├── test/
│   └── LandRegistry.test.js      # Contract tests
├── backend/
│   ├── server.js                 # Express API server
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── WalletConnect.js
│   │   │   ├── RegisterParcel.js
│   │   │   ├── SearchParcel.js
│   │   │   └── ParcelActions.js
│   │   ├── utils/
│   │   │   ├── web3.js          # Web3 utilities
│   │   │   └── api.js           # API client
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   └── package.json
├── hardhat.config.js             # Hardhat configuration
├── package.json
└── README.md
```

## 📝 Smart Contract Functions

### Registrar Functions (Admin Only)

- `registerParcel()` - Register a new land parcel as NFT
- `addRegistrar()` - Add new registrar address (owner only)
- `removeRegistrar()` - Remove registrar (owner only)
- `resolveDispute()` - Resolve flagged disputes

### Owner Functions

- `transferParcel()` - Transfer land ownership
- `flagDispute()` - Flag property as under dispute

### Public Functions (Read-Only)

- `getParcelDetails()` - Get parcel information
- `getTransferHistory()` - View complete ownership history
- `getTokenIdByParcelId()` - Search by parcel ID
- `getParcelsByOwner()` - List all parcels owned by address
- `getTotalParcels()` - Get total registered parcels
- `isRegistrar()` - Check if address is registrar

## 🔌 API Endpoints

### Backend REST API

**Base URL**: `http://localhost:3001/api`

#### Health Check
```
GET /health
```

#### Check Overlap
```
POST /check-overlap
Body: {
  "coordinates": [{"lat": 10.5, "lon": 20.3}, ...],
  "parcelId": "optional-exclude-id"
}
```

#### Store Parcel
```
POST /parcels
Body: {
  "parcelId": "PARCEL-001",
  "coordinates": [...],
  "physicalAddress": "123 Main St",
  "tokenId": "1"
}
```

#### Search Parcels
```
GET /search?q=searchQuery
```

#### Get Parcel by ID
```
GET /parcels/:parcelId
```

#### Get All Parcels
```
GET /parcels
```

## 🧪 Testing

### Run Smart Contract Tests

```bash
npm test
```

This will run all tests in the `test/` directory using Hardhat's testing framework.

### Test Coverage

The test suite covers:
- Contract deployment
- Registrar management
- Parcel registration
- Ownership transfers
- Dispute flagging and resolution
- Query functions
- Access control

## 🚢 Deployment

### Deploy to Polygon Mumbai Testnet

1. **Get Test MATIC**:
   - Visit [Polygon Faucet](https://faucet.polygon.technology/)
   - Enter your wallet address
   - Receive test MATIC

2. **Update `.env`**:
   ```env
   PRIVATE_KEY=your_actual_private_key
   POLYGON_MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com
   ```

3. **Deploy**:
   ```bash
   npm run deploy:testnet
   ```

4. **Update Frontend Configuration**:
   ```env
   REACT_APP_CONTRACT_ADDRESS=<deployed_contract_address>
   REACT_APP_NETWORK_ID=80001
   ```

5. **Configure MetaMask**:
   - Network Name: Polygon Mumbai
   - RPC URL: https://rpc-mumbai.maticvigil.com
   - Chain ID: 80001
   - Currency Symbol: MATIC

### Deploy to Production

For production deployment:
- Use Polygon Mainnet
- Set up PostgreSQL with PostGIS extension for backend
- Deploy frontend to hosting service (Vercel, Netlify, etc.)
- Deploy backend to cloud provider (AWS, Azure, etc.)
- Consider using IPFS for document storage
- Implement proper authentication and rate limiting

## 🎯 Usage Examples

### Register a New Parcel

1. Connect wallet as a Registrar
2. Click "Register" tab
3. Fill in the form:
   - Owner Address: `0x...`
   - Parcel ID: `SURVEY-001`
   - Physical Address: `123 Main St, City`
   - Coordinates: `[{"lat":10.5,"lon":20.3},{"lat":10.6,"lon":20.4},{"lat":10.5,"lon":20.5}]`
   - Document Hash: `QmXxx...` (optional)
4. Click "Register Parcel"
5. Approve transaction in MetaMask

### Search for a Property

1. Click "Search" tab
2. Select search type (Token ID, Parcel ID, or Owner Address)
3. Enter search query
4. Click "Search"
5. View parcel details and transfer history

### Transfer Property

1. Click "Transfer" tab
2. Enter Token ID
3. Enter recipient wallet address
4. Click "Transfer Property"
5. Approve transaction in MetaMask

## 🔐 Authentication System

This DApp implements a complete JWT-based authentication system with protected routes.

### Overview

- **Public Routes**: `/login` and `/register` - accessible without authentication
- **Protected Routes**: `/dashboard` - requires valid JWT token
- **Token Expiration**: 24 hours
- **Security**: Client and server-side token validation

### Quick Authentication Guide

1. **First Visit**: Navigate to `http://localhost:3000` → Redirected to `/login`
2. **New Users**: Click "Sign Up" → Fill form → Connect wallet → Register
3. **Existing Users**: Connect wallet → Click "Login"
4. **Access Dashboard**: Automatically redirected to `/dashboard` after authentication
5. **Logout**: Click logout button → Redirected to `/login`

### Key Features

- ✅ Separate login and registration pages
- ✅ JWT token authentication (24h expiration)
- ✅ Protected dashboard route
- ✅ Automatic logout on token expiration
- ✅ Wallet change detection and auto-logout
- ✅ Secure API requests with token validation

### Documentation

- **Quick Start**: See [QUICK_START_JWT.md](QUICK_START_JWT.md)
- **Detailed Guide**: See [JWT_AUTHENTICATION_GUIDE.md](JWT_AUTHENTICATION_GUIDE.md)
- **Visual Flow**: See [VISUAL_AUTH_GUIDE.md](VISUAL_AUTH_GUIDE.md)
- **Implementation**: See [IMPLEMENTATION_COMPLETE.md](IMPLEMENTATION_COMPLETE.md)

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🔒 Security Considerations

- **Never share your private keys**
- Users are responsible for their wallet security
- Smart contracts should be audited before production use
- Implement proper access controls
- Use secure RPC endpoints
- Validate all inputs
- Consider implementing multi-signature for registrar operations

## 🐛 Troubleshooting

### MetaMask Connection Issues
- Ensure you're on the correct network (Hardhat Local or Polygon Mumbai)
- Clear MetaMask cache and reconnect
- Check that the local blockchain is running

### Transaction Failures
- Check you have enough ETH/MATIC for gas fees
- Verify you have the correct permissions (registrar for registration)
- Ensure the parcel is not under dispute (for transfers)

### Backend Connection Issues
- Verify backend is running on port 3001
- Check CORS settings
- Ensure `REACT_APP_BACKEND_URL` is correct in frontend `.env`

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Review the SRS document

## 🎉 Acknowledgments

- OpenZeppelin for secure smart contract libraries
- Hardhat team for excellent development tools
- Ethereum and Polygon communities

---

**Built with ❤️ using Blockchain Technology**
