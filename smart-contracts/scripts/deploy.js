const hre = require("hardhat");
const fs = require('fs');

async function main() {
    console.log("🚀 Deploying DAO Infrastructure...");

    const [deployer] = await ethers.getSigners();
    console.log("Deploying with account:", deployer.address);
    console.log("Account balance:", (await deployer.getBalance()).toString());

    // Deploy DAO Token
    console.log("\n📄 Deploying DAO Token...");
    const DAOToken = await hre.ethers.getContractFactory("DAOToken");
    const token = await DAOToken.deploy();
    await token.deployed();
    console.log("✅ DAOToken deployed to:", token.address);

    // Deploy Treasury
    console.log("\n💰 Deploying Treasury...");
    const DAOTreasury = await hre.ethers.getContractFactory("DAOTreasury");
    const treasury = await DAOTreasury.deploy();
    await treasury.deployed();
    console.log("✅ DAOTreasury deployed to:", treasury.address);

    // Deploy Timelock (48 hours delay)
    console.log("\n⏰ Deploying Timelock...");
    const TimelockController = await hre.ethers.getContractFactory("TimelockController");
    const timelock = await TimelockController.deploy(
        172800, // 48 hours in seconds
        [], // proposers (will be set to governance)
        [], // executors (will be set to governance)
        ethers.constants.AddressZero // admin (no admin)
    );
    await timelock.deployed();
    console.log("✅ TimelockController deployed to:", timelock.address);

    // Deploy Governance
    console.log("\n🗳️  Deploying Governance...");
    const DAOGovernance = await hre.ethers.getContractFactory("DAOGovernance");
    const governance = await DAOGovernance.deploy(
        token.address,
        timelock.address,
        treasury.address
    );
    await governance.deployed();
    console.log("✅ DAOGovernance deployed to:", governance.address);

    // Setup permissions
    console.log("\n🔐 Setting up permissions...");

    // Grant timelock roles to governance
    const proposerRole = await timelock.PROPOSER_ROLE();
    const executorRole = await timelock.EXECUTOR_ROLE();
    const adminRole = await timelock.TIMELOCK_ADMIN_ROLE();

    await timelock.grantRole(proposerRole, governance.address);
    console.log("✅ Granted PROPOSER_ROLE to governance");

    await timelock.grantRole(executorRole, governance.address);
    console.log("✅ Granted EXECUTOR_ROLE to governance");

    // Transfer ownership to timelock
    await treasury.transferOwnership(timelock.address);
    console.log("✅ Transferred treasury ownership to timelock");

    await token.addMinter(governance.address);
    console.log("✅ Added governance as token minter");

    await token.transferOwnership(timelock.address);
    console.log("✅ Transferred token ownership to timelock");

    // Renounce admin role from timelock
    await timelock.renounceRole(adminRole, deployer.address);
    console.log("✅ Renounced admin role from timelock");

    // Save deployment info
    const deploymentInfo = {
        network: hre.network.name,
        deployer: deployer.address,
        deployedAt: new Date().toISOString(),
        contracts: {
            token: token.address,
            treasury: treasury.address,
            timelock: timelock.address,
            governance: governance.address
        },
        transactions: {
            token: token.deployTransaction.hash,
            treasury: treasury.deployTransaction.hash,
            timelock: timelock.deployTransaction.hash,
            governance: governance.deployTransaction.hash
        }
    };

    // Save to frontend
    const frontendDir = '../frontend/src/contracts';
    if (!fs.existsSync(frontendDir)) {
        fs.mkdirSync(frontendDir, { recursive: true });
    }

    fs.writeFileSync(
        `${frontendDir}/deployment.json`,
        JSON.stringify(deploymentInfo, null, 2)
    );

    // Copy ABIs
    const artifacts = [
        { name: 'DAOToken', address: token.address },
        { name: 'DAOTreasury', address: treasury.address },
        { name: 'DAOGovernance', address: governance.address }
    ];

    for (const artifact of artifacts) {
        try {
            const contractArtifact = await hre.artifacts.readArtifact(artifact.name);
            fs.writeFileSync(
                `${frontendDir}/${artifact.name}.json`,
                JSON.stringify({
                    address: artifact.address,
                    abi: contractArtifact.abi
                }, null, 2)
            );
        } catch (error) {
            console.log(`⚠️  Could not copy ABI for ${artifact.name}:`, error.message);
        }
    }

    console.log("\n📋 Deployment Summary:");
    console.log("=".repeat(50));
    console.log("Token:", token.address);
    console.log("Treasury:", treasury.address);
    console.log("Timelock:", timelock.address);
    console.log("Governance:", governance.address);
    console.log("=".repeat(50));

    console.log("\n🎉 DAO deployment completed successfully!");
    console.log("🔗 Contract artifacts saved to frontend");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });