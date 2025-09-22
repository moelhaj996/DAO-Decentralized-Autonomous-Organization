// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/governance/TimelockController.sol";
import "./DAOToken.sol";
import "./DAOTreasury.sol";
import "./DAOGovernance.sol";

contract DAOFactory {
    struct DAO {
        string name;
        address token;
        address treasury;
        address governance;
        address timelock;
        address creator;
        uint256 createdAt;
    }

    mapping(uint256 => DAO) public daos;
    mapping(address => uint256[]) public creatorDAOs;
    uint256 public daoCounter;

    event DAOCreated(
        uint256 indexed daoId,
        string name,
        address indexed creator,
        address token,
        address treasury,
        address governance,
        address timelock
    );

    function createDAO(
        string memory name,
        string memory tokenName,
        string memory tokenSymbol,
        uint256 initialSupply
    ) external returns (uint256) {
        require(bytes(name).length > 0, "DAO name required");
        require(initialSupply > 0, "Initial supply must be greater than 0");

        daoCounter++;

        // Deploy token
        DAOToken token = new DAOToken();
        // Note: You'd need to modify DAOToken constructor to accept parameters

        // Deploy treasury
        DAOTreasury treasury = new DAOTreasury();

        // Deploy timelock (48 hours delay)
        address[] memory proposers = new address[](1);
        address[] memory executors = new address[](1);
        proposers[0] = address(0); // Governor will be proposer
        executors[0] = address(0); // Governor will be executor

        TimelockController timelock = new TimelockController(
            172800, // 48 hours
            proposers,
            executors,
            address(0) // no admin
        );

        // Deploy governance
        DAOGovernance governance = new DAOGovernance(
            IVotes(address(token)),
            timelock,
            address(treasury)
        );

        // Setup permissions
        treasury.transferOwnership(address(timelock));
        token.addMinter(address(governance));
        token.transferOwnership(address(timelock));

        // Grant roles to governance contract
        bytes32 proposerRole = timelock.PROPOSER_ROLE();
        bytes32 executorRole = timelock.EXECUTOR_ROLE();
        bytes32 adminRole = timelock.TIMELOCK_ADMIN_ROLE();

        timelock.grantRole(proposerRole, address(governance));
        timelock.grantRole(executorRole, address(governance));
        timelock.renounceRole(adminRole, address(this));

        // Mint initial tokens to creator
        token.mint(msg.sender, initialSupply);

        // Store DAO info
        daos[daoCounter] = DAO({
            name: name,
            token: address(token),
            treasury: address(treasury),
            governance: address(governance),
            timelock: address(timelock),
            creator: msg.sender,
            createdAt: block.timestamp
        });

        creatorDAOs[msg.sender].push(daoCounter);

        emit DAOCreated(
            daoCounter,
            name,
            msg.sender,
            address(token),
            address(treasury),
            address(governance),
            address(timelock)
        );

        return daoCounter;
    }

    function getDAO(uint256 daoId) external view returns (DAO memory) {
        return daos[daoId];
    }

    function getCreatorDAOs(address creator) external view returns (uint256[] memory) {
        return creatorDAOs[creator];
    }

    function getTotalDAOs() external view returns (uint256) {
        return daoCounter;
    }
}