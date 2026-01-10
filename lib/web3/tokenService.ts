import { ethers } from "ethers"

// Token Factory ABI for fetching created tokens
const TOKEN_FACTORY_ABI = [
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "address", name: "creator", type: "address" },
      { indexed: false, internalType: "address", name: "tokenAddress", type: "address" },
      { indexed: false, internalType: "string", name: "name", type: "string" },
      { indexed: false, internalType: "string", name: "symbol", type: "string" },
      { indexed: false, internalType: "uint256", name: "supply", type: "uint256" },
    ],
    name: "TokenCreated",
    type: "event",
  },
  {
    inputs: [],
    name: "getAllTokens",
    outputs: [{ internalType: "address[]", name: "", type: "address[]" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "creator", type: "address" }],
    name: "getTokensByCreator",
    outputs: [{ internalType: "address[]", name: "", type: "address[]" }],
    stateMutability: "view",
    type: "function",
  },
]

// ERC20 Token ABI for balance and token info
const ERC20_ABI = [
  {
    inputs: [],
    name: "name",
    outputs: [{ internalType: "string", name: "", type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "symbol",
    outputs: [{ internalType: "string", name: "", type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalSupply",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "decimals",
    outputs: [{ internalType: "uint8", name: "", type: "uint8" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "account", type: "address" }],
    name: "balanceOf",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "metadataURI",
    outputs: [{ internalType: "string", name: "", type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "creator",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
]

// Contract addresses
const TOKEN_FACTORY_ADDRESS = process.env.NEXT_PUBLIC_TOKEN_FACTORY_ADDRESS || "0x0000000000000000000000000000000000000000"
const SEPOLIA_RPC = "https://rpc.sepolia.org"

export interface TokenData {
  address: string
  name: string
  symbol: string
  totalSupply: string
  decimals: number
  creator: string
  metadata?: TokenMetadata
  balance?: string
  price?: number
  priceChange24h?: number
  marketCap?: number
  volume24h?: number
  holders?: number
}

export interface TokenMetadata {
  name: string
  symbol: string
  description: string
  category: string
  logo?: string
}

export interface UserPortfolio {
  tokensHeld: TokenData[]
  tokensCreated: TokenData[]
  totalValue: number
  totalTokensHeld: number
  totalTokensCreated: number
  influenceScore: number
  trustScore: number
}

// Get provider (read-only or with signer)
function getProvider() {
  if (typeof window !== "undefined" && window.ethereum) {
    return new ethers.BrowserProvider(window.ethereum)
  }
  return new ethers.JsonRpcProvider(SEPOLIA_RPC)
}

// Helper: query logs in paginated block ranges to avoid RPC limits
async function queryFilterPaginated(contract: any, filter: any, fromBlock: number, toBlock: number | "latest") {
  const provider = contract.provider || getProvider()

  let endBlock: number
  if (toBlock === "latest") {
    endBlock = await provider.getBlockNumber()
  } else {
    endBlock = toBlock
  }

  const results: any[] = []
  let start = fromBlock

  while (start <= endBlock) {
    const chunkEnd = Math.min(start + MAX_BLOCK_RANGE - 1, endBlock)
    try {
      // ethers v6: contract.queryFilter(filter, start, chunkEnd)
      const chunk = await contract.queryFilter(filter, start, chunkEnd)
      if (chunk && chunk.length) results.push(...chunk)
    } catch (err) {
      // If a chunk fails, log and continue with next chunk to be resilient
      console.warn(`queryFilter chunk failed ${start}-${chunkEnd}:`, err)
    }
    start = chunkEnd + 1
  }

  return results
}

// Fetch all tokens created on the platform
export async function getAllTokens(): Promise<TokenData[]> {
  try {
    const provider = getProvider()
    const tokenFactory = new ethers.Contract(TOKEN_FACTORY_ADDRESS, TOKEN_FACTORY_ABI, provider)

    // Try to get all tokens from contract function
    let tokenAddresses: string[] = []
    
    try {
      tokenAddresses = await tokenFactory.getAllTokens()
    } catch {
      // If getAllTokens doesn't exist, fetch from events (paginated to avoid RPC limits)
      const filter = tokenFactory.filters.TokenCreated()
      const events = await queryFilterPaginated(tokenFactory, filter, 0, "latest")
      tokenAddresses = events.map((event) => {
        const parsed = tokenFactory.interface.parseLog({
          topics: event.topics as string[],
          data: event.data,
        })
        return parsed?.args?.tokenAddress || parsed?.args?.[1]
      })
    }

    // Fetch details for each token
    const tokens = await Promise.all(
      tokenAddresses.map((address) => getTokenDetails(address))
    )

    return tokens.filter((t): t is TokenData => t !== null)
  } catch (error) {
    console.error("Error fetching all tokens:", error)
    return []
  }
}

// Fetch tokens created by a specific user
export async function getTokensByCreator(creatorAddress: string): Promise<TokenData[]> {
  try {
    const provider = getProvider()
    const tokenFactory = new ethers.Contract(TOKEN_FACTORY_ADDRESS, TOKEN_FACTORY_ABI, provider)

    let tokenAddresses: string[] = []

    try {
      tokenAddresses = await tokenFactory.getTokensByCreator(creatorAddress)
    } catch {
      // Fallback to event filtering (paginated)
      const filter = tokenFactory.filters.TokenCreated(creatorAddress)
      const events = await queryFilterPaginated(tokenFactory, filter, 0, "latest")
      tokenAddresses = events.map((event) => {
        const parsed = tokenFactory.interface.parseLog({
          topics: event.topics as string[],
          data: event.data,
        })
        return parsed?.args?.tokenAddress || parsed?.args?.[1]
      })
    }

    const tokens = await Promise.all(
      tokenAddresses.map((address) => getTokenDetails(address))
    )

    return tokens.filter((t): t is TokenData => t !== null)
  } catch (error) {
    console.error("Error fetching tokens by creator:", error)
    return []
  }
}

// Get token details by address
export async function getTokenDetails(tokenAddress: string): Promise<TokenData | null> {
  try {
    const provider = getProvider()
    const token = new ethers.Contract(tokenAddress, ERC20_ABI, provider)

    const [name, symbol, totalSupply, decimals] = await Promise.all([
      token.name(),
      token.symbol(),
      token.totalSupply(),
      token.decimals().catch(() => 18),
    ])

    // Try to get creator and metadata
    let creator = ""
    let metadata: TokenMetadata | undefined

    try {
      creator = await token.creator()
    } catch {
      creator = "Unknown"
    }

    try {
      const metadataURI = await token.metadataURI()
      if (metadataURI) {
        metadata = JSON.parse(metadataURI)
      }
    } catch {
      // No metadata available
    }

    return {
      address: tokenAddress,
      name,
      symbol,
      totalSupply: ethers.formatUnits(totalSupply, decimals),
      decimals,
      creator,
      metadata,
      // Mock price data for now - in production, fetch from AMM/DEX
      price: Math.random() * 10,
      priceChange24h: (Math.random() - 0.5) * 20,
      marketCap: Number(ethers.formatUnits(totalSupply, decimals)) * Math.random() * 10,
      volume24h: Math.random() * 1000000,
      holders: Math.floor(Math.random() * 10000),
    }
  } catch (error) {
    console.error(`Error fetching token details for ${tokenAddress}:`, error)
    return null
  }
}

// Get user's token balances
export async function getUserTokenBalances(userAddress: string): Promise<TokenData[]> {
  try {
    const allTokens = await getAllTokens()
    const provider = getProvider()

    const tokensWithBalance = await Promise.all(
      allTokens.map(async (tokenData): Promise<TokenData | null> => {
        try {
          const token = new ethers.Contract(tokenData.address, ERC20_ABI, provider)
          const balance = await token.balanceOf(userAddress)
          const formattedBalance = ethers.formatUnits(balance, tokenData.decimals)

          if (Number(formattedBalance) > 0) {
            return {
              ...tokenData,
              balance: formattedBalance,
            }
          }
          return null
        } catch {
          return null
        }
      })
    )

    return tokensWithBalance.filter((t): t is TokenData => t !== null)
  } catch (error) {
    console.error("Error fetching user token balances:", error)
    return []
  }
}

// Get complete user portfolio
export async function getUserPortfolio(userAddress: string): Promise<UserPortfolio> {
  try {
    const [tokensHeld, tokensCreated] = await Promise.all([
      getUserTokenBalances(userAddress),
      getTokensByCreator(userAddress),
    ])

    // Calculate total value
    const totalValue = tokensHeld.reduce((acc, token) => {
      const balance = Number(token.balance || 0)
      const price = token.price || 0
      return acc + balance * price
    }, 0)

    // Calculate scores based on activity
    const influenceScore = Math.min(100, 50 + tokensCreated.length * 10 + tokensHeld.length * 2)
    const trustScore = Math.min(100, 60 + tokensCreated.length * 5 + tokensHeld.length * 3)

    return {
      tokensHeld,
      tokensCreated,
      totalValue,
      totalTokensHeld: tokensHeld.length,
      totalTokensCreated: tokensCreated.length,
      influenceScore,
      trustScore,
    }
  } catch (error) {
    console.error("Error fetching user portfolio:", error)
    return {
      tokensHeld: [],
      tokensCreated: [],
      totalValue: 0,
      totalTokensHeld: 0,
      totalTokensCreated: 0,
      influenceScore: 0,
      trustScore: 0,
    }
  }
}

// Get connected wallet address
export async function getConnectedAddress(): Promise<string | null> {
  if (typeof window === "undefined" || !window.ethereum) {
    return null
  }

  try {
    const accounts = (await window.ethereum.request({
      method: "eth_accounts",
    })) as string[]

    return accounts.length > 0 ? accounts[0] : null
  } catch {
    return null
  }
}

// BondingCurveAMM ABI for price and trade functions
const BONDING_CURVE_AMM_ABI = [
  {
    inputs: [],
    name: "basePrice",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "k",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "supply", type: "uint256" }],
    name: "priceAt",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "token",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "tokenOwner",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "address", name: "buyer", type: "address" },
      { indexed: false, internalType: "uint256", name: "ethIn", type: "uint256" },
      { indexed: false, internalType: "uint256", name: "tokensOut", type: "uint256" },
      { indexed: false, internalType: "uint256", name: "newReserve", type: "uint256" },
    ],
    name: "Bought",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "address", name: "seller", type: "address" },
      { indexed: false, internalType: "uint256", name: "tokensIn", type: "uint256" },
      { indexed: false, internalType: "uint256", name: "ethOut", type: "uint256" },
      { indexed: false, internalType: "uint256", name: "newReserve", type: "uint256" },
    ],
    name: "Sold",
    type: "event",
  },
]

export interface TradeEvent {
  type: "buy" | "sell"
  trader: string
  ethAmount: string
  tokenAmount: string
  timestamp: number
  txHash: string
  blockNumber: number
}

export interface PriceHistoryPoint {
  date: string
  price: number
  volume: number
  timestamp: number
}

export interface BondingCurvePoint {
  supply: number
  price: number
}

export interface AMMData {
  basePrice: string
  k: string
  currentPrice: string
  tokenAddress: string
  tokenOwner: string
  ethReserve: string
  tokenReserve: string
}

// Get AMM contract address for a token (if exists)
// Only returns AMM address if it's specifically mapped to this token
export async function getAMMForToken(tokenAddress: string): Promise<string | null> {
  // Check localStorage for saved AMM mapping
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("influencex_token_amm_mapping")
      if (stored) {
        const mapping = JSON.parse(stored)
        const entry = mapping[tokenAddress.toLowerCase()]
        if (entry?.ammAddress) {
          return entry.ammAddress
        }
      }
    } catch {
      // Ignore localStorage errors
    }
  }
  
  // Don't return default AMM - only return if there's a specific mapping for this token
  // The default AMM might not be configured for all tokens
  return null
}

