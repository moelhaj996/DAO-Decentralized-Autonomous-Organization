# DAO Governance Platform

A comprehensive decentralized autonomous organization with token-based governance, treasury management, and transparent decision making.

![DAO Platform](https://img.shields.io/badge/Status-Production_Ready-green)
![Solidity](https://img.shields.io/badge/Solidity-0.8.19-blue)
![Next.js](https://img.shields.io/badge/Next.js-15.5.3-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## 🌟 Features

### 🗳️ **Token-Based Governance**
- ERC-20 governance tokens with voting power delegation
- OpenZeppelin Governor implementation with battle-tested security
- Configurable voting delays, periods, and quorum requirements
- Support for both general proposals and treasury allocations

### 💰 **Multi-Asset Treasury Management**
- ETH and ERC-20 token support
- Proposal-based fund allocations with community approval
- Transparent tracking of all treasury operations
- Role-based access controls for treasury executors

### ⏰ **Timelock Security**
- 48-hour execution delay for approved proposals
- Protection against malicious governance attacks
- Emergency functions for critical situations
- Transparent execution pipeline

### 🔒 **Security & Access Control**
- Role-based permissions system
- ReentrancyGuard protection on critical functions
- Ownable contracts with proper ownership transfer
- Comprehensive input validation and error handling

### 📊 **Real-Time Analytics**
- Live governance participation metrics
- Treasury balance and allocation tracking
- Member voting power and proposal history
- Interactive charts and data visualization

## 🚀 Quick Start

### Prerequisites

- Node.js 18.0 or higher
- npm or yarn package manager
- MetaMask or compatible Web3 wallet

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/moelhaj996/DAO-Decentralized-Autonomous-Organization-.git
cd DAO-Decentralized-Autonomous-Organization-
```

2. **Install smart contract dependencies**
```bash
cd smart-contracts
npm install
```

3. **Install frontend dependencies**
```bash
cd ../frontend
npm install
```

4. **Configure environment variables**
```bash
# Create .env file in smart-contracts directory
cp .env.example .env

# Add your configuration
PRIVATE_KEY=your_private_key_here
GOERLI_URL=https://goerli.infura.io/v3/your_project_id
ETHERSCAN_API_KEY=your_etherscan_api_key
```

### Local Development

1. **Start local Hardhat network**
```bash
cd smart-contracts
npx hardhat node
```

2. **Deploy contracts to local network**
```bash
npx hardhat run scripts/deploy.js --network localhost
```

3. **Start frontend development server**
```bash
cd ../frontend
npm run dev
```

4. **Open browser and navigate to**
```
http://localhost:3000
```

## 🏗️ Architecture

The DAO platform consists of four main smart contracts:

- **DAOToken**: ERC-20 governance token with voting capabilities
- **DAOTreasury**: Multi-asset treasury with proposal-based allocations
- **DAOGovernance**: OpenZeppelin Governor with timelock integration
- **DAOFactory**: Automated DAO deployment and management

## 📋 Governance Parameters

| Parameter | Value | Description |
|-----------|-------|-------------|
| Voting Delay | 1 day | Time before voting starts after proposal creation |
| Voting Period | 7 days | Duration of voting period |
| Proposal Threshold | 1,000 tokens | Minimum tokens required to create proposal |
| Quorum | 4% | Minimum participation required for proposal to pass |
| Timelock Delay | 48 hours | Delay before approved proposals can be executed |

## 🔐 Security Features

- **OpenZeppelin Standards**: Using battle-tested contract implementations
- **Access Controls**: Role-based permissions with proper ownership patterns
- **Reentrancy Protection**: Guards on all state-changing functions
- **Input Validation**: Comprehensive validation of all user inputs
- **Emergency Functions**: Owner-only emergency withdrawal capabilities

## 🚢 Deployment

### Testnet Deployment

```bash
# Deploy to Goerli testnet
npx hardhat run scripts/deploy.js --network goerli

# Verify contracts
npx hardhat verify --network goerli CONTRACT_ADDRESS
```

### Production Deployment

```bash
# Deploy to mainnet
npx hardhat run scripts/deploy.js --network mainnet

# Deploy frontend
cd frontend
npm run build
npm run start
```

## 📊 Project Structure

```
DAO-Decentralized-Autonomous-Organization/
├── smart-contracts/     # Solidity contracts and tests
│   ├── contracts/      # Smart contract source code
│   ├── test/          # Contract tests
│   └── scripts/       # Deployment scripts
├── frontend/           # Next.js React application
│   ├── src/app/       # App router pages
│   ├── src/components/ # React components
│   └── src/contexts/  # React contexts
├── docs/              # Documentation
├── README.md          # This file
└── .gitignore         # Git ignore rules
```

## 💡 Usage Examples

### Creating a Treasury Allocation Proposal

```javascript
await governance.proposeTreasuryAllocation(
    recipientAddress,
    ethers.utils.parseEther("10"), // 10 ETH
    ethers.constants.AddressZero, // ETH
    "Development Funding",
    "Funding for Q4 development work"
);
```

### Voting on Proposals

```javascript
// Vote FOR a proposal
await governance.castVote(proposalId, 1);

// Vote AGAINST a proposal
await governance.castVote(proposalId, 0);

// Abstain from voting
await governance.castVote(proposalId, 2);
```

### Delegating Voting Power

```javascript
// Delegate to yourself
await daoToken.delegate(yourAddress);

// Delegate to another address
await daoToken.delegate(delegateAddress);
```

## 🤝 Contributing

We welcome contributions! Please read our contributing guidelines and submit pull requests for any improvements.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎯 Key Achievements

This DAO platform demonstrates:

- **Technical Excellence**: Production-ready smart contracts with comprehensive security
- **User Experience**: Intuitive interface for complex governance operations
- **Security-First Design**: Multiple layers of protection against common attacks
- **Scalable Architecture**: Modular design supporting future enhancements
- **Industry Standards**: Following OpenZeppelin patterns and best practices

---

**🎉 Ready to participate in decentralized governance? Start by connecting your wallet and exploring the platform! 🚀**

For support or questions, please create an issue in this repository.