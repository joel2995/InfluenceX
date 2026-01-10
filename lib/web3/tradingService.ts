import { ethers } from "ethers"
import { getAMMForToken } from "./ammService"

// BondingCurveAMM ABI for buy/sell functions
const BONDING_CURVE_AMM_ABI = [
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
    inputs: [{ internalType: "uint256", name: "ethIn", type: "uint256" }],
    name: "estimateBuy",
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
]

// ERC20 ABI for approve function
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
      { internalType: "address", name: "owner", type: "address" },
      { internalType: "address", name: "spender", type: "address" },
    ],
    name: "allowance",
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
    name: "decimals",
    outputs: [{ internalType: "uint8", name: "", type: "uint8" }],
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
]

// Default AMM address - set in environment or passed to functions
const DEFAULT_AMM_ADDRESS = process.env.NEXT_PUBLIC_AMM_ADDRESS || ""

export interface TradeResult {
  success: boolean
  transactionHash?: string
  tokensTraded?: string
  ethAmount?: string
  error?: string
}

export interface TradeEstimate {
  tokensOut?: string
  ethOut?: string
  pricePerToken: string
  priceImpact: string
  fee: string
}

// Get provider with signer for transactions
async function getSignerProvider() {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("Please install MetaMask or another Web3 wallet")
  }

  await window.ethereum.request({ method: "eth_requestAccounts" })
  const provider = new ethers.BrowserProvider(window.ethereum)
  const signer = await provider.getSigner()
  
  return { provider, signer }
}

// Estimate tokens received for ETH input
export async function estimateBuyTokens(
  ethAmount: string,
  ammAddress: string = DEFAULT_AMM_ADDRESS
): Promise<TradeEstimate> {
  try {
    if (!ammAddress) {
      throw new Error("AMM address not configured")
    }

    const { provider } = await getSignerProvider()
    const amm = new ethers.Contract(ammAddress, BONDING_CURVE_AMM_ABI, provider)
    
    const ethInWei = ethers.parseEther(ethAmount)
    
    // Get token address and decimals
    const tokenAddress = await amm.token()
    const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, provider)
    const decimals = await tokenContract.decimals()
    const totalSupply = await tokenContract.totalSupply()
    
    // Estimate tokens out
    const tokensOut = await amm.estimateBuy(ethInWei)
    
    // Get current price
    const currentPrice = await amm.priceAt(totalSupply)
    
    // Calculate price impact (simplified)
    const priceImpact = Number(tokensOut) > 0 
      ? ((Number(ethers.formatEther(ethInWei)) / Number(ethers.formatUnits(tokensOut, decimals))) / 
         Number(ethers.formatEther(currentPrice)) - 1) * 100
      : 0

    // Fee calculation (2.5% total)
    const fee = Number(ethAmount) * 0.025

    return {
      tokensOut: ethers.formatUnits(tokensOut, decimals),
      pricePerToken: ethers.formatEther(currentPrice),
      priceImpact: priceImpact.toFixed(2),
      fee: fee.toFixed(6),
    }
  } catch (error) {
    console.error("Error estimating buy:", error)
    return {
      tokensOut: "0",
      pricePerToken: "0",
      priceImpact: "0",
      fee: "0",
    }
  }
}

// Estimate ETH received for selling tokens
export async function estimateSellTokens(
  tokenAmount: string,
  ammAddress: string = DEFAULT_AMM_ADDRESS
): Promise<TradeEstimate> {
  try {
    if (!ammAddress) {
      throw new Error("AMM address not configured")
    }

    const { provider } = await getSignerProvider()
    const amm = new ethers.Contract(ammAddress, BONDING_CURVE_AMM_ABI, provider)
    
    // Get token info
    const tokenAddress = await amm.token()
    const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, provider)
    const decimals = await tokenContract.decimals()
    const totalSupply = await tokenContract.totalSupply()
    
    const tokensInWei = ethers.parseUnits(tokenAmount, decimals)
    
    // Calculate ETH out (simplified - sum of prices)
    const basePrice = await amm.basePrice()
    const k = await amm.k()
    
    // ETH out = sum of prices from (supply - tokensIn) to supply
    // Simplified: average price * tokensIn
    const currentPrice = await amm.priceAt(totalSupply)
    const priceAfter = await amm.priceAt(totalSupply - tokensInWei)
    const avgPrice = (Number(ethers.formatEther(currentPrice)) + Number(ethers.formatEther(priceAfter))) / 2
    const ethOut = avgPrice * Number(tokenAmount)
    
    // Fee (2.5%)
    const fee = ethOut * 0.025

    return {
      ethOut: (ethOut - fee).toFixed(6),
      pricePerToken: ethers.formatEther(currentPrice),
      priceImpact: "0",
      fee: fee.toFixed(6),
    }
  } catch (error) {
    console.error("Error estimating sell:", error)
    return {
      ethOut: "0",
      pricePerToken: "0",
      priceImpact: "0",
      fee: "0",
    }
  }
}

