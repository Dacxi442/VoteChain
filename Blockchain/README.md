# Blockchain - Smart Contract Layer

This folder contains the Solidity smart contract for the VoteChain voting system and Hardhat configuration for compilation and deployment to Sepolia testnet.

## 📋 Overview

The `VotingSystem.sol` smart contract is the core of the voting system. It manages:
- Candidate registration and verification
- Voter registration and verification
- Vote casting with prevention of duplicate voting
- Election state management
- Multi-position election support

## 🛠️ Tech Stack

- **Solidity** ^0.8.19 - Smart contract language
- **Hardhat** ^2.26.1 - Ethereum development environment
- **Ethers.js** ^5.8.0 - Blockchain interaction library
- **@nomiclabs/hardhat-ethers** ^2.2.3 - Hardhat plugin for Ethers

## 📦 Installation

```bash
cd Blockchain
npm install
```

## 🔧 Configuration

### Create `.env` file in the Blockchain folder:

```env
VITE_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
VITE_PRIVATE_KEY=your_wallet_private_key_without_0x_prefix
```

> **Important**: Never commit `.env` file to GitHub. It's in .gitignore for security.

### Get Sepolia Testnet ETH

To deploy to Sepolia, you need test ETH:
1. Go to [Sepolia Faucet](https://www.alchemy.com/faucets/ethereum-sepolia)
2. Paste your wallet address
3. Receive test ETH

## 📂 Folder Structure

```
Blockchain/
├── contracts/
│   ├── votingSystem.sol          # Main voting smart contract
│   ├── address.js                # Deployed contract address storage
│   └── VotingSystem.json         # Contract ABI
├── scripts/
│   ├── deploy.js                 # Deployment script
│   ├── addCandidate.js           # Add candidate to contract
│   ├── addCandidatesFromJSON.js  # Bulk add candidates
│   ├── vote.js                   # Cast vote
│   ├── results.js                # Get election results
│   ├── candidate.js              # Candidate utilities
│   ├── election.js               # Election state management
│   ├── department.js             # Department utilities
│   ├── positions.js              # Position management
│   └── compile.js                # Compilation script
├── utils/
│   ├── contractInstance.js       # Contract instance helper
│   └── transictionMonitor.js     # Transaction monitoring
├── artifacts/                    # Compiled contract artifacts (auto-generated)
├── hardhat.config.cjs            # Hardhat configuration
├── package.json
└── .env (git ignored)
```

## 🚀 How to Use

### 1. Compile the Smart Contract

```bash
npx hardhat compile
```

This compiles the Solidity contract and generates the ABI and bytecode.

### 2. Deploy to Sepolia Testnet

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

This:
- Compiles the contract
- Deploys to Sepolia testnet
- Returns the contract address
- Saves address in `contracts/address.js`

**Save this contract address** - you'll need it in the frontend applications.

### 3. Add Candidates

After deployment, add candidates to the contract:

```bash
npx hardhat run scripts/addCandidate.js --network sepolia
```

Or bulk add from JSON file:

```bash
npx hardhat run scripts/addCandidatesFromJSON.js --network sepolia
```

### 4. Cast Votes (Testing)

```bash
npx hardhat run scripts/vote.js --network sepolia
```

### 5. Get Election Results

```bash
npx hardhat run scripts/results.js --network sepolia
```

## 📝 Smart Contract Details

### VotingSystem Contract

**State Variables:**
- `electionState` - Current election state (NotStarted, Ongoing, Ended)
- `candidates` - Mapping of candidate ID → Candidate struct
- `voters` - Mapping of address → Voter struct
- `admin` - Contract administrator address

**Key Functions:**

| Function | Description |
|----------|-------------|
| `registerCandidate()` | Add a new candidate (admin only) |
| `verifyCandidate()` | Verify a candidate (admin only) |
| `registerVoter()` | Register a voter |
| `verifyVoter()` | Verify a voter (admin only) |
| `castVote()` | Cast vote for candidate(s) |
| `getCandidates()` | View all candidates |
| `getResults()` | Get election results |
| `startElection()` | Begin voting period (admin only) |
| `endElection()` | End voting period (admin only) |

## 🔐 Security Features

- ✅ Admin-only functions require authorization
- ✅ Voter verification prevents unregistered voting
- ✅ Candidate verification ensures only valid candidates appear
- ✅ Duplicate voting prevention per position
- ✅ Election state management prevents voting outside valid period
- ✅ Immutable vote records on blockchain

## 🧪 Testing

```bash
npx hardhat test
```

## 📊 Contract Architecture

```
VotingSystem Contract
├── Candidates Management
│   ├── registerCandidate()
│   ├── verifyCandidate()
│   └── removeCandidate()
├── Voters Management
│   ├── registerVoter()
│   ├── verifyVoter()
│   └── getVoterStatus()
├── Voting Process
│   ├── castVote()
│   ├── getVoteCount()
│   └── hasVoted()
└── Election Control
    ├── startElection()
    ├── endElection()
    └── getElectionState()
```

## 🌐 Network Configuration

Currently configured for **Sepolia Testnet**. To switch networks, edit `hardhat.config.cjs`:

```javascript
networks: {
  sepolia: {
    url: process.env.VITE_RPC_URL,
    accounts: [process.env.VITE_PRIVATE_KEY]
  },
  // Add other networks here
}
```

## 📋 Gas Considerations

Typical gas costs on testnet:
- Deploy contract: ~2-3M gas
- Add candidate: ~50-100k gas
- Register voter: ~80-120k gas
- Cast vote: ~120-200k gas

These will vary on mainnet with different gas prices.

## 🔍 Verify Deployment

After deployment, verify the contract on [Sepolia Etherscan](https://sepolia.etherscan.io/):

1. Open contract address on Etherscan
2. Go to "Code" tab
3. Click "Verify and Publish"
4. Upload contract code
5. Confirm compiler version and optimization settings

## 🚨 Important Notes

- **Private Key Security**: Never share your private key
- **Testnet Only**: Currently on Sepolia testnet (not production)
- **Gas Fees**: Testnet ETH is free; mainnet ETH costs money
- **Contract Immutability**: Once deployed, smart contract code cannot be changed (except via proxy pattern)

## 📝 Environment Variables

The following environment variables are required in `.env`:

| Variable | Description |
|----------|-------------|
| `VITE_RPC_URL` | Sepolia RPC endpoint (Infura, Alchemy, etc.) |
| `VITE_PRIVATE_KEY` | Wallet private key (without 0x prefix) |

## 🔗 Useful Links

- [Hardhat Documentation](https://hardhat.org/getting-started)
- [Sepolia Testnet Faucet](https://www.alchemy.com/faucets/ethereum-sepolia)
- [Sepolia Etherscan](https://sepolia.etherscan.io/)
- [Solidity Docs](https://docs.soliditylang.org/)

## 🤖 Common Commands

```bash
# Compile contracts
npx hardhat compile

# Deploy to Sepolia
npx hardhat run scripts/deploy.js --network sepolia

# Get contract ABI
npx hardhat compile --show-abi

# Clear artifacts
npx hardhat clean

# Run a specific task
npx hardhat run <script-name>.js --network sepolia
```

## 📞 Troubleshooting

### Insufficient Funds Error
- Get more test ETH from faucet
- Check account address has ETH

### Private Key Invalid Error
- Remove `0x` prefix from private key in .env
- Verify key is in hex format

### Network Connection Error
- Check RPC URL is correct and active
- Test with curl: `curl <RPC_URL>`

### Contract Not Found
- Verify contract address is correct
- Check contract was deployed to correct network
- Look at deployment transaction on Etherscan

---

**Last Updated**: March 2026
