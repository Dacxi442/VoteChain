# VoteChain - Blockchain-Based Voting System

A secure, decentralized voting platform that combines smart contract technology with a full-stack web application. Votes are recorded both on-chain (for immutability and auditing) and off-chain (for fast access and complex queries).

## 🏗️ Project Architecture

VoteChain consists of three main components:

```
VoteChain
├── Blockchain/           → Smart Contract Layer (Solidity + Hardhat)
├── blockchain-voting/    → User-Facing Voting App (React + Express)
└── Modernize-MUI-1.0.0/  → Admin Dashboard (React + Material-UI)
```

### Component Overview

| Folder | Purpose | Tech Stack |
|--------|---------|-----------|
| **Blockchain** | Smart contract development and deployment | Solidity, Hardhat, Ethers.js |
| **blockchain-voting** | User voting application (frontend + backend) | React, Express, MongoDB, Web3 |
| **Modernize-MUI** | Admin management dashboard | React, Material-UI, Redux, Ethers.js |

---

## 📋 Prerequisites

Make sure you have installed:

- **Node.js** (v16 or higher)
- **npm** (v8 or higher)
- **MongoDB** (local or MongoDB Atlas connection)
- **Hardhat** (for smart contract compilation)

---

## 🚀 Quick Start

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd Votechain
```

### Step 2: Install Dependencies for All Folders

```bash
# Install root dependencies (if any)
npm install

# Install Blockchain smart contract dependencies
cd Blockchain
npm install
cd ..

# Install blockchain-voting dependencies
cd blockchain-voting
npm install
cd backend
npm install
cd ../..

# Install Modernize-MUI dependencies
cd Modernize-MUI-1.0.0
npm install
cd backend
npm install
cd ..
```

---

## 🔧 Environment Configuration

Create `.env` files in each folder with required variables:

### Blockchain/.env
```
VITE_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
VITE_PRIVATE_KEY=your_private_key_here
```

### blockchain-voting/.env
```
VITE_CONTRACT_ADDRESS=0x...
VITE_BLOCKCHAIN_RPC=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
```

### blockchain-voting/backend/.env
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/votechain
JWT_SECRET=your_jwt_secret
NODE_ENV=development
```

### Modernize-MUI-1.0.0/.env
```
VITE_API_URL=http://localhost:5000/api
VITE_CONTRACT_ADDRESS=0x...
VITE_BLOCKCHAIN_RPC=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
```

### Modernize-MUI-1.0.0/backend/.env
```
PORT=5001
MONGO_URI=mongodb://localhost:27017/votechain-admin
JWT_SECRET=your_jwt_secret
NODE_ENV=development
```

---

## ▶️ Running the Project

The system runs in multiple parts. Start them in this order:

### Part 1: Deploy Smart Contracts

```bash
cd Blockchain
npx hardhat run scripts/deploy.js --network sepolia
```

This compiles and deploys the voting smart contract to Sepolia testnet. Save the contract address for later use.

### Part 2: Start User Voting App (blockchain-voting)

Open two terminal windows:

**Terminal 1 - Backend Server:**
```bash
cd blockchain-voting/backend
npm install
nodemon server.js
```
Backend runs on: `http://localhost:5000`

**Terminal 2 - Frontend:**
```bash
cd blockchain-voting
npm run dev
```
Frontend runs on: `http://localhost:5173`

### Part 3: Start Admin Dashboard (Modernize-MUI)

Open two terminal windows:

**Terminal 1 - Backend Server:**
```bash
cd Modernize-MUI-1.0.0/backend
npm install
nodemon server.js
```
Backend runs on: `http://localhost:5001`

**Terminal 2 - Frontend:**
```bash
cd Modernize-MUI-1.0.0
npm run dev
```
Frontend runs on: `http://localhost:5174`

---

## 📁 Project Structure