// Buy tokens with ETH
export async function buyTokens(
  ethAmount: string,
  ammAddress: string = DEFAULT_AMM_ADDRESS,
  slippage: number = 0.5
): Promise<TradeResult> {
  try {
    if (!ammAddress) {
      throw new Error("AMM address not configured. Please set NEXT_PUBLIC_AMM_ADDRESS")
    }

    const { signer, provider } = await getSignerProvider()
    const amm = new ethers.Contract(ammAddress, BONDING_CURVE_AMM_ABI, signer)
    
    const ethInWei = ethers.parseEther(ethAmount)
    
    // Estimate tokens to get minimum expected (with slippage)
    const estimatedTokens = await amm.estimateBuy(ethInWei)
    const minTokens = estimatedTokens * BigInt(Math.floor((100 - slippage) * 100)) / BigInt(10000)
    
    console.log("Buying tokens...")
    console.log("ETH Amount:", ethAmount)
    console.log("Estimated Tokens:", ethers.formatUnits(estimatedTokens, 18))
    
    // Execute buy transaction
    const tx = await amm.buy({ value: ethInWei })
    
    console.log("Transaction sent:", tx.hash)
    
    // Wait for confirmation
    const receipt = await tx.wait()
    
    console.log("Transaction confirmed:", receipt.hash)
    
    // Get tokens received from event
    let tokensReceived = "0"
    for (const log of receipt.logs) {
      try {
        const parsed = amm.interface.parseLog({
          topics: log.topics as string[],
          data: log.data,
        })
        if (parsed?.name === "Bought") {
          tokensReceived = ethers.formatUnits(parsed.args.tokensOut, 18)
          break
        }
      } catch {
        // Not our event
      }
    }
    
    return {
      success: true,
      transactionHash: receipt.hash,
      tokensTraded: tokensReceived,
      ethAmount: ethAmount,
    }
  } catch (error: any) {
    console.error("Buy error:", error)
    
    let errorMessage = "Transaction failed"
    if (error.code === "ACTION_REJECTED") {
      errorMessage = "Transaction was rejected by user"
    } else if (error.message?.includes("insufficient funds")) {
      errorMessage = "Insufficient ETH balance"
    } else if (error.message?.includes("not enough tokens")) {
      errorMessage = "AMM has insufficient token liquidity"
    } else if (error.reason) {
      errorMessage = error.reason
    }
    
    return {
      success: false,
      error: errorMessage,
    }
  }
}

