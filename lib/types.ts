export interface Token {
  id: string
  name: string
  symbol: string
  price: number
  priceChange24h: number
  volume24h: number
  marketCap: number
  supply: number
  influenceScore: number
  trustScore: number
  category: "Creator" | "Influencer" | "Brand" | "Community"
  creator: Creator
  logo: string
  contractAddress: string
  holders: number
  stakedAmount: number
  createdAt: string
}

export interface Creator {
  id: string
  name: string
  avatar: string
  banner?: string
  bio?: string
  influenceScore: number
  trustScore: number
  followers: number
  tokenId?: string
  socialLinks?: {
    twitter?: string
    discord?: string
    website?: string
  }
  verified: boolean
}

export interface Proposal {
  id: string
  title: string
  description: string
  status: "active" | "passed" | "rejected" | "pending"
  votesFor: number
  votesAgainst: number
  votesAbstain: number
  totalVotes: number
  quorum: number
  deadline: string
  creator: Creator
  createdAt: string
}

export interface Transaction {
  id: string
  type: "buy" | "sell" | "stake" | "unstake" | "create" | "vote"
  token: Token
  amount: number
  value: number
  timestamp: string
  txHash: string
}

export interface Activity {
  id: string
  type: "launch" | "trade" | "stake" | "proposal" | "ranking"
  title: string
  description: string
  timestamp: string
  actor: Creator
  token?: Token
  value?: number
}

export interface StakingPosition {
  tokenId: string
  token: Token
  stakedAmount: number
  rewards: number
  apy: number
  stakedAt: string
}

export interface PortfolioHolding {
  token: Token
  balance: number
  value: number
  avgBuyPrice: number
  profitLoss: number
  profitLossPercent: number
}