```
Votechain/
├── Blockchain/                          # Smart Contract Layer
│   ├── contracts/
│   │   └── votingSystem.sol            # Main voting smart contract
│   ├── scripts/
│   │   ├── deploy.js                   # Deployment script
│   │   ├── addCandidate.js             # Candidate management scripts
│   │   └── ...
│   ├── hardhat.config.cjs              # Hardhat configuration
│   └── package.json
│
├── blockchain-voting/                   # User Voting Application
│   ├── src/
│   │   ├── pages/
│   │   │   ├── votingSystem/           # Voting pages (Dashboard, Voting, Results)
│   │   │   └── website/                # Public pages (Home, About, Solutions)
│   │   ├── components/                 # Reusable components
│   │   ├── context/                    # Auth context and protected routes
│   │   ├── routes/                     # App routing
│   │   └── App.jsx
│   ├── backend/
│   │   ├── routes/                     # API routes (voters, candidates, elections)
│   │   ├── models/                     # MongoDB schemas
│   │   ├── middleware/                 # Auth middleware
│   │   └── server.js                   # Express server
│   ├── package.json
│   └── vite.config.js
│
├── Modernize-MUI-1.0.0/                # Admin Dashboard
│   ├── src/
│   │   ├── views/
│   │   │   ├── dashboard/              # Statistics and overview
│   │   │   ├── voters/                 # Voter management
│   │   │   ├── candidates/             # Candidate management
│   │   │   └── elections/              # Election management
│   │   ├── components/                 # MUI-based components
│   │   ├── layouts/                    # Layout structure
│   │   └── routes/
│   ├── backend/
│   │   ├── api/                        # Admin API routes
│   │   ├── models/                     # Admin data models
│   │   └── server.js
│   ├── package.json
│   └── vite.config.js
│
├── README.md                           # This file
├── package.json                        # Root dependencies
└── .gitignore
```

---

## 🔄 Data Flow

1. **On-Chain Recording**: User votes → Smart contract validates → Vote stored on blockchain
2. **Off-Chain Recording**: Blockchain confirms vote → Backend stores in MongoDB
3. **Admin Control**: Admin verifies candidates/voters → Data sent to smart contract → Smart contract confirms → System ready
4. **Result Retrieval**: Frontend queries MongoDB for fast access AND smart contract for verification

---

## 🔐 Security Features

- ✅ JWT-based authentication
- ✅ Password hashing with bcryptjs
- ✅ Smart contract verification prevents duplicate voting
- ✅ Protected routes for authenticated users
- ✅ Admin-controlled candidate and voter verification
- ✅ Immutable on-chain vote records
- ✅ CORS protection

---

## 📝 Key Features

### User App (blockchain-voting)
- User registration and authentication
- Browse candidates by position and department
- Cast votes with blockchain confirmation
- View real-time election results
- View personal voting history
- Responsive design with Bootstrap

### Admin Dashboard (Modernize-MUI)
- Dashboard with election statistics
- Voter management and verification
- Candidate management with image uploads
- Election creation and control
- Drag-and-drop candidate interface
- Real-time data visualization with charts

### Smart Contract (Blockchain)
- Support for multiple positions and departments
- Voter registration and verification
- Candidate registration and verification
- Immutable vote recording per position
- Election state management
- Prevention of duplicate voting

---

## 🛠️ Development

### Running Tests

```bash
cd Blockchain
npx hardhat test
```

### Compiling Smart Contracts

```bash
cd Blockchain
npx hardhat compile
```

### Building for Production

```bash
# User App
cd blockchain-voting
npm run build

# Admin Dashboard
cd Modernize-MUI-1.0.0
npm run build
```

---

## 📦 Dependencies Overview

See individual folder READMEs and requirements.txt files for detailed dependency lists.

**Key Technologies:**
- **Frontend**: React 18+, Vite, Bootstrap, Material-UI
- **Backend**: Express, MongoDB, Mongoose, JWT
- **Blockchain**: Solidity, Hardhat, Ethers.js
- **Authentication**: bcryptjs, jsonwebtoken

---

## 🌐 Network

Currently deployed on:
- **Sepolia Testnet** (Ethereum test network)

For production migration to mainnet, update network configurations in `Blockchain/hardhat.config.cjs`

---

## 📋 MongoDB Collections

The system creates the following collections:

- **voters** - User accounts and voting status
- **candidates** - Candidate information and vote counts
- **elections** - Election metadata and status

---

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit pull request

---

## 📄 License

ISC

---

## ❓ Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running locally or provide valid MongoDB Atlas URI
- Check MONGO_URI in .env files

### Smart Contract Deployment Failed
- Verify VITE_RPC_URL is correct
- Check account has sufficient Sepolia testnet ETH
- Confirm private key is valid (without 0x prefix)

### CORS Issues
- Ensure backend CORS is configured for frontend port
- Check that frontend and backend are on same network

### Port Already in Use
- Change PORT environment variable
- Or kill existing process on that port

---

## 📞 Support

For issues or questions, please create an issue in the repository.

---

**Last Updated**: March 2026