// Sell tokens for ETH
export async function sellTokens(
  tokenAmount: string,
  tokenAddress: string,
  ammAddress: string = DEFAULT_AMM_ADDRESS,
  slippage: number = 0.5
): Promise<TradeResult> {
  try {
    if (!ammAddress) {
      throw new Error("AMM address not configured. Please set NEXT_PUBLIC_AMM_ADDRESS")
    }

    const { signer, provider } = await getSignerProvider()
    const amm = new ethers.Contract(ammAddress, BONDING_CURVE_AMM_ABI, signer)
    const token = new ethers.Contract(tokenAddress, ERC20_ABI, signer)
    
    // Get token decimals
    const decimals = await token.decimals()
    const tokensInWei = ethers.parseUnits(tokenAmount, decimals)
    
    // Check user's token balance
    const userAddress = await signer.getAddress()
    const balance = await token.balanceOf(userAddress)
    
    if (balance < tokensInWei) {
      throw new Error("Insufficient token balance")
    }
    
    // Check and set allowance
    const currentAllowance = await token.allowance(userAddress, ammAddress)
    
    if (currentAllowance < tokensInWei) {
      console.log("Approving tokens for AMM...")
      const approveTx = await token.approve(ammAddress, tokensInWei)
      await approveTx.wait()
      console.log("Approval confirmed")
    }
    
    console.log("Selling tokens...")
    console.log("Token Amount:", tokenAmount)
    
    // Execute sell transaction
    const tx = await amm.sell(tokensInWei)
    
    console.log("Transaction sent:", tx.hash)
    
    // Wait for confirmation
    const receipt = await tx.wait()
    
    console.log("Transaction confirmed:", receipt.hash)
    
    // Get ETH received from event
    let ethReceived = "0"
    for (const log of receipt.logs) {
      try {
        const parsed = amm.interface.parseLog({
          topics: log.topics as string[],
          data: log.data,
        })
        if (parsed?.name === "Sold") {
          ethReceived = ethers.formatEther(parsed.args.ethOut)
          break
        }
      } catch {
        // Not our event
      }
    }
    
    return {
      success: true,
      transactionHash: receipt.hash,
      tokensTraded: tokenAmount,
      ethAmount: ethReceived,
    }
  } catch (error: any) {
    console.error("Sell error:", error)
    
    let errorMessage = "Transaction failed"
    if (error.code === "ACTION_REJECTED") {
      errorMessage = "Transaction was rejected by user"
    } else if (error.message?.includes("insufficient")) {
      errorMessage = "Insufficient balance"
    } else if (error.message?.includes("transferFrom failed")) {
      errorMessage = "Token transfer failed - check approval"
    } else if (error.reason) {
      errorMessage = error.reason
    }
    
    return {
      success: false,
      error: errorMessage,
    }
  }
}

// Get AMM address for a token (helper function)
export function getAMMAddressForToken(tokenAddress: string): string | null {
  return getAMMForToken(tokenAddress)
}

// Buy tokens by token address (looks up AMM automatically)
export async function buyTokensByAddress(
  tokenAddress: string,
  ethAmount: string,
  slippage: number = 0.5
): Promise<TradeResult> {
  const ammAddress = getAMMForToken(tokenAddress)
  if (!ammAddress) {
    return {
      success: false,
      error: "No AMM found for this token. Trading is not enabled.",
    }
  }
  return buyTokens(ethAmount, ammAddress, slippage)
}

// Sell tokens by token address (looks up AMM automatically)
export async function sellTokensByAddress(
  tokenAddress: string,
  tokenAmount: string,
  slippage: number = 0.5
): Promise<TradeResult> {
  const ammAddress = getAMMForToken(tokenAddress)
  if (!ammAddress) {
    return {
      success: false,
      error: "No AMM found for this token. Trading is not enabled.",
    }
  }
  return sellTokens(tokenAmount, tokenAddress, ammAddress, slippage)
}

// Get user's token balance
export async function getTokenBalance(
  tokenAddress: string,
  userAddress?: string
): Promise<string> {
  try {
    const { provider, signer } = await getSignerProvider()
    const token = new ethers.Contract(tokenAddress, ERC20_ABI, provider)
    
    const address = userAddress || await signer.getAddress()
    const decimals = await token.decimals()
    const balance = await token.balanceOf(address)
    
    return ethers.formatUnits(balance, decimals)
  } catch (error) {
    console.error("Error getting balance:", error)
    return "0"
  }
}

// Get user's ETH balance
export async function getEthBalance(userAddress?: string): Promise<string> {
  try {
    const { provider, signer } = await getSignerProvider()
    const address = userAddress || await signer.getAddress()
    const balance = await provider.getBalance(address)
    
    return ethers.formatEther(balance)
  } catch (error) {
    console.error("Error getting ETH balance:", error)
    return "0"
  }
}

// Get current token price from AMM
export async function getCurrentPrice(
  ammAddress: string = DEFAULT_AMM_ADDRESS
): Promise<string> {
  try {
    if (!ammAddress) return "0"
    
    const { provider } = await getSignerProvider()
    const amm = new ethers.Contract(ammAddress, BONDING_CURVE_AMM_ABI, provider)
    
    const tokenAddress = await amm.token()
    const token = new ethers.Contract(tokenAddress, ERC20_ABI, provider)
    const totalSupply = await token.totalSupply()
    
    const price = await amm.priceAt(totalSupply)
    return ethers.formatEther(price)
  } catch (error) {
    console.error("Error getting price:", error)
    return "0"
  }
}

// Get current token price by token address
export async function getTokenPrice(tokenAddress: string): Promise<string> {
  const ammAddress = getAMMForToken(tokenAddress)
  if (!ammAddress) return "0"
  return getCurrentPrice(ammAddress)
}
