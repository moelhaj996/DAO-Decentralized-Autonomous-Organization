'use client';

import { useState } from 'react';

// Mock data for demonstration
const mockProposals = [
  {
    id: 1,
    title: "Allocate 10 ETH for Development",
    description: "Fund the development team for Q4 2024 work on smart contract improvements and frontend enhancements.",
    proposer: "0x1234...5678",
    status: "Active",
    forVotes: 2500,
    againstVotes: 150,
    endTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
    isTreasuryProposal: true
  },
  {
    id: 2,
    title: "Update Governance Parameters",
    description: "Reduce voting period from 7 days to 5 days to increase agility while maintaining security.",
    proposer: "0x8765...4321",
    status: "Pending",
    forVotes: 1800,
    againstVotes: 300,
    endTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
    isTreasuryProposal: false
  }
];

const mockStats = {
  tokenBalance: "5,000",
  votingPower: "5,000",
  proposalsCreated: 3,
  votescast: 12
};

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'proposals' | 'treasury'>('overview');
  const [isWalletConnected, setIsWalletConnected] = useState(false);

  const connectWallet = () => {
    setIsWalletConnected(true);
  };

  if (!isWalletConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center">
        <div className="text-center max-w-md">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            DAO Governance Platform
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Participate in decentralized decision making
          </p>
          <button
            onClick={connectWallet}
            className="btn-primary text-lg px-8 py-3"
          >
            Connect Wallet
          </button>
          <p className="text-sm text-gray-500 mt-4">
            Demo mode - Click to simulate wallet connection
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">DAO Dashboard</h1>
              <p className="text-gray-600">Participate in decentralized governance</p>
            </div>
            <button className="btn-primary">
              Create Proposal
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card p-6">
            <div className="text-2xl font-bold text-primary-600">
              {mockStats.tokenBalance}
            </div>
            <div className="text-gray-600">Token Balance</div>
          </div>

          <div className="card p-6">
            <div className="text-2xl font-bold text-green-600">
              {mockStats.votingPower}
            </div>
            <div className="text-gray-600">Voting Power</div>
          </div>

          <div className="card p-6">
            <div className="text-2xl font-bold text-purple-600">
              {mockStats.proposalsCreated}
            </div>
            <div className="text-gray-600">Proposals Created</div>
          </div>

          <div className="card p-6">
            <div className="text-2xl font-bold text-orange-600">
              {mockStats.votescast}
            </div>
            <div className="text-gray-600">Votes Cast</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {['overview', 'proposals', 'treasury'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm capitalize ${
                  activeTab === tab
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="card p-6">
                <h3 className="text-lg font-semibold mb-4">DAO Overview</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Governance</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Token-based voting system</li>
                      <li>• 48-hour timelock for security</li>
                      <li>• 4% quorum requirement</li>
                      <li>• 7-day voting period</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Treasury</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Multi-asset support (ETH, ERC-20)</li>
                      <li>• Proposal-based allocations</li>
                      <li>• Transparent fund tracking</li>
                      <li>• Role-based access control</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'proposals' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Active Proposals</h2>
                <div className="flex space-x-2">
                  <button className="btn-secondary">All</button>
                  <button className="btn-secondary">Active</button>
                  <button className="btn-secondary">Treasury</button>
                </div>
              </div>

              {mockProposals.map(proposal => (
                <div key={proposal.id} className="card p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">{proposal.title}</h3>
                      <span className={`px-2 py-1 rounded text-sm font-medium ${
                        proposal.status === 'Active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {proposal.status}
                      </span>
                    </div>

                    {proposal.isTreasuryProposal && (
                      <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-sm font-medium">
                        Treasury
                      </span>
                    )}
                  </div>

                  <p className="text-gray-600 mb-4">{proposal.description}</p>

                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between text-sm">
                      <span>For: {proposal.forVotes.toLocaleString()}</span>
                      <span>Against: {proposal.againstVotes.toLocaleString()}</span>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div className="flex h-full rounded-full overflow-hidden">
                        <div
                          className="bg-green-500"
                          style={{ width: `${(proposal.forVotes / (proposal.forVotes + proposal.againstVotes)) * 100}%` }}
                        />
                        <div
                          className="bg-red-500"
                          style={{ width: `${(proposal.againstVotes / (proposal.forVotes + proposal.againstVotes)) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-sm text-gray-500 mb-4">
                    <span>Proposer: {proposal.proposer}</span>
                    <span>Ends: {proposal.endTime.toLocaleDateString()}</span>
                  </div>

                  {proposal.status === 'Active' && (
                    <div className="flex space-x-2">
                      <button className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700">
                        Vote For
                      </button>
                      <button className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700">
                        Vote Against
                      </button>
                      <button className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700">
                        Abstain
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'treasury' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="card p-6">
                  <div className="text-2xl font-bold text-green-600">
                    25.5 ETH
                  </div>
                  <div className="text-gray-600">Treasury Balance</div>
                </div>

                <div className="card p-6">
                  <div className="text-2xl font-bold text-blue-600">
                    8
                  </div>
                  <div className="text-gray-600">Total Allocations</div>
                </div>

                <div className="card p-6">
                  <div className="text-2xl font-bold text-yellow-600">
                    3
                  </div>
                  <div className="text-gray-600">Pending</div>
                </div>

                <div className="card p-6">
                  <div className="text-2xl font-bold text-purple-600">
                    5
                  </div>
                  <div className="text-gray-600">Executed</div>
                </div>
              </div>

              <div className="card p-6">
                <h3 className="text-lg font-semibold mb-4">Treasury Management</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Funding Sources</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Member contributions</li>
                      <li>• Revenue from DAO activities</li>
                      <li>• Investment returns</li>
                      <li>• Grants and partnerships</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Allocation Categories</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Development and operations</li>
                      <li>• Marketing and community</li>
                      <li>• Legal and compliance</li>
                      <li>• Research and innovation</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}