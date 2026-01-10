"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { Shield, TrendingUp, Users, Coins, Vote, ArrowRight, ChevronRight, Sparkles } from "lucide-react"
import { Navbar } from "@/components/ui/navbar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { TokenCard } from "@/components/ui/token-card"
import { mockTokens, mockCreators } from "@/lib/mock-data"
import Image from "next/image"
import { useWallet } from "@/lib/wallet-context"
import { formatNumber } from "@/lib/utils"

const features = [
  {
    icon: Shield,
    title: "ZKP Identity",
    description:
      "Verify your identity without revealing personal data. Zero-knowledge proofs ensure privacy-first trust.",
  },
  {
    icon: Coins,
    title: "Tokenized Influence",
    description: "Transform your social capital into tradeable tokens with bonding curve mechanics.",
  },
  {
    icon: TrendingUp,
    title: "Dynamic Pricing",
    description: "Automated market maker with bonding curves ensures fair, transparent token pricing.",
  },
  {
    icon: Vote,
    title: "DAO Governance",
    description: "Participate in protocol decisions. Your tokens, your voice in the ecosystem.",
  },
  {
    icon: Users,
    title: "Community Stakes",
    description: "Stake tokens to earn rewards and show long-term commitment to creators you believe in.",
  },
  {
    icon: Sparkles,
    title: "Trust Scores",
    description: "AI-powered trust metrics based on on-chain activity and community engagement.",
  },
]

const stats = [
  { label: "Total Value Locked", value: "$142M+" },
  { label: "Active Creators", value: "12.4K" },
  { label: "Tokens Created", value: "45K+" },
  { label: "Daily Trades", value: "89K" },
]

export default function LandingPage() {
  const { connect } = useWallet()

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            {/* <div className="flex justify-center mb-8">
              <Image src="/logo.png" alt="InfluenceX" width={120} height={120} className="rounded-2xl" />
            </div> */}

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/30 mb-6">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm">The Future of Decentralized Influence</span>
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl md:text-7xl font-bold mb-6 leading-tight">
              <span className="gradient-text">Tokenize</span> Your
              <br />
              Influence Economy
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Create, trade, and stake influence tokens powered by zero-knowledge proof identity. Build trust without
              compromising privacy.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/create">
                <Button size="lg" className="bg-gradient-to-r from-primary to-accent glow-primary text-lg px-8">
                  Launch Your Token
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="/explore">
                <Button size="lg" variant="outline" className="neon-border text-lg px-8 bg-transparent">
                  Explore Creators
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20"
          >
            {stats.map((stat, i) => (
              <Card key={i} className="p-6 glass neon-border text-center">
                <p className="font-mono text-2xl md:text-3xl font-bold gradient-text">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </Card>
            ))}
          </motion.div>
        </div>
      </section>

      {/* What is InfluenceX */}
      <section className="py-20 px-4 relative">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
              What is <span className="gradient-text">InfluenceX</span>?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A decentralized platform where creators tokenize their influence, and communities invest in the people
              they believe in.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-primary/10 text-primary">
                  <Coins className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-heading text-xl font-semibold mb-2">Tokenized Influence</h3>
                  <p className="text-muted-foreground">
                    Each creator has their own token with a bonding curve that automatically adjusts price based on
                    supply and demand.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-secondary/10 text-secondary">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-heading text-xl font-semibold mb-2">ZKP Identity Verification</h3>
                  <p className="text-muted-foreground">
                    Prove your identity and build trust without revealing personal information. Privacy meets
                    credibility.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-accent/10 text-accent">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-heading text-xl font-semibold mb-2">Trust & Influence Scores</h3>
                  <p className="text-muted-foreground">
                    On-chain metrics that reflect your reputation, engagement, and community standing.
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <Card className="p-6 glass gradient-border">
                <div className="aspect-square rounded-lg bg-gradient-to-br from-primary/20 via-accent/20 to-secondary/20 flex items-center justify-center">
                  <Image
                    src="/abstract-web3-token-network-visualization.jpg"
                    alt="InfluenceX Network"
                    width={400}
                    height={400}
                    className="rounded-lg"
                  />
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 bg-muted/20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">Platform Features</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Everything you need to participate in the decentralized influence economy.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="p-6 h-full glass neon-border neon-border-hover group">
                  <div className="p-3 rounded-lg bg-primary/10 text-primary w-fit mb-4 group-hover:glow-primary transition-all">
                    <feature.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Tokens */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center justify-between mb-10"
          >
            <div>
              <h2 className="font-heading text-3xl md:text-4xl font-bold mb-2">Trending Tokens</h2>
              <p className="text-muted-foreground">Discover the most popular creator tokens</p>
            </div>
            <Link href="/explore">
              <Button variant="outline" className="neon-border hidden sm:flex bg-transparent">
                View All
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockTokens.slice(0, 3).map((token, i) => (
              <motion.div
                key={token.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <TokenCard token={token} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Creators */}
      <section className="py-20 px-4 bg-muted/20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">Top Creators</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">The most influential voices in the ecosystem</p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {mockCreators.slice(0, 4).map((creator, i) => (
              <motion.div
                key={creator.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Link href={`/creator/${creator.id}`}>
                  <Card className="p-6 glass neon-border neon-border-hover text-center group cursor-pointer">
                    <div className="relative w-20 h-20 mx-auto mb-4">
                      <Image
                        src={creator.avatar || "/placeholder.svg"}
                        alt={creator.name}
                        fill
                        className="rounded-full object-cover"
                      />
                      {creator.verified && (
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-secondary flex items-center justify-center">
                          <Shield className="w-3 h-3 text-background" />
                        </div>
                      )}
                    </div>
                    <h3 className="font-heading font-semibold mb-1">{creator.name}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{formatNumber(creator.followers)} followers</p>
                    <div className="flex items-center justify-center gap-4 text-sm">
                      <div>
                        <p className="text-primary font-mono">{creator.influenceScore}</p>
                        <p className="text-xs text-muted-foreground">Influence</p>
                      </div>
                      <div>
                        <p className="text-secondary font-mono">{creator.trustScore}</p>
                        <p className="text-xs text-muted-foreground">Trust</p>
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <Card className="p-10 md:p-16 glass gradient-border relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10" />
              <div className="relative">
                <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">Ready to Launch Your Token?</h2>
                <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                  Join thousands of creators who are building their tokenized communities on InfluenceX.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Button size="lg" className="bg-gradient-to-r from-primary to-accent glow-primary" onClick={connect}>
                    Connect Wallet
                  </Button>
                  <Link href="/help">
                    <Button size="lg" variant="outline" className="neon-border bg-transparent">
                      Learn More
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Image src="/logo.png" alt="InfluenceX" width={32} height={32} className="rounded-lg" />
                <span className="font-heading text-xl font-bold">InfluenceX</span>
              </div>
              <p className="text-sm text-muted-foreground">
                The decentralized influence token economy powered by zero-knowledge proofs.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/explore" className="hover:text-foreground">
                    Explore
                  </Link>
                </li>
                <li>
                  <Link href="/create" className="hover:text-foreground">
                    Create Token
                  </Link>
                </li>
                <li>
                  <Link href="/staking" className="hover:text-foreground">
                    Staking
                  </Link>
                </li>
                <li>
                  <Link href="/dao" className="hover:text-foreground">
                    Governance
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/help" className="hover:text-foreground">
                    Documentation
                  </Link>
                </li>
                <li>
                  <Link href="/help" className="hover:text-foreground">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/help" className="hover:text-foreground">
                    Support
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-foreground">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-border text-center text-sm text-muted-foreground">
            <p>&copy; 2025 InfluenceX. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
