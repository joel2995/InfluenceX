"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Info, 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  ExternalLink, 
  Wallet, 
  ArrowDownUp,
  TrendingUp,
  TrendingDown,
  Zap,
  Shield,
  ChevronDown,
  Sparkles
} from "lucide-react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import * as VisuallyHidden from "@radix-ui/react-visually-hidden"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { Token } from "@/lib/types"
import { 
  buyTokens, 
  sellTokens, 
  estimateBuyTokens, 
  estimateSellTokens,
  getTokenBalance,
  getEthBalance,
  TradeResult,
  TradeEstimate
} from "@/lib/web3/tradingService"
import { useWallet } from "@/lib/wallet-context"
import { formatEther } from 'ethers';

interface TradeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  token: Token
  type: "buy" | "sell"
  ammAddress?: string
  defaultAmount?: string
}

type TradeStatus = "idle" | "estimating" | "confirming" | "pending" | "success" | "error"

export function TradeModal({ open, onOpenChange, token, type: initialType, ammAddress, defaultAmount }: TradeModalProps) {
  const { walletAddress, isConnected } = useWallet()
  
  // Form state
  const [type, setType] = useState<"buy" | "sell">(initialType)
  const [amount, setAmount] = useState("")
  const [slippage, setSlippage] = useState(0.5)
  const [showSlippage, setShowSlippage] = useState(false)
  
  // Balance state
  const [ethBalance, setEthBalance] = useState("0")
  const [tokenBalance, setTokenBalance] = useState("0")
  
  // Trade state
  const [status, setStatus] = useState<TradeStatus>("idle")
  const [estimate, setEstimate] = useState<TradeEstimate | null>(null)
  const [result, setResult] = useState<TradeResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const numAmount = Number.parseFloat(amount) || 0

  // Sync type with prop when modal opens
  useEffect(() => {
    if (open) {
      setType(initialType)
      if (defaultAmount && defaultAmount !== "") {
        setAmount(defaultAmount)
      }
    }
  }, [open, initialType])

  // Fetch balances when modal opens
  useEffect(() => {
    if (open && isConnected && walletAddress) {
      fetchBalances()
    }
  }, [open, isConnected, walletAddress])

  // Estimate trade when amount changes
  useEffect(() => {
    if (numAmount > 0 && ammAddress) {
      estimateTrade()
    } else {
      setEstimate(null)
    }
  }, [amount, type, ammAddress])

  const fetchBalances = async () => {
    try {
      const [eth, tokens] = await Promise.all([
        getEthBalance(),
        getTokenBalance(token.contractAddress),
      ])
      setEthBalance(eth)
      setTokenBalance(tokens)
    } catch (err) {
      console.error("Error fetching balances:", err)
    }
  }

  const estimateTrade = async () => {
    if (!ammAddress) return
    
    setStatus("estimating")
    try {
      const est = type === "buy"
        ? await estimateBuyTokens(amount, ammAddress)
        : await estimateSellTokens(amount, ammAddress)
      setEstimate(est)
    } catch (err) {
      console.error("Estimate error:", err)
    } finally {
      setStatus("idle")
    }
  }

  const handleTrade = async () => {
    if (!isConnected) {
      setError("Please connect your wallet first")
      return
    }

    if (!ammAddress) {
      setError("Trading is not available for this token yet")
      return
    }

    // Validate sufficient balance
    if (type === "buy") {
      const requiredEth = numAmount
      const availableEth = Number(ethBalance)
      if (requiredEth > availableEth) {
        setError(`Insufficient ETH balance. You need ${requiredEth.toFixed(6)} ETH but only have ${availableEth.toFixed(6)} ETH`)
        return
      }
    } else {
      const requiredTokens = numAmount
      const availableTokens = Number(tokenBalance)
      if (requiredTokens > availableTokens) {
        setError(`Insufficient token balance. You need ${requiredTokens.toFixed(4)} tokens but only have ${availableTokens.toFixed(4)} tokens`)
        return
      }
    }

    setStatus("confirming")
    setError(null)
    setResult(null)

    try {
      setStatus("pending")
      
      let tradeResult: TradeResult

      if (type === "buy") {
        tradeResult = await buyTokens(amount, ammAddress, slippage)
      } else {
        tradeResult = await sellTokens(amount, token.contractAddress, ammAddress, slippage)
      }

      if (tradeResult.success) {
        setStatus("success")
        setResult(tradeResult)
        await fetchBalances()
      } else {
        setStatus("error")
        setError(tradeResult.error || "Transaction failed")
      }
    } catch (err: any) {
      setStatus("error")
      setError(err.message || "Transaction failed")
    }
  }

  const resetModal = () => {
    setAmount("")
    setStatus("idle")
    setResult(null)
    setError(null)
    setEstimate(null)
    setShowSlippage(false)
  }

  const handleClose = (open: boolean) => {
    if (!open) {
      resetModal()
    }
    onOpenChange(open)
  }

  const switchType = () => {
    setType(type === "buy" ? "sell" : "buy")
    setAmount("")
    setEstimate(null)
  }

  // Calculate display values
  const displayPrice = token.price || 0
  const fee = numAmount * 0.025
  
  const maxBalance = type === "buy" ? Number(ethBalance) : Number(tokenBalance)
  const percentUsed = maxBalance > 0 ? (numAmount / maxBalance) * 100 : 0

  // Success view
  if (status === "success" && result) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md p-0 gap-0 bg-background/95 backdrop-blur-xl border-border overflow-hidden">
          <VisuallyHidden.Root>
            <DialogTitle>Trade Successful</DialogTitle>
          </VisuallyHidden.Root>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative"
          >
            {/* Success Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-secondary/20 to-transparent" />
            
            <div className="relative p-8 text-center space-y-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.1 }}
                className="w-20 h-20 rounded-full bg-secondary/20 flex items-center justify-center mx-auto ring-4 ring-secondary/30"
              >
                <CheckCircle2 className="w-10 h-10 text-secondary" />
              </motion.div>
              
              <div>
                <h3 className="font-heading text-2xl font-bold mb-2">Trade Successful!</h3>
                <p className="text-muted-foreground">
                  {type === "buy" 
                    ? `You bought ${Number(result.tokensTraded).toFixed(4)} ${token.symbol}`
                    : `You sold ${Number(result.tokensTraded).toFixed(4)} ${token.symbol}`}
                </p>
                {result.ethAmount && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {type === "buy" ? "for" : "and received"} {Number(result.ethAmount).toFixed(6)} ETH
                  </p>
                )}
              </div>

              {/* Transaction Summary */}
              <Card className="p-4 bg-muted/30 text-left space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Rate</span>
                  <span className="font-mono">1 {token.symbol} = ${displayPrice.toFixed(6)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Network Fee</span>
                  <span className="font-mono text-muted-foreground">Included</span>
                </div>
              </Card>
              
              {result.transactionHash && (
                <a
                  href={`https://sepolia.etherscan.io/tx/${result.transactionHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-primary hover:text-primary/80 text-sm font-medium transition-colors"
                >
                  View on Etherscan <ExternalLink className="w-4 h-4" />
                </a>
              )}
              
              <Button 
                onClick={() => handleClose(false)} 
                className="w-full bg-gradient-to-r from-secondary to-secondary/80"
              >
                Done
              </Button>
            </div>
          </motion.div>
        </DialogContent>
      </Dialog>
    )
  }

  // Error view
  if (status === "error") {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md p-0 gap-0 bg-background/95 backdrop-blur-xl border-border overflow-hidden">
          <VisuallyHidden.Root>
            <DialogTitle>Transaction Failed</DialogTitle>
          </VisuallyHidden.Root>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-destructive/20 to-transparent" />
            
            <div className="relative p-8 text-center space-y-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.1 }}
                className="w-20 h-20 rounded-full bg-destructive/20 flex items-center justify-center mx-auto ring-4 ring-destructive/30"
              >
                <XCircle className="w-10 h-10 text-destructive" />
              </motion.div>
              
              <div>
                <h3 className="font-heading text-2xl font-bold mb-2">Transaction Failed</h3>
                <p className="text-muted-foreground text-sm">{error}</p>
              </div>
              
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => handleClose(false)} 
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={() => { setStatus("idle"); setError(null); }} 
                  className="flex-1 bg-gradient-to-r from-primary to-accent"
                >
                  Try Again
                </Button>
              </div>
            </div>
          </motion.div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md p-0 gap-0 bg-background/95 backdrop-blur-xl border-border overflow-hidden">
        <VisuallyHidden.Root>
          <DialogTitle>{type === "buy" ? "Buy" : "Sell"} {token.symbol}</DialogTitle>
        </VisuallyHidden.Root>
        {/* Header */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-sm">
                {token.symbol.slice(0, 2)}
              </div>
              <div>
                <h2 className="font-heading font-bold">{token.name}</h2>
                <p className="text-xs text-muted-foreground">
                  ${displayPrice < 0.01 ? displayPrice.toFixed(6) : displayPrice.toFixed(4)} per token
                </p>
              </div>
            </div>
            
            {/* Buy/Sell Toggle */}
            <div className="flex bg-muted/50 rounded-lg p-1">
              <button
                onClick={() => setType("buy")}
                className={cn(
                  "px-4 py-1.5 rounded-md text-sm font-medium transition-all",
                  type === "buy" 
                    ? "bg-secondary text-secondary-foreground shadow-sm" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Buy
              </button>
              <button
                onClick={() => setType("sell")}
                className={cn(
                  "px-4 py-1.5 rounded-md text-sm font-medium transition-all",
                  type === "sell" 
                    ? "bg-destructive text-destructive-foreground shadow-sm" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Sell
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Price Info Banner */}
          {type === "buy" && (
            <Card className="p-3 bg-blue-500/5 border-blue-500/20">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                <div className="text-xs">
                  <p className="font-medium text-blue-500">Current Token Price</p>
                  <p className="text-blue-500/70 mt-0.5">
                    1 {token.symbol} = {displayPrice < 0.001 ? displayPrice.toFixed(8) : displayPrice.toFixed(6)} ETH
                    {displayPrice <= 0.0001 && " (very low price - you can buy many tokens!)"}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Wallet Status */}
          {!isConnected ? (
            <Card className="p-4 bg-primary/10 border-primary/30">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Connect Wallet</p>
                  <p className="text-sm text-muted-foreground">Connect to start trading</p>
                </div>
              </div>
            </Card>
          ) : (
            /* Balance Display */
            <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Balance</span>
              </div>
              <div className="text-right">
                <p className="font-mono text-sm font-medium">{Number(ethBalance).toFixed(4)} ETH</p>
                <p className="font-mono text-xs text-muted-foreground">
                  {Number(tokenBalance).toFixed(2)} {token.symbol}
                </p>
              </div>
            </div>
          )}

          {/* From Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {type === "buy" ? "You Pay (in ETH)" : "You Sell (tokens)"}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  Balance: {type === "buy" 
                    ? Number(ethBalance).toFixed(6) + " ETH" 
                    : Number(tokenBalance).toFixed(4) + " " + token.symbol
                  }
                </span>
                <button 
                  onClick={() => setAmount(String(maxBalance * 0.99))}
                  className="text-xs text-primary hover:text-primary/80 font-medium"
                >
                  Max
                </button>
              </div>
            </div>
            
            <div className="relative">
              <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50 border border-border focus-within:border-primary/50 transition-colors">
                <Input
                  type="number"
                  placeholder={type === "buy" ? `${displayPrice.toFixed(6)}` : "0.00"}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="border-0 bg-transparent p-0 text-2xl font-mono font-bold focus-visible:ring-0 placeholder:text-muted-foreground/50"
                  disabled={status === "pending"}
                  step={type === "buy" ? "0.0001" : "1"}
                  min="0"
                />
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-background/80 border border-border">
                  {type === "buy" ? (
                    <>
                      <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                        <span className="text-[10px] font-bold text-white">Ξ</span>
                      </div>
                      <span className="font-medium text-sm">ETH</span>
                    </>
                  ) : (
                    <>
                      <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                        <span className="text-[10px] font-bold text-white">{token.symbol[0]}</span>
                      </div>
                      <span className="font-medium text-sm">{token.symbol}</span>
                    </>
                  )}
                </div>
              </div>
              
              {/* Quick Amount Buttons */}
              <div className="flex gap-2 mt-2">
                {type === "buy" ? (
                  [0.01, 0.05, 0.1, 0.5].map((eth) => (
                    <button
                      key={eth}
                      onClick={() => setAmount(String(eth))}
                      className="flex-1 py-1.5 rounded-lg bg-muted/50 hover:bg-muted text-xs font-medium transition-colors"
                      disabled={status === "pending"}
                    >
                      {eth} ETH
                    </button>
                  ))
                ) : (
                  [25, 50, 75, 100].map((percent) => (
                    <button
                      key={percent}
                      onClick={() => setAmount(String((Number(tokenBalance) * percent) / 100))}
                      className="flex-1 py-1.5 rounded-lg bg-muted/50 hover:bg-muted text-xs font-medium transition-colors"
                      disabled={status === "pending"}
                    >
                      {percent}%
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Swap Icon */}
          <div className="flex justify-center -my-1">
            <button 
              onClick={switchType}
              className="w-10 h-10 rounded-xl bg-muted/50 hover:bg-muted border border-border flex items-center justify-center transition-all hover:scale-105 active:scale-95"
            >
              <ArrowDownUp className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>

          {/* To Section */}
          <div className="space-y-2">
            <span className="text-sm text-muted-foreground">
              {type === "buy" ? "You Receive" : "You Get"}
            </span>
            
            <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/30 border border-border">
              <div className="flex-1">
                <p className="text-2xl font-mono font-bold">
                  {status === "estimating" ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : estimate ? (
                    type === "buy" 
                      ? Number(estimate.tokensOut || 0).toFixed(4)
                      : Number(estimate.ethOut || 0).toFixed(6)
                  ) : (
                    "0.00"
                  )}
                </p>
                {estimate && numAmount > 0 && (
                  <p className="text-xs text-muted-foreground mt-1">
                    ≈ ${type === "buy" 
                      ? (Number(estimate.tokensOut || 0) * displayPrice).toFixed(2)
                      : (Number(estimate.ethOut || 0) * 3500).toFixed(2)}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-background/80 border border-border">
                {type === "buy" ? (
                  <>
                    <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                      <span className="text-[10px] font-bold text-white">{token.symbol[0]}</span>
                    </div>
                    <span className="font-medium text-sm">{token.symbol}</span>
                  </>
                ) : (
                  <>
                    <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                      <span className="text-[10px] font-bold text-white">Ξ</span>
                    </div>
                    <span className="font-medium text-sm">ETH</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Balance Warning */}
          {numAmount > 0 && percentUsed > 95 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20"
            >
              <Info className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
              <div className="text-xs text-amber-500/90">
                <p className="font-medium">High Amount Warning</p>
                <p className="text-amber-500/70 mt-0.5">
                  {type === "buy" 
                    ? "You're using most of your ETH. Keep some for gas fees."
                    : "You're selling most of your tokens."
                  }
                </p>
              </div>
            </motion.div>
          )}

          {/* Insufficient Balance Error */}
          {numAmount > maxBalance && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20"
            >
              <XCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <div className="text-xs text-red-500/90">
                <p className="font-medium">Insufficient Balance</p>
                <p className="text-red-500/70 mt-0.5">
                  You need {numAmount.toFixed(type === "buy" ? 6 : 4)} {type === "buy" ? "ETH" : token.symbol} but only have {maxBalance.toFixed(type === "buy" ? 6 : 4)}
                </p>
              </div>
            </motion.div>
          )}

          {/* Trade Details */}
          <AnimatePresence>
            {numAmount > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                <Card className="p-3 space-y-2 bg-muted/20 border-border">
                  <button
                    onClick={() => setShowSlippage(!showSlippage)}
                    className="w-full flex items-center justify-between text-sm"
                  >
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      Slippage Tolerance
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      {slippage}%
                      <ChevronDown className={cn("w-4 h-4 transition-transform", showSlippage && "rotate-180")} />
                    </span>
                  </button>
                  
                  <AnimatePresence>
                    {showSlippage && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex gap-2 pt-2"
                      >
                        {[0.5, 1, 2, 5].map((s) => (
                          <button
                            key={s}
                            onClick={() => setSlippage(s)}
                            className={cn(
                              "flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors",
                              slippage === s 
                                ? "bg-primary text-primary-foreground" 
                                : "bg-muted/50 hover:bg-muted"
                            )}
                          >
                            {s}%
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  <div className="flex justify-between text-sm pt-1">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Zap className="w-3 h-3" />
                      Network Fee
                    </span>
                    <span className="font-mono">~2.5%</span>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Rate</span>
                    <span className="font-mono">
                      1 {token.symbol} = ${displayPrice < 0.01 ? displayPrice.toFixed(6) : displayPrice.toFixed(4)}
                    </span>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* No AMM Warning */}
          {!ammAddress && (
            <Card className="p-3 bg-amber-500/10 border-amber-500/30">
              <div className="flex items-center gap-2 text-amber-500">
                <Info className="w-4 h-4 flex-shrink-0" />
                <p className="text-sm">Trading not available yet. AMM contract pending.</p>
              </div>
            </Card>
          )}

          {/* Action Button */}
          <Button
            onClick={handleTrade}
            disabled={!numAmount || status === "pending" || status === "confirming" || !isConnected || !ammAddress}
            className={cn(
              "w-full h-14 text-base font-semibold transition-all",
              type === "buy"
                ? "bg-gradient-to-r from-secondary to-secondary/80 hover:opacity-90"
                : "bg-gradient-to-r from-destructive to-destructive/80 hover:opacity-90"
            )}
            aria-label={`Confirm ${type} ${amount || 0} ${token.symbol}`}
          >
            {status === "confirming" ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                Confirm in Wallet...
              </span>
            ) : status === "pending" ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing Transaction...
              </span>
            ) : !isConnected ? (
              <span className="flex items-center gap-2">
                <Wallet className="w-5 h-5" />
                Connect Wallet
              </span>
            ) : !ammAddress ? (
              "Trading Not Available"
            ) : (
              <span className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                {type === "buy" ? "Buy" : "Sell"} {token.symbol}
              </span>
            )}
          </Button>

          {/* Security Note */}
          <p className="text-xs text-center text-muted-foreground">
            Trades execute on Sepolia testnet via bonding curve AMM
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}