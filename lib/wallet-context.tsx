"use client"

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react"

interface WalletContextType {
  isConnected: boolean
  walletAddress: string | null
  isConnecting: boolean
  error: string | null
  chainId: string | null
  connect: () => Promise<void>
  disconnect: () => void
  formatWalletAddress: (address: string | null) => string
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

// Sepolia testnet configuration
const SEPOLIA_CHAIN_ID = "0xaa36a7" // 11155111 in hex
const SEPOLIA_CONFIG = {
  chainId: SEPOLIA_CHAIN_ID,
  chainName: "Sepolia Testnet",
  nativeCurrency: {
    name: "Sepolia ETH",
    symbol: "ETH",
    decimals: 18,
  },
  rpcUrls: ["https://sepolia.infura.io/v3/", "https://rpc.sepolia.org"],
  blockExplorerUrls: ["https://sepolia.etherscan.io"],
}

declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
      on: (event: string, callback: (...args: unknown[]) => void) => void
      removeListener: (event: string, callback: (...args: unknown[]) => void) => void
    }
  }
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(false)
  const [walletAddress, setWalletAddress] = useState<string | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [chainId, setChainId] = useState<string | null>(null)

  const formatAddress = (address: string | null): string => {
    if (!address) return ""
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  const switchToSepolia = async () => {
    if (!window.ethereum) return false

    try {
      // Try to switch to Sepolia
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: SEPOLIA_CHAIN_ID }],
      })
      setChainId(SEPOLIA_CHAIN_ID)
      return true
    } catch (switchError: unknown) {
      const err = switchError as { code?: number }
      // Chain not added to MetaMask, try to add it
      if (err.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [SEPOLIA_CONFIG],
          })
          setChainId(SEPOLIA_CHAIN_ID)
          return true
        } catch (addError) {
          console.error("Failed to add Sepolia network:", addError)
          setError("Failed to add Sepolia network. Please add it manually.")
          return false
        }
      } else {
        console.error("Failed to switch to Sepolia:", switchError)
        setError("Failed to switch to Sepolia network.")
        return false
      }
    }
  }

  const handleAccountsChanged = useCallback((accounts: unknown) => {
    const accountsArray = accounts as string[]
    if (accountsArray.length === 0) {
      setIsConnected(false)
      setWalletAddress(null)
    } else {
      setIsConnected(true)
      setWalletAddress(accountsArray[0]) // Store full address
    }
  }, [])

  const handleChainChanged = useCallback((newChainId: unknown) => {
    setChainId(newChainId as string)
    // Reload page on chain change as recommended by MetaMask
    window.location.reload()
  }, [])

  const connect = useCallback(async () => {
    if (!window.ethereum?.isMetaMask) {
      setError("MetaMask is not installed. Please install MetaMask to continue.")
      window.open("https://metamask.io/download/", "_blank")
      return
    }

    setIsConnecting(true)
    setError(null)

    try {
      // First, request account access
      const accounts = (await window.ethereum.request({
        method: "eth_requestAccounts",
      })) as string[]

      if (accounts.length > 0) {
        // Check current chain
        const currentChainId = (await window.ethereum.request({
          method: "eth_chainId",
        })) as string

        // Switch to Sepolia if not already on it
        if (currentChainId !== SEPOLIA_CHAIN_ID) {
          const switched = await switchToSepolia()
          if (!switched) {
            setIsConnecting(false)
            return
          }
        } else {
          setChainId(currentChainId)
        }

        setIsConnected(true)
        setWalletAddress(accounts[0]) // Store full address
      }
    } catch (err: unknown) {
      const error = err as { code?: number; message?: string }
      if (error.code === 4001) {
        setError("Connection rejected. Please approve the connection in MetaMask.")
      } else {
        setError("Failed to connect wallet. Please try again.")
      }
    } finally {
      setIsConnecting(false)
    }
  }, [])

  const disconnect = useCallback(() => {
    setIsConnected(false)
    setWalletAddress(null)
    setChainId(null)
    setError(null)
  }, [])

  useEffect(() => {
    // Check if already connected on mount
    const checkConnection = async () => {
      if (window.ethereum?.isMetaMask) {
        try {
          const accounts = (await window.ethereum.request({
            method: "eth_accounts",
          })) as string[]

          const currentChainId = (await window.ethereum.request({
            method: "eth_chainId",
          })) as string

          setChainId(currentChainId)

          if (accounts.length > 0) {
            setIsConnected(true)
            setWalletAddress(accounts[0]) // Store full address
          }
        } catch {
          // Silently fail
        }
      }
    }

    checkConnection()

    // Listen for account and chain changes
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", handleAccountsChanged)
      window.ethereum.on("chainChanged", handleChainChanged)
      return () => {
        window.ethereum?.removeListener("accountsChanged", handleAccountsChanged)
        window.ethereum?.removeListener("chainChanged", handleChainChanged)
      }
    }
  }, [handleAccountsChanged, handleChainChanged])

  return (
    <WalletContext.Provider
      value={{
        isConnected,
        walletAddress,
        isConnecting,
        error,
        chainId,
        connect,
        disconnect,
        formatWalletAddress: formatAddress,
      }}
    >
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error("useWallet must be used within a WalletProvider")
  }
  return context
}