// Get AMM data for a token
export async function getAMMData(ammAddress: string): Promise<AMMData | null> {
  try {
    // Validate address format first
    if (!ammAddress || !ethers.isAddress(ammAddress)) {
      console.log("Invalid AMM address:", ammAddress)
      return null
    }
    
    const provider = getProvider()
    
    // Check if address has code (is a contract)
    const code = await provider.getCode(ammAddress)
    if (code === "0x") {
      console.log("Address is not a contract:", ammAddress)
      return null
    }
    
    // First verify this is actually an AMM contract by checking if it has AMM functions
    const amm = new ethers.Contract(ammAddress, BONDING_CURVE_AMM_ABI, provider)
    
    // Try to call basePrice - if it fails, this isn't an AMM
    let basePrice, k, tokenAddress, tokenOwner
    try {
      [basePrice, k, tokenAddress, tokenOwner] = await Promise.all([
        amm.basePrice(),
        amm.k(),
        amm.token(),
        amm.tokenOwner(),
      ])
    } catch (error) {
      console.log("Address is not a valid AMM contract:", ammAddress)
      return null
    }
    
    const ethReserve = await provider.getBalance(ammAddress)
    
    // Get token balance in AMM
    const token = new ethers.Contract(tokenAddress, ERC20_ABI, provider)
    const tokenReserve = await token.balanceOf(ammAddress)
    const totalSupply = await token.totalSupply()
    const decimals = await token.decimals().catch(() => 18)
    
    // Calculate current price at current supply
    const currentPrice = await amm.priceAt(totalSupply)
    
    return {
      basePrice: ethers.formatEther(basePrice),
      k: ethers.formatEther(k),
      currentPrice: ethers.formatEther(currentPrice),
      tokenAddress,
      tokenOwner,
      ethReserve: ethers.formatEther(ethReserve),
      tokenReserve: ethers.formatUnits(tokenReserve, decimals),
    }
  } catch (error) {
    console.error("Error fetching AMM data:", error)
    return null
  }
}

