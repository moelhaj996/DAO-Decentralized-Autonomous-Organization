// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/governance/Governor.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorSettings.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorCountingSimple.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorVotes.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorVotesQuorumFraction.sol";
import "@openzeppelin/contracts/governance/extensions/GovernorTimelockControl.sol";
import "@openzeppelin/contracts/governance/TimelockController.sol";
import "./DAOTreasury.sol";

contract DAOGovernance is
    Governor,
    GovernorSettings,
    GovernorCountingSimple,
    GovernorVotes,
    GovernorVotesQuorumFraction,
    GovernorTimelockControl
{
    DAOTreasury public treasury;

    struct ProposalInfo {
        uint256 id;
        string title;
        string description;
        address proposer;
        uint256 startTime;
        uint256 endTime;
        uint256 forVotes;
        uint256 againstVotes;
        uint256 abstainVotes;
        ProposalState state;
        bool isTreasuryProposal;
        uint256 requestedAmount;
        address requestedToken;
    }

    mapping(uint256 => ProposalInfo) public proposalDetails;
    mapping(address => uint256) public memberProposalCount;
    mapping(uint256 => bool) public treasuryProposals;

    event ProposalCreatedWithDetails(
        uint256 indexed proposalId,
        string title,
        string description,
        address proposer
    );

    event TreasuryProposalCreated(
        uint256 indexed proposalId,
        uint256 amount,
        address token,
        address recipient
    );

    constructor(
        IVotes _token,
        TimelockController _timelock,
        address _treasury
    )
        Governor("DAO Governance")
        GovernorSettings(7200, 50400, 1000e18) // 1 day voting delay, 7 days voting period, 1000 tokens proposal threshold
        GovernorVotes(_token)
        GovernorVotesQuorumFraction(4) // 4% quorum
        GovernorTimelockControl(_timelock)
    {
        treasury = DAOTreasury(payable(_treasury));
    }

    function propose(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        string memory description,
        string memory title
    ) public returns (uint256) {
        uint256 proposalId = super.propose(targets, values, calldatas, description);

        // Store additional proposal details
        proposalDetails[proposalId] = ProposalInfo({
            id: proposalId,
            title: title,
            description: description,
            proposer: msg.sender,
            startTime: block.timestamp + votingDelay(),
            endTime: block.timestamp + votingDelay() + votingPeriod(),
            forVotes: 0,
            againstVotes: 0,
            abstainVotes: 0,
            state: ProposalState.Pending,
            isTreasuryProposal: false,
            requestedAmount: 0,
            requestedToken: address(0)
        });

        memberProposalCount[msg.sender]++;

        emit ProposalCreatedWithDetails(proposalId, title, description, msg.sender);

        return proposalId;
    }

    function proposeTreasuryAllocation(
        address recipient,
        uint256 amount,
        address token,
        string memory title,
        string memory description
    ) external returns (uint256) {
        require(recipient != address(0), "Invalid recipient");
        require(amount > 0, "Invalid amount");

        // Create the proposal calldata for treasury allocation
        bytes memory callData = abi.encodeWithSignature(
            "createAllocation(address,uint256,address,string)",
            recipient,
            amount,
            token,
            description
        );

        address[] memory targets = new address[](1);
        uint256[] memory values = new uint256[](1);
        bytes[] memory calldatas = new bytes[](1);

        targets[0] = address(treasury);
        values[0] = 0;
        calldatas[0] = callData;

        uint256 proposalId = propose(targets, values, calldatas, description, title);

        // Mark as treasury proposal
        treasuryProposals[proposalId] = true;
        proposalDetails[proposalId].isTreasuryProposal = true;
        proposalDetails[proposalId].requestedAmount = amount;
        proposalDetails[proposalId].requestedToken = token;

        emit TreasuryProposalCreated(proposalId, amount, token, recipient);

        return proposalId;
    }

    function _execute(
        uint256 proposalId,
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        bytes32 descriptionHash
    ) internal override(Governor, GovernorTimelockControl) {
        super._execute(proposalId, targets, values, calldatas, descriptionHash);

        // Update proposal state
        proposalDetails[proposalId].state = ProposalState.Executed;
    }

    function _cancel(
        address[] memory targets,
        uint256[] memory values,
        bytes[] memory calldatas,
        bytes32 descriptionHash
    ) internal override(Governor, GovernorTimelockControl) returns (uint256) {
        uint256 proposalId = super._cancel(targets, values, calldatas, descriptionHash);
        proposalDetails[proposalId].state = ProposalState.Canceled;
        return proposalId;
    }

    function getProposalDetails(uint256 proposalId) external view returns (ProposalInfo memory) {
        ProposalInfo memory details = proposalDetails[proposalId];
        details.state = state(proposalId);

        // Update vote counts
        (details.againstVotes, details.forVotes, details.abstainVotes) = proposalVotes(proposalId);

        return details;
    }

    function getAllActiveProposals() external view returns (uint256[] memory) {
        // This is a simplified version - in production, you'd want to implement pagination
        uint256[] memory activeProposals = new uint256[](100); // Max 100 for gas limits
        uint256 count = 0;

        // Note: In production, you'd need to track proposal IDs more efficiently
        for (uint256 i = 1; i <= 1000 && count < 100; i++) {
            if (proposalDetails[i].id != 0) {
                ProposalState currentState = state(i);
                if (currentState == ProposalState.Active || currentState == ProposalState.Pending) {
                    activeProposals[count] = i;
                    count++;
                }
            }
        }

        // Resize array
        uint256[] memory result = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            result[i] = activeProposals[i];
        }

        return result;
    }

    function getTreasuryBalance() external view returns (uint256 ethBalance, address[] memory tokens, uint256[] memory tokenBalances) {
        ethBalance = treasury.getETHBalance();

        // For simplicity, return empty arrays for tokens
        // In production, you'd want to track supported tokens
        tokens = new address[](0);
        tokenBalances = new uint256[](0);
    }

    function getMemberStats(address member) external view returns (
        uint256 tokenBalance,
        uint256 votingPower,
        uint256 proposalsCreated,
        uint256 proposalsVoted
    ) {
        tokenBalance = getVotes(member);
        votingPower = getVotes(member);
        proposalsCreated = memberProposalCount[member];
        // proposalsVoted would need additional tracking in production
        proposalsVoted = 0;
    }

    // Override required functions
    function votingDelay() public pure override(IGovernor, GovernorSettings) returns (uint256) {
        return super.votingDelay();
    }

    function votingPeriod() public pure override(IGovernor, GovernorSettings) returns (uint256) {
        return super.votingPeriod();
    }

    function quorum(uint256 blockNumber) public view override(IGovernor, GovernorVotesQuorumFraction) returns (uint256) {
        return super.quorum(blockNumber);
    }

    function proposalThreshold() public pure override(Governor, GovernorSettings) returns (uint256) {
        return super.proposalThreshold();
    }

    function _executor() internal view override(Governor, GovernorTimelockControl) returns (address) {
        return super._executor();
    }

    function supportsInterface(bytes4 interfaceId) public view override(Governor, GovernorTimelockControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}