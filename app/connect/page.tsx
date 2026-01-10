"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { ArrowRight, Shield, Zap, CheckCircle2, Loader2 } from "lucide-react"
import { Card } from "@/components/ui/card"
import Link from "next/link"
import Image from "next/image"

const wallets = [
  {
    id: "metamask",
    name: "MetaMask",
    icon: "/metamask-logo.png",
    description: "Connect using browser extension",
  },
  {
    id: "walletconnect",
    name: "WalletConnect",
    icon: "/walletconnect-logo.png",
    description: "Scan with mobile wallet",
  },
  {
    id: "coinbase",
    name: "Coinbase Wallet",
    icon: "/coinbase-logo.png",
    description: "Connect with Coinbase",
  },
]

export default function ConnectPage() {
  const router = useRouter()
  const [connecting, setConnecting] = useState<string | null>(null)
  const [connected, setConnected] = useState(false)

  const handleConnect = async (walletId: string) => {
    setConnecting(walletId)
    await new Promise((r) => setTimeout(r, 2000))
    setConnected(true)
    await new Promise((r) => setTimeout(r, 1000))
    router.push("/zkp-verify")
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-primary">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="font-heading text-2xl font-bold gradient-text">InfluenceX</span>
          </Link>
          <h1 className="font-heading text-3xl font-bold mb-2">Connect Wallet</h1>
          <p className="text-muted-foreground">Choose your preferred wallet to get started</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="p-6 glass gradient-border">
            <div className="space-y-3">
              {wallets.map((wallet, i) => (
                <motion.button
                  key={wallet.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  onClick={() => handleConnect(wallet.id)}
                  disabled={connecting !== null}
                  className="w-full p-4 rounded-lg glass neon-border neon-border-hover flex items-center gap-4 transition-all disabled:opacity-50"
                >
                  <Image
                    src={wallet.icon || "/placeholder.svg"}
                    alt={wallet.name}
                    width={48}
                    height={48}
                    className="rounded-lg"
                  />
                  <div className="flex-1 text-left">
                    <p className="font-semibold">{wallet.name}</p>
                    <p className="text-sm text-muted-foreground">{wallet.description}</p>
                  </div>
                  {connecting === wallet.id ? (
                    connected ? (
                      <CheckCircle2 className="w-5 h-5 text-secondary" />
                    ) : (
                      <Loader2 className="w-5 h-5 animate-spin text-primary" />
                    )
                  ) : (
                    <ArrowRight className="w-5 h-5 text-muted-foreground" />
                  )}
                </motion.button>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t border-border">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="w-4 h-4 text-secondary" />
                <span>New users will be guided through ZKP identity verification</span>
              </div>
            </div>
          </Card>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-sm text-muted-foreground mt-6"
        >
          By connecting, you agree to our{" "}
          <Link href="#" className="text-primary hover:underline">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="#" className="text-primary hover:underline">
            Privacy Policy
          </Link>
        </motion.p>
      </div>
    </div>
  )
}