// Get trade history from AMM events
export async function getTradeHistory(ammAddress: string, fromBlock = 0): Promise<TradeEvent[]> {
  try {
    // Validate address first
    if (!ammAddress || !ethers.isAddress(ammAddress)) {
      return []
    }
    
    const provider = getProvider()
    
    // Check if it's a contract
    const code = await provider.getCode(ammAddress)
    if (code === "0x") {
      return []
    }
    
    const amm = new ethers.Contract(ammAddress, BONDING_CURVE_AMM_ABI, provider)
    
    // Get both Buy and Sell events
    const buyFilter = amm.filters.Bought()
    const sellFilter = amm.filters.Sold()
    
    const [buyEvents, sellEvents] = await Promise.all([
      queryFilterPaginated(amm, buyFilter, fromBlock, "latest"),
      queryFilterPaginated(amm, sellFilter, fromBlock, "latest"),
    ])
    
    const trades: TradeEvent[] = []
    
    // Process buy events
    for (const event of buyEvents) {
      const parsed = amm.interface.parseLog({
        topics: event.topics as string[],
        data: event.data,
      })
      
      if (parsed) {
        const block = await event.getBlock()
        trades.push({
          type: "buy",
          trader: parsed.args.buyer,
          ethAmount: ethers.formatEther(parsed.args.ethIn),
          tokenAmount: ethers.formatUnits(parsed.args.tokensOut, 18),
          timestamp: block?.timestamp || Date.now() / 1000,
          txHash: event.transactionHash,
          blockNumber: event.blockNumber,
        })
      }
    }
    
    // Process sell events
    for (const event of sellEvents) {
      const parsed = amm.interface.parseLog({
        topics: event.topics as string[],
        data: event.data,
      })
      
      if (parsed) {
        const block = await event.getBlock()
        trades.push({
          type: "sell",
          trader: parsed.args.seller,
          ethAmount: ethers.formatEther(parsed.args.ethOut),
          tokenAmount: ethers.formatUnits(parsed.args.tokensIn, 18),
          timestamp: block?.timestamp || Date.now() / 1000,
          txHash: event.transactionHash,
          blockNumber: event.blockNumber,
        })
      }
    }
    
    // Sort by timestamp descending
    return trades.sort((a, b) => b.timestamp - a.timestamp)
  } catch (error) {
    console.error("Error fetching trade history:", error)
    return []
  }
}

// Get price history from trade events
export async function getPriceHistory(ammAddress: string): Promise<PriceHistoryPoint[]> {
  try {
    // Validate address first
    if (!ammAddress || !ethers.isAddress(ammAddress)) {
      return []
    }
    
    const provider = getProvider()
    
    // Check if it's a contract
    const code = await provider.getCode(ammAddress)
    if (code === "0x") {
      return []
    }
    
    const amm = new ethers.Contract(ammAddress, BONDING_CURVE_AMM_ABI, provider)
    
    // Get all trade events
    const buyFilter = amm.filters.Bought()
    const sellFilter = amm.filters.Sold()
    
    const [buyEvents, sellEvents] = await Promise.all([
      queryFilterPaginated(amm, buyFilter, 0, "latest"),
      queryFilterPaginated(amm, sellFilter, 0, "latest"),
    ])
    
    const pricePoints: PriceHistoryPoint[] = []
    
    // Process all events and calculate price from eth/token ratio
    const allEvents = [...buyEvents, ...sellEvents].sort((a, b) => a.blockNumber - b.blockNumber)
    
    for (const event of allEvents) {
      const parsed = amm.interface.parseLog({
        topics: event.topics as string[],
        data: event.data,
      })
      
      if (parsed) {
        const block = await event.getBlock()
        const isBuy = parsed.name === "Bought"
        
        const ethAmount = isBuy 
          ? Number(ethers.formatEther(parsed.args.ethIn))
          : Number(ethers.formatEther(parsed.args.ethOut))
        const tokenAmount = isBuy
          ? Number(ethers.formatUnits(parsed.args.tokensOut, 18))
          : Number(ethers.formatUnits(parsed.args.tokensIn, 18))
        
        const price = tokenAmount > 0 ? ethAmount / tokenAmount : 0
        const timestamp = block?.timestamp || Date.now() / 1000
        
        pricePoints.push({
          date: new Date(timestamp * 1000).toLocaleDateString(),
          price,
          volume: ethAmount,
          timestamp,
        })
      }
    }
    
    // If no events, return empty array
    if (pricePoints.length === 0) {
      return []
    }
    
    return pricePoints
  } catch (error) {
    console.error("Error fetching price history:", error)
    return []
  }
}

// Generate bonding curve data points for visualization
export async function getBondingCurveData(ammAddress: string, maxSupply: number = 10000000): Promise<BondingCurvePoint[]> {
  try {
    // Validate address first
    if (!ammAddress || !ethers.isAddress(ammAddress)) {
      return getDefaultBondingCurve(maxSupply)
    }
    
    const provider = getProvider()
    
    // Check if it's a contract
    const code = await provider.getCode(ammAddress)
    if (code === "0x") {
      return getDefaultBondingCurve(maxSupply)
    }
    
    const amm = new ethers.Contract(ammAddress, BONDING_CURVE_AMM_ABI, provider)
    
    let basePrice, k
    try {
      [basePrice, k] = await Promise.all([
        amm.basePrice(),
        amm.k(),
      ])
    } catch {
      return getDefaultBondingCurve(maxSupply)
    }
    
    const basePriceNum = Number(ethers.formatEther(basePrice))
    const kNum = Number(ethers.formatEther(k))
    
    // Generate data points along the curve
    const points: BondingCurvePoint[] = []
    const steps = 11
    
    for (let i = 0; i <= steps; i++) {
      const supply = (maxSupply / steps) * i
      // Price formula: basePrice + k * supply
      const price = basePriceNum + kNum * supply
      points.push({ supply, price })
    }
    
    return points
  } catch (error) {
    console.error("Error generating bonding curve data:", error)
    return getDefaultBondingCurve(maxSupply)
  }
}

// Helper function to generate default bonding curve
function getDefaultBondingCurve(maxSupply: number): BondingCurvePoint[] {
  const points: BondingCurvePoint[] = []
  for (let i = 0; i <= 10; i++) {
    const supply = (maxSupply / 10) * i
    const price = 0.0001 + 0.00000001 * supply
    points.push({ supply, price })
  }
  return points
}

// Get token by address (for detail page)
export async function getTokenByAddress(tokenAddress: string): Promise<TokenData | null> {
  return getTokenDetails(tokenAddress)
}
