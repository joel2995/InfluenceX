import { ethers } from "ethers"

// InfluenceToken ABI for management functions
const INFLUENCE_TOKEN_ABI = [
  {
    inputs: [
      { internalType: "address", name: "from", type: "address" },
      { internalType: "uint256", name: "amount", type: "uint256" },
    ],
    name: "burn",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "owner",
    outputs: [{ internalType: "address", name: "", type: "address" }],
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
    inputs: [{ internalType: "address", name: "account", type: "address" }],
    name: "balanceOf",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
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
    inputs: [{ internalType: "string", name: "uri", type: "string" }],
    name: "setMetadataURI",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "newOwner", type: "address" }],
    name: "transferOwnership",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "renounceOwnership",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
]

// Storage key for deleted tokens
const DELETED_TOKENS_KEY = "influencex_deleted_tokens"

export interface DeleteTokenResult {
  success: boolean
  transactionHash?: string
  error?: string
}

export interface TokenOwnershipInfo {
  isOwner: boolean
  ownerAddress: string
  userAddress: string
  tokenBalance: string
  totalSupply: string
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

// Check if current user is the token owner
export async function checkTokenOwnership(tokenAddress: string): Promise<TokenOwnershipInfo> {
  try {
    const { provider, signer } = await getSignerProvider()
    const userAddress = await signer.getAddress()
    
    const token = new ethers.Contract(tokenAddress, INFLUENCE_TOKEN_ABI, provider)
    
    const [ownerAddress, balance, totalSupply] = await Promise.all([
      token.owner(),
      token.balanceOf(userAddress),
      token.totalSupply(),
    ])
    
    return {
      isOwner: ownerAddress.toLowerCase() === userAddress.toLowerCase(),
      ownerAddress,
      userAddress,
      tokenBalance: ethers.formatUnits(balance, 18),
      totalSupply: ethers.formatUnits(totalSupply, 18),
    }
  } catch (error) {
    console.error("Error checking ownership:", error)
    return {
      isOwner: false,
      ownerAddress: "",
      userAddress: "",
      tokenBalance: "0",
      totalSupply: "0",
    }
  }
}

// Get list of deleted tokens from localStorage
export function getDeletedTokens(): string[] {
  if (typeof window === "undefined") return []
  
  try {
    const stored = localStorage.getItem(DELETED_TOKENS_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

// Mark token as deleted in localStorage
export function markTokenAsDeleted(tokenAddress: string): void {
  if (typeof window === "undefined") return
  
  const deleted = getDeletedTokens()
  if (!deleted.includes(tokenAddress.toLowerCase())) {
    deleted.push(tokenAddress.toLowerCase())
    localStorage.setItem(DELETED_TOKENS_KEY, JSON.stringify(deleted))
  }
  
  // Also remove AMM mapping
  removeAMMMapping(tokenAddress)
}

// Remove AMM mapping for a token
function removeAMMMapping(tokenAddress: string): void {
  if (typeof window === "undefined") return
  
  try {
    const stored = localStorage.getItem("influencex_token_amm_mapping")
    if (stored) {
      const mapping = JSON.parse(stored)
      delete mapping[tokenAddress.toLowerCase()]
      localStorage.setItem("influencex_token_amm_mapping", JSON.stringify(mapping))
    }
  } catch {
    // Ignore errors
  }
}

// Check if a token is marked as deleted
export function isTokenDeleted(tokenAddress: string): boolean {
  const deleted = getDeletedTokens()
  return deleted.includes(tokenAddress.toLowerCase())
}

// Burn all tokens (delete token by burning entire supply)
export async function burnAllTokens(tokenAddress: string): Promise<DeleteTokenResult> {
  try {
    const { signer } = await getSignerProvider()
    const userAddress = await signer.getAddress()
    
    console.log("User address:", userAddress)
    console.log("Token address:", tokenAddress)
    
    const token = new ethers.Contract(tokenAddress, INFLUENCE_TOKEN_ABI, signer)
    
    // Check ownership
    const owner = await token.owner()
    console.log("Token owner:", owner)
    
    if (owner.toLowerCase() !== userAddress.toLowerCase()) {
      return {
        success: false,
        error: `Only the token owner can delete this token. Owner: ${owner.slice(0, 6)}...${owner.slice(-4)}, You: ${userAddress.slice(0, 6)}...${userAddress.slice(-4)}`,
      }
    }
    
    // Get user's token balance
    const balance = await token.balanceOf(userAddress)
    console.log("User balance:", ethers.formatUnits(balance, 18))
    
    if (balance === BigInt(0)) {
      // No tokens to burn, just mark as deleted
      markTokenAsDeleted(tokenAddress)
      return {
        success: true,
        error: "Token marked as deleted (no tokens to burn)",
      }
    }
    
    console.log("Burning tokens:", ethers.formatUnits(balance, 18))
    
    // Burn all tokens owned by the user
    const tx = await token.burn(userAddress, balance)
    console.log("Burn transaction sent:", tx.hash)
    
    const receipt = await tx.wait()
    console.log("Burn confirmed:", receipt.hash)
    
    // Mark token as deleted
    markTokenAsDeleted(tokenAddress)
    
    return {
      success: true,
      transactionHash: receipt.hash,
    }
  } catch (error: any) {
    console.error("Burn error details:", error)
    
    let errorMessage = "Failed to delete token"
    if (error.code === "ACTION_REJECTED") {
      errorMessage = "Transaction was rejected by user"
    } else if (error.code === "CALL_EXCEPTION") {
      // Parse the revert reason
      if (error.reason) {
        errorMessage = error.reason
      } else if (error.message?.includes("Ownable")) {
        errorMessage = "Only the token owner can burn tokens"
      } else if (error.message?.includes("insufficient")) {
        errorMessage = "Insufficient token balance to burn"
      } else {
        errorMessage = "Transaction failed - you may not have permission to burn these tokens"
      }
    } else if (error.message?.includes("Ownable")) {
      errorMessage = "Only the token owner can delete this token"
    } else if (error.reason) {
      errorMessage = error.reason
    } else if (error.message) {
      errorMessage = error.message.slice(0, 100)
    }
    
    return {
      success: false,
      error: errorMessage,
    }
  }
}

// Soft delete - just mark as deleted without burning (hides from UI only)
// This doesn't require ownership since it only affects local view
export async function softDeleteToken(tokenAddress: string): Promise<DeleteTokenResult> {
  try {
    // Mark token as deleted in localStorage (local hide only)
    markTokenAsDeleted(tokenAddress)
    
    return {
      success: true,
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to hide token",
    }
  }
}

// Renounce ownership (makes token immutable)
export async function renounceTokenOwnership(tokenAddress: string): Promise<DeleteTokenResult> {
  try {
    const { signer } = await getSignerProvider()
    const userAddress = await signer.getAddress()
    
    const token = new ethers.Contract(tokenAddress, INFLUENCE_TOKEN_ABI, signer)
    
    // Check ownership
    const owner = await token.owner()
    if (owner.toLowerCase() !== userAddress.toLowerCase()) {
      return {
        success: false,
        error: "Only the token owner can renounce ownership",
      }
    }
    
    console.log("Renouncing ownership...")
    const tx = await token.renounceOwnership()
    const receipt = await tx.wait()
    
    return {
      success: true,
      transactionHash: receipt.hash,
    }
  } catch (error: any) {
    console.error("Renounce error:", error)
    
    let errorMessage = "Failed to renounce ownership"
    if (error.code === "ACTION_REJECTED") {
      errorMessage = "Transaction was rejected by user"
    } else if (error.reason) {
      errorMessage = error.reason
    }
    
    return {
      success: false,
      error: errorMessage,
    }
  }
}

// Transfer ownership to another address
export async function transferTokenOwnership(
  tokenAddress: string,
  newOwner: string
): Promise<DeleteTokenResult> {
  try {
    const { signer } = await getSignerProvider()
    const userAddress = await signer.getAddress()
    
    const token = new ethers.Contract(tokenAddress, INFLUENCE_TOKEN_ABI, signer)
    
    // Check ownership
    const owner = await token.owner()
    if (owner.toLowerCase() !== userAddress.toLowerCase()) {
      return {
        success: false,
        error: "Only the token owner can transfer ownership",
      }
    }
    
    // Validate new owner address
    if (!ethers.isAddress(newOwner)) {
      return {
        success: false,
        error: "Invalid address format",
      }
    }
    
    console.log("Transferring ownership to:", newOwner)
    const tx = await token.transferOwnership(newOwner)
    const receipt = await tx.wait()
    
    return {
      success: true,
      transactionHash: receipt.hash,
    }
  } catch (error: any) {
    console.error("Transfer ownership error:", error)
    
    let errorMessage = "Failed to transfer ownership"
    if (error.code === "ACTION_REJECTED") {
      errorMessage = "Transaction was rejected by user"
    } else if (error.reason) {
      errorMessage = error.reason
    }
    
    return {
      success: false,
      error: errorMessage,
    }
  }
}
