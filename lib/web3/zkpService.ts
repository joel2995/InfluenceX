import { ethers } from "ethers"

// ZKPIdentity Contract ABI
const ZKP_IDENTITY_ABI = [
  {
    inputs: [{ internalType: "address", name: "wallet", type: "address" }],
    name: "getZkpId",
    outputs: [{ internalType: "bytes32", name: "", type: "bytes32" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "", type: "address" }],
    name: "zkpIdOf",
    outputs: [{ internalType: "bytes32", name: "", type: "bytes32" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "bytes32", name: "", type: "bytes32" }],
    name: "walletOfZkp",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "wallet", type: "address" },
      { internalType: "bytes32", name: "zkpId", type: "bytes32" },
    ],
    name: "linkZKP",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "address", name: "wallet", type: "address" },
      { indexed: false, internalType: "bytes32", name: "zkpId", type: "bytes32" },
    ],
    name: "ZKPLinked",
    type: "event",
  },
]

// Contract address - should be set in env
const ZKP_IDENTITY_ADDRESS = process.env.NEXT_PUBLIC_ZKP_IDENTITY_ADDRESS || ""

// Local storage key for ZKP verification status
const ZKP_VERIFIED_KEY = "influencex_zkp_verified"
const ZKP_ID_KEY = "influencex_zkp_id"

export interface ZKPVerificationResult {
  success: boolean
  zkpId?: string
  error?: string
  transactionHash?: string
}

export interface ZKPStatus {
  isVerified: boolean
  zkpId: string | null
  walletAddress: string | null
  verifiedAt: number | null
}

// Get provider
function getProvider() {
  return new ethers.JsonRpcProvider("https://rpc.sepolia.org")
}

// Get signer
async function getSigner() {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("Please install MetaMask")
  }
  
  await window.ethereum.request({ method: "eth_requestAccounts" })
  const provider = new ethers.BrowserProvider(window.ethereum)
  return provider.getSigner()
}

// Check if wallet has ZKP verification on-chain
export async function checkOnChainZKPStatus(walletAddress: string): Promise<ZKPStatus> {
  try {
    if (!ZKP_IDENTITY_ADDRESS) {
      // If no contract deployed, check localStorage
      return checkLocalZKPStatus(walletAddress)
    }
    
    const provider = getProvider()
    const zkpContract = new ethers.Contract(ZKP_IDENTITY_ADDRESS, ZKP_IDENTITY_ABI, provider)
    
    const zkpId = await zkpContract.getZkpId(walletAddress)
    const isVerified = zkpId !== ethers.ZeroHash
    
    return {
      isVerified,
      zkpId: isVerified ? zkpId : null,
      walletAddress,
      verifiedAt: isVerified ? Date.now() : null,
    }
  } catch (error) {
    console.error("Error checking on-chain ZKP status:", error)
    // Fall back to local check
    return checkLocalZKPStatus(walletAddress)
  }
}

// Check local storage for ZKP verification
export function checkLocalZKPStatus(walletAddress: string): ZKPStatus {
  if (typeof window === "undefined") {
    return { isVerified: false, zkpId: null, walletAddress: null, verifiedAt: null }
  }
  
  try {
    const stored = localStorage.getItem(ZKP_VERIFIED_KEY)
    if (stored) {
      const data = JSON.parse(stored)
      if (data.walletAddress?.toLowerCase() === walletAddress.toLowerCase()) {
        return {
          isVerified: true,
          zkpId: data.zkpId,
          walletAddress: data.walletAddress,
          verifiedAt: data.verifiedAt,
        }
      }
    }
  } catch {
    // Ignore errors
  }
  
  return { isVerified: false, zkpId: null, walletAddress, verifiedAt: null }
}

// Generate a simulated ZKP proof (in production, use actual ZKP library like snarkjs)
export async function generateZKPProof(walletAddress: string): Promise<{ proof: string; publicInputs: string }> {
  // Validate and normalize the address
  if (!walletAddress || !ethers.isAddress(walletAddress)) {
    throw new Error("Invalid wallet address provided")
  }
  const normalizedAddress = ethers.getAddress(walletAddress)
  
  // Simulate proof generation delay
  await new Promise(resolve => setTimeout(resolve, 1500))
  
  // In production, this would use snarkjs or similar to generate actual ZKP proof
  // For now, we create a deterministic "proof" based on wallet + timestamp + random
  const timestamp = Date.now()
  const randomBytes = ethers.hexlify(ethers.randomBytes(16))
  
  // Create proof hash using keccak256 with ABI encoding
  const proofData = ethers.keccak256(
    ethers.AbiCoder.defaultAbiCoder().encode(
      ["address", "uint256", "bytes"],
      [normalizedAddress, timestamp, randomBytes]
    )
  )
  
  // Create public inputs (what verifier sees - no private data)
  const publicInputs = ethers.keccak256(
    ethers.AbiCoder.defaultAbiCoder().encode(
      ["address", "uint256"],
      [normalizedAddress, Math.floor(timestamp / 86400000)] // Day-level timestamp
    )
  )
  
  return { proof: proofData, publicInputs }
}

