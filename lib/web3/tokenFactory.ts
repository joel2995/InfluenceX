import { ethers } from "ethers"

// TokenFactory contract ABI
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
    inputs: [
      { internalType: "string", name: "name_", type: "string" },
      { internalType: "string", name: "symbol_", type: "string" },
      { internalType: "uint256", name: "initialSupply", type: "uint256" },
      { internalType: "string", name: "metadataURI", type: "string" },
    ],
    name: "createToken",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "nonpayable",
    type: "function",
  },
]

// Contract address - update this after deployment
const TOKEN_FACTORY_ADDRESS = process.env.NEXT_PUBLIC_TOKEN_FACTORY_ADDRESS || "0x0000000000000000000000000000000000000000"

interface CreateTokenParams {
  name: string
  symbol: string
  supply: string
  metadata: string
}

interface CreateTokenResult {
  tokenAddress: string
  transactionHash: string
}

export async function createInfluenceToken(params: CreateTokenParams): Promise<CreateTokenResult> {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("Please install MetaMask or another Web3 wallet")
  }

  // Request account access
  await window.ethereum.request({ method: "eth_requestAccounts" })

  // Create provider and signer
  const provider = new ethers.BrowserProvider(window.ethereum)
  const signer = await provider.getSigner()

  // Create contract instance
  const tokenFactory = new ethers.Contract(TOKEN_FACTORY_ADDRESS, TOKEN_FACTORY_ABI, signer)

  // Convert supply to wei (assuming 18 decimals)
  const supplyInWei = ethers.parseUnits(params.supply, 18)

  // Call createToken function
  const tx = await tokenFactory.createToken(
    params.name,
    params.symbol,
    supplyInWei,
    params.metadata
  )

  // Wait for transaction confirmation
  const receipt = await tx.wait()

  // Parse the TokenCreated event to get the new token address
  const tokenCreatedEvent = receipt.logs.find((log: ethers.Log) => {
    try {
      const parsed = tokenFactory.interface.parseLog({
        topics: log.topics as string[],
        data: log.data,
      })
      return parsed?.name === "TokenCreated"
    } catch {
      return false
    }
  })

  if (!tokenCreatedEvent) {
    throw new Error("Token creation event not found in transaction receipt")
  }

  const parsedEvent = tokenFactory.interface.parseLog({
    topics: tokenCreatedEvent.topics as string[],
    data: tokenCreatedEvent.data,
  })

  const tokenAddress = parsedEvent?.args?.tokenAddress || parsedEvent?.args?.[1]

  return {
    tokenAddress,
    transactionHash: receipt.hash,
  }
}
