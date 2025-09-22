// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract DAOTreasury is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    struct Allocation {
        address recipient;
        uint256 amount;
        address token;
        bool executed;
        uint256 timestamp;
        string description;
    }

    mapping(uint256 => Allocation) public allocations;
    mapping(address => bool) public authorizedExecutors;
    mapping(address => uint256) public tokenBalances;

    uint256 public allocationCounter;
    uint256 public totalETHBalance;

    event FundsReceived(address indexed from, uint256 amount);
    event TokensReceived(address indexed token, address indexed from, uint256 amount);
    event AllocationCreated(uint256 indexed allocationId, address recipient, uint256 amount);
    event AllocationExecuted(uint256 indexed allocationId, address recipient, uint256 amount);
    event ExecutorAuthorized(address indexed executor);
    event ExecutorRevoked(address indexed executor);

    modifier onlyAuthorized() {
        require(authorizedExecutors[msg.sender] || msg.sender == owner(), "Not authorized");
        _;
    }

    constructor() {
        authorizedExecutors[msg.sender] = true;
    }

    receive() external payable {
        totalETHBalance += msg.value;
        emit FundsReceived(msg.sender, msg.value);
    }

    function depositTokens(address token, uint256 amount) external nonReentrant {
        require(token != address(0), "Invalid token address");
        require(amount > 0, "Amount must be greater than 0");

        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);
        tokenBalances[token] += amount;

        emit TokensReceived(token, msg.sender, amount);
    }

    function createAllocation(
        address recipient,
        uint256 amount,
        address token, // address(0) for ETH
        string memory description
    ) external onlyAuthorized returns (uint256) {
        require(recipient != address(0), "Invalid recipient");
        require(amount > 0, "Amount must be greater than 0");
        require(bytes(description).length > 0, "Description required");

        if (token == address(0)) {
            require(amount <= totalETHBalance, "Insufficient ETH balance");
        } else {
            require(amount <= tokenBalances[token], "Insufficient token balance");
        }

        allocationCounter++;

        allocations[allocationCounter] = Allocation({
            recipient: recipient,
            amount: amount,
            token: token,
            executed: false,
            timestamp: block.timestamp,
            description: description
        });

        emit AllocationCreated(allocationCounter, recipient, amount);
        return allocationCounter;
    }

    function executeAllocation(uint256 allocationId) external onlyAuthorized nonReentrant {
        Allocation storage allocation = allocations[allocationId];
        require(!allocation.executed, "Allocation already executed");
        require(allocation.recipient != address(0), "Invalid allocation");

        allocation.executed = true;

        if (allocation.token == address(0)) {
            // ETH transfer
            require(allocation.amount <= totalETHBalance, "Insufficient ETH balance");
            totalETHBalance -= allocation.amount;

            (bool success, ) = allocation.recipient.call{value: allocation.amount}("");
            require(success, "ETH transfer failed");
        } else {
            // Token transfer
            require(allocation.amount <= tokenBalances[allocation.token], "Insufficient token balance");
            tokenBalances[allocation.token] -= allocation.amount;

            IERC20(allocation.token).safeTransfer(allocation.recipient, allocation.amount);
        }

        emit AllocationExecuted(allocationId, allocation.recipient, allocation.amount);
    }

    function authorizeExecutor(address executor) external onlyOwner {
        require(executor != address(0), "Invalid executor address");
        authorizedExecutors[executor] = true;
        emit ExecutorAuthorized(executor);
    }

    function revokeExecutor(address executor) external onlyOwner {
        require(executor != owner(), "Cannot revoke owner");
        authorizedExecutors[executor] = false;
        emit ExecutorRevoked(executor);
    }

    function getETHBalance() external view returns (uint256) {
        return totalETHBalance;
    }

    function getTokenBalance(address token) external view returns (uint256) {
        return tokenBalances[token];
    }

    function getAllocation(uint256 allocationId) external view returns (Allocation memory) {
        return allocations[allocationId];
    }

    // Emergency functions
    function emergencyWithdrawETH(address payable to, uint256 amount) external onlyOwner {
        require(amount <= totalETHBalance, "Insufficient balance");
        totalETHBalance -= amount;
        (bool success, ) = to.call{value: amount}("");
        require(success, "Transfer failed");
    }

    function emergencyWithdrawToken(address token, address to, uint256 amount) external onlyOwner {
        require(amount <= tokenBalances[token], "Insufficient balance");
        tokenBalances[token] -= amount;
        IERC20(token).safeTransfer(to, amount);
    }
}