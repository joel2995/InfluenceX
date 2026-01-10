import { ethers } from "ethers"

// BondingCurveAMM bytecode - This is the compiled contract bytecode
// You'll need to replace this with the actual bytecode from your compiled contract
// Get it from: COMPLIES/artifacts/contracts/BondingCurveAMM.sol/BondingCurveAMM.json -> "bytecode" field
const BONDING_CURVE_AMM_BYTECODE = process.env.NEXT_PUBLIC_AMM_BYTECODE || ""

// BondingCurveAMM ABI for deployment and interaction
const BONDING_CURVE_AMM_ABI = [
  // Constructor
  {
    inputs: [
      { internalType: "address", name: "tokenAddress", type: "address" },
      { internalType: "uint256", name: "basePrice_", type: "uint256" },
      { internalType: "uint256", name: "k_", type: "uint256" },
      { internalType: "address", name: "owner_", type: "address" },
    ],
    stateMutability: "nonpayable",
    type: "constructor",
  },
  // Functions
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
    inputs: [{ internalType: "uint256", name: "supply", type: "uint256" }],
    name: "priceAt",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "ethIn", type: "uint256" }],
    name: "estimateBuy",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "buy",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "tokensIn", type: "uint256" }],
    name: "sell",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "amount", type: "uint256" }],
    name: "depositTokens",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  // Events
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

// ERC20 ABI for token operations
const ERC20_ABI = [
  {
    inputs: [
      { internalType: "address", name: "spender", type: "address" },
      { internalType: "uint256", name: "amount", type: "uint256" },
    ],
    name: "approve",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "to", type: "address" },
      { internalType: "uint256", name: "amount", type: "uint256" },
    ],
    name: "transfer",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "nonpayable",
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
]

// Storage key for token-to-AMM mapping
const AMM_MAPPING_KEY = "influencex_token_amm_mapping"

export interface AMMDeploymentResult {
  success: boolean
  ammAddress?: string
  transactionHash?: string
  error?: string
}

export interface TokenAMMMapping {
  [tokenAddress: string]: {
    ammAddress: string
    deployedAt: number
    deployedBy: string
  }
}

// Get stored token-to-AMM mappings from localStorage
export function getStoredAMMMapping(): TokenAMMMapping {
  if (typeof window === "undefined") return {}
  
  try {
    const stored = localStorage.getItem(AMM_MAPPING_KEY)
    return stored ? JSON.parse(stored) : {}
  } catch {
    return {}
  }
}

// Save token-to-AMM mapping to localStorage
export function saveAMMMapping(tokenAddress: string, ammAddress: string, deployedBy: string): void {
  if (typeof window === "undefined") return
  
  const mapping = getStoredAMMMapping()
  mapping[tokenAddress.toLowerCase()] = {
    ammAddress,
    deployedAt: Date.now(),
    deployedBy,
  }
  
  localStorage.setItem(AMM_MAPPING_KEY, JSON.stringify(mapping))
}

// Get AMM address for a specific token
export function getAMMForToken(tokenAddress: string): string | null {
  const mapping = getStoredAMMMapping()
  const entry = mapping[tokenAddress.toLowerCase()]
  return entry?.ammAddress || null
}

// Check if a token has an AMM deployed
export function hasAMM(tokenAddress: string): boolean {
  return !!getAMMForToken(tokenAddress)
}

// Get signer and provider
async function getSignerProvider() {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("Please install MetaMask or another Web3 wallet")
  }

  await window.ethereum.request({ method: "eth_requestAccounts" })
  const provider = new ethers.BrowserProvider(window.ethereum)
  const signer = await provider.getSigner()
  
  return { provider, signer }
}