// Verify ZKP proof (simulated - in production would verify actual ZKP)
export async function verifyZKPProof(
  proof: string, 
  publicInputs: string, 
  walletAddress: string
): Promise<boolean> {
  // Simulate verification delay
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  // In production, this would call a verifier contract or verify locally with snarkjs
  // For now, we just check that the proof and inputs are valid hashes
  const isValidProof = proof.length === 66 && proof.startsWith("0x")
  const isValidInputs = publicInputs.length === 66 && publicInputs.startsWith("0x")
  
  return isValidProof && isValidInputs
}

// Generate ZKP ID for wallet
export function generateZKPId(walletAddress: string, proof: string): string {
  const normalizedAddress = ethers.getAddress(walletAddress)
  return ethers.keccak256(
    ethers.AbiCoder.defaultAbiCoder().encode(
      ["address", "bytes32", "uint256"],
      [normalizedAddress, proof, Date.now()]
    )
  )
}

// Complete ZKP verification process
export async function completeZKPVerification(walletAddress: string): Promise<ZKPVerificationResult> {
  try {
    console.log("Starting ZKP verification for:", walletAddress)
    
    // Step 1: Generate proof
    const { proof, publicInputs } = await generateZKPProof(walletAddress)
    console.log("Proof generated:", proof.slice(0, 20) + "...")
    
    // Step 2: Verify proof
    const isValid = await verifyZKPProof(proof, publicInputs, walletAddress)
    if (!isValid) {
      return { success: false, error: "Proof verification failed" }
    }
    console.log("Proof verified successfully")
    
    // Step 3: Generate ZKP ID
    const zkpId = generateZKPId(walletAddress, proof)
    console.log("ZKP ID generated:", zkpId.slice(0, 20) + "...")
    
    // Step 4: Try to link on-chain if contract is available
    let transactionHash: string | undefined
    if (ZKP_IDENTITY_ADDRESS) {
      try {
        const signer = await getSigner()
        const zkpContract = new ethers.Contract(ZKP_IDENTITY_ADDRESS, ZKP_IDENTITY_ABI, signer)
        
        // Note: This will only work if the signer is the contract owner
        // In production, this would be done by a backend service
        const tx = await zkpContract.linkZKP(walletAddress, zkpId)
        const receipt = await tx.wait()
        transactionHash = receipt.hash
        console.log("ZKP linked on-chain:", transactionHash)
      } catch (error: any) {
        console.log("Could not link on-chain (expected if not owner):", error.message)
        // Continue without on-chain linking
      }
    }
    
    // Step 5: Store verification locally
    const verificationData = {
      walletAddress,
      zkpId,
      proof,
      verifiedAt: Date.now(),
      transactionHash,
    }
    
    localStorage.setItem(ZKP_VERIFIED_KEY, JSON.stringify(verificationData))
    localStorage.setItem(ZKP_ID_KEY, zkpId)
    
    return {
      success: true,
      zkpId,
      transactionHash,
    }
  } catch (error: any) {
    console.error("ZKP verification error:", error)
    return {
      success: false,
      error: error.message || "Verification failed",
    }
  }
}

// Clear ZKP verification (for testing/logout)
export function clearZKPVerification(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(ZKP_VERIFIED_KEY)
    localStorage.removeItem(ZKP_ID_KEY)
  }
}

// Get stored ZKP ID
export function getStoredZKPId(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem(ZKP_ID_KEY)
}

// Check if current wallet is ZKP verified
export async function isWalletZKPVerified(): Promise<boolean> {
  if (typeof window === "undefined" || !window.ethereum) return false
  
  try {
    const accounts = await window.ethereum.request({ method: "eth_accounts" }) as string[]
    if (accounts.length === 0) return false
    
    const status = await checkOnChainZKPStatus(accounts[0])
    return status.isVerified
  } catch {
    return false
  }
}

// Format ZKP ID for display
export function formatZKPId(zkpId: string): string {
  if (!zkpId || zkpId.length < 20) return zkpId
  return `zkp_${zkpId.slice(0, 6)}...${zkpId.slice(-4)}_verified`
}