// Deploy a new BondingCurveAMM for a token
export async function deployAMM(
  tokenAddress: string,
  basePrice: string = "0.00001", // Base price in ETH per token (default: 0.00001 ETH)
  k: string = "0.0000000004", // Price slope (calculated for max ~0.001 ETH)
  liquidityPercent: number = 50 // Percentage of tokens to deposit in AMM
): Promise<AMMDeploymentResult> {
  try {
    const { signer, provider } = await getSignerProvider()
    const userAddress = await signer.getAddress()
    
    // Check if AMM already exists for this token
    const existingAMM = getAMMForToken(tokenAddress)
    if (existingAMM) {
      return {
        success: true,
        ammAddress: existingAMM,
        error: "AMM already exists for this token"
      }
    }

    // Check if we have bytecode
    if (!BONDING_CURVE_AMM_BYTECODE) {
      throw new Error("AMM bytecode not configured. Please set NEXT_PUBLIC_AMM_BYTECODE")
    }
    
    // Convert prices to wei
    const basePriceWei = ethers.parseEther(basePrice)
    const kWei = ethers.parseEther(k)
    
    console.log("Deploying AMM for token:", tokenAddress)
    console.log("Base Price:", basePrice, "ETH")
    console.log("K (slope):", k)
    
    // Create contract factory
    const factory = new ethers.ContractFactory(
      BONDING_CURVE_AMM_ABI,
      BONDING_CURVE_AMM_BYTECODE,
      signer
    )
    
    // Deploy the AMM contract
    console.log("Deploying AMM contract...")
    const ammContract = await factory.deploy(
      tokenAddress,
      basePriceWei,
      kWei,
      userAddress
    )
    
    console.log("Waiting for deployment confirmation...")
    await ammContract.waitForDeployment()
    
    const ammAddress = await ammContract.getAddress()
    console.log("AMM deployed at:", ammAddress)
    
    // Save mapping
    saveAMMMapping(tokenAddress, ammAddress, userAddress)
    
    // Deposit initial liquidity (tokens) to AMM
    if (liquidityPercent > 0) {
      console.log(`Depositing ${liquidityPercent}% of tokens to AMM...`)
      
      const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, signer)
      const balance = await tokenContract.balanceOf(userAddress)
      const depositAmount = (balance * BigInt(liquidityPercent)) / BigInt(100)
      
      if (depositAmount > 0) {
        // Approve AMM to spend tokens
        console.log("Approving tokens for AMM...")
        const approveTx = await tokenContract.approve(ammAddress, depositAmount)
        await approveTx.wait()
        
        // Transfer tokens to AMM
        console.log("Transferring tokens to AMM...")
        const transferTx = await tokenContract.transfer(ammAddress, depositAmount)
        await transferTx.wait()
        
        console.log("Liquidity deposited successfully")
      }
    }
    
    return {
      success: true,
      ammAddress,
      transactionHash: ammContract.deploymentTransaction()?.hash,
    }
  } catch (error: any) {
    console.error("AMM deployment error:", error)
    
    let errorMessage = "Failed to deploy AMM"
    if (error.code === "ACTION_REJECTED") {
      errorMessage = "Transaction was rejected by user"
    } else if (error.message?.includes("insufficient funds")) {
      errorMessage = "Insufficient ETH for deployment gas"
    } else if (error.reason) {
      errorMessage = error.reason
    } else if (error.message) {
      errorMessage = error.message
    }
    
    return {
      success: false,
      error: errorMessage,
    }
  }
}

// Alternative: Use a pre-deployed AMM Factory contract
// This is more gas-efficient if you have an AMM Factory deployed
const AMM_FACTORY_ADDRESS = process.env.NEXT_PUBLIC_AMM_FACTORY_ADDRESS || ""

const AMM_FACTORY_ABI = [
  {
    inputs: [
      { internalType: "address", name: "tokenAddress", type: "address" },
      { internalType: "uint256", name: "basePrice_", type: "uint256" },
      { internalType: "uint256", name: "k_", type: "uint256" },
    ],
    name: "createAMM",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "address", name: "token", type: "address" },
      { indexed: true, internalType: "address", name: "amm", type: "address" },
      { indexed: true, internalType: "address", name: "creator", type: "address" },
    ],
    name: "AMMCreated",
    type: "event",
  },
  {
    inputs: [{ internalType: "address", name: "token", type: "address" }],
    name: "getAMM",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
]

// Deploy AMM using factory (if available)
export async function deployAMMViaFactory(
  tokenAddress: string,
  basePrice: string = "0.00001", // Default: 0.00001 ETH per token
  k: string = "0.0000000004", // Slope for gradual price increase to max ~0.001 ETH
  liquidityPercent: number = 50
): Promise<AMMDeploymentResult> {
  try {
    if (!AMM_FACTORY_ADDRESS) {
      // Fall back to direct deployment
      return deployAMM(tokenAddress, basePrice, k, liquidityPercent)
    }

    const { signer } = await getSignerProvider()
    const userAddress = await signer.getAddress()
    
    const factory = new ethers.Contract(AMM_FACTORY_ADDRESS, AMM_FACTORY_ABI, signer)
    
    // Convert prices to wei
    const basePriceWei = ethers.parseEther(basePrice)
    const kWei = ethers.parseEther(k)
    
    console.log("Creating AMM via factory...")
    const tx = await factory.createAMM(tokenAddress, basePriceWei, kWei)
    const receipt = await tx.wait()
    
    // Get AMM address from event
    let ammAddress = ""
    for (const log of receipt.logs) {
      try {
        const parsed = factory.interface.parseLog({
          topics: log.topics as string[],
          data: log.data,
        })
        if (parsed?.name === "AMMCreated") {
          ammAddress = parsed.args.amm
          break
        }
      } catch {
        // Not our event
      }
    }
    
    if (!ammAddress) {
      // Try to get from factory
      ammAddress = await factory.getAMM(tokenAddress)
    }
    
    if (ammAddress && ammAddress !== ethers.ZeroAddress) {
      // Save mapping
      saveAMMMapping(tokenAddress, ammAddress, userAddress)
      
      // Deposit liquidity
      if (liquidityPercent > 0) {
        const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, signer)
        const balance = await tokenContract.balanceOf(userAddress)
        const depositAmount = (balance * BigInt(liquidityPercent)) / BigInt(100)
        
        if (depositAmount > 0) {
          const approveTx = await tokenContract.approve(ammAddress, depositAmount)
          await approveTx.wait()
          
          const transferTx = await tokenContract.transfer(ammAddress, depositAmount)
          await transferTx.wait()
        }
      }
      
      return {
        success: true,
        ammAddress,
        transactionHash: receipt.hash,
      }
    }
    
    throw new Error("Failed to get AMM address from factory")
  } catch (error: any) {
    console.error("AMM factory deployment error:", error)
    
    // Fall back to direct deployment if factory fails
    if (BONDING_CURVE_AMM_BYTECODE) {
      console.log("Falling back to direct deployment...")
      return deployAMM(tokenAddress, basePrice, k, liquidityPercent)
    }
    
    return {
      success: false,
      error: error.message || "Failed to deploy AMM",
    }
  }
}

// Verify if an address is a valid AMM
export async function verifyAMM(ammAddress: string): Promise<boolean> {
  try {
    if (typeof window === "undefined" || !window.ethereum) return false
    
    const provider = new ethers.BrowserProvider(window.ethereum)
    const amm = new ethers.Contract(ammAddress, BONDING_CURVE_AMM_ABI, provider)
    
    // Try to call some AMM functions
    await amm.basePrice()
    await amm.token()
    
    return true
  } catch {
    return false
  }
}

// Get all deployed AMMs
export function getAllDeployedAMMs(): Array<{ tokenAddress: string; ammAddress: string; deployedAt: number }> {
  const mapping = getStoredAMMMapping()
  return Object.entries(mapping).map(([tokenAddress, data]) => ({
    tokenAddress,
    ammAddress: data.ammAddress,
    deployedAt: data.deployedAt,
  }))
}
