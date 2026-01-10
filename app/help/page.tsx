"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  Zap,
  BookOpen,
  Shield,
  TrendingUp,
  Coins,
  Vote,
  HelpCircle,
  ExternalLink,
  Search,
  MessageCircle,
} from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import Link from "next/link"

const guides = [
  {
    icon: Zap,
    title: "Getting Started",
    description: "Learn the basics of InfluenceX",
    href: "#getting-started",
  },
  {
    icon: Shield,
    title: "ZKP Identity",
    description: "Understanding zero-knowledge proofs",
    href: "#zkp-identity",
  },
  {
    icon: TrendingUp,
    title: "Bonding Curves",
    description: "How token pricing works",
    href: "#bonding-curves",
  },
  {
    icon: Coins,
    title: "Staking & Rewards",
    description: "Earn passive income",
    href: "#staking",
  },
  {
    icon: Vote,
    title: "DAO Governance",
    description: "Participate in decisions",
    href: "#governance",
  },
  {
    icon: BookOpen,
    title: "Creator Guide",
    description: "Launch your token",
    href: "#creator-guide",
  },
]

const faqs = [
  {
    question: "What is InfluenceX?",
    answer:
      "InfluenceX is a decentralized platform where creators can tokenize their influence and communities can invest in the people they believe in. It uses zero-knowledge proofs (ZKP) for identity verification, ensuring privacy while building trust.",
  },
  {
    question: "How do bonding curves work?",
    answer:
      "Bonding curves are mathematical formulas that determine token prices based on supply. As more tokens are purchased, the price increases along the curve. This creates a fair, transparent pricing mechanism where early supporters benefit from appreciation as demand grows.",
  },
  {
    question: "What is ZKP Identity Verification?",
    answer:
      "ZKP (Zero-Knowledge Proof) identity verification allows you to prove your identity without revealing personal information. Using cryptographic techniques, you can demonstrate certain attributes (like being a real person) without exposing sensitive data.",
  },
  {
    question: "How do I create my own token?",
    answer:
      "To create a token: 1) Connect your wallet and complete ZKP verification. 2) Navigate to the Create Token page. 3) Fill in token details (name, symbol, category). 4) Set initial supply and pricing parameters. 5) Upload your logo to IPFS. 6) Deploy your token to the blockchain.",
  },
  {
    question: "What are Influence and Trust Scores?",
    answer:
      "Influence Score measures your impact in the ecosystem based on trading volume, holder count, and community engagement. Trust Score is calculated from on-chain activity, ZKP verification status, and historical behavior. Both scores help users make informed decisions.",
  },
  {
    question: "How does staking work?",
    answer:
      "Staking allows you to lock your tokens to earn rewards. You can stake any supported token and earn APY based on the token's staking pool. Rewards are distributed proportionally to your staked amount. Most pools offer flexible staking with no lock-up periods.",
  },
  {
    question: "What fees does the platform charge?",
    answer:
      "InfluenceX charges a 2.5% fee on trades, split between creators (2%) and the protocol (0.5%). This fee structure incentivizes creators while sustaining platform development and governance treasury.",
  },
  {
    question: "How do I participate in governance?",
    answer:
      "Hold governance tokens to gain voting power. You can vote on active proposals, create new proposals (if you meet the threshold), and participate in treasury decisions. Your voting power is proportional to your token holdings.",
  },
]

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState("")

  const filteredFaqs = faqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="font-heading text-3xl font-bold mb-2">Help & Support</h1>
          <p className="text-muted-foreground">Find answers and learn how to use InfluenceX</p>
        </div>

        {/* Search */}
        <div className="relative max-w-xl mx-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search for help..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-muted/30 border-border"
          />
        </div>

        {/* Quick Guides */}
        <div>
          <h2 className="font-heading text-xl font-semibold mb-4">Quick Guides</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {guides.map((guide, i) => (
              <motion.div
                key={guide.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Link href={guide.href}>
                  <Card className="p-5 glass neon-border neon-border-hover cursor-pointer group h-full">
                    <div className="flex items-start gap-4">
                      <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:glow-primary transition-all">
                        <guide.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">{guide.title}</h3>
                        <p className="text-sm text-muted-foreground">{guide.description}</p>
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        {/* FAQs */}
        <Card className="p-6 glass neon-border">
          <h2 className="font-heading text-xl font-semibold mb-6">Frequently Asked Questions</h2>
          <Accordion type="single" collapsible className="space-y-2">
            {filteredFaqs.map((faq, i) => (
              <AccordionItem
                key={i}
                value={`faq-${i}`}
                className="border border-border rounded-lg px-4 data-[state=open]:bg-muted/30"
              >
                <AccordionTrigger className="text-left hover:no-underline py-4">
                  <div className="flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-primary flex-shrink-0" />
                    <span className="font-medium">{faq.question}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pb-4 pl-8 text-muted-foreground">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {filteredFaqs.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p>No results found for "{searchQuery}"</p>
            </div>
          )}
        </Card>

        {/* Bonding Curve Explanation */}
        <Card className="p-6 glass gradient-border" id="bonding-curves">
          <h2 className="font-heading text-xl font-semibold mb-4">How Bonding Curves Work</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4 text-muted-foreground">
              <p>
                A bonding curve is a mathematical function that defines the relationship between a token's price and its
                supply. On InfluenceX, we use a polynomial bonding curve:
              </p>
              <div className="p-4 rounded-lg bg-muted/30 font-mono text-sm">
                Price = BasePrice × (Supply / TotalSupply)²
              </div>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-secondary">•</span>
                  Early buyers get lower prices
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-secondary">•</span>
                  Price increases as demand grows
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-secondary">•</span>
                  Sells decrease price, creating equilibrium
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-secondary">•</span>
                  Automated, transparent pricing
                </li>
              </ul>
            </div>
            <div className="p-4 rounded-lg bg-muted/30">
              <div className="h-48 flex items-end justify-center">
                <svg viewBox="0 0 100 60" className="w-full h-full">
                  <defs>
                    <linearGradient id="curveGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6c5ce7" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#6c5ce7" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d="M 5 55 Q 25 52 45 40 T 95 5" fill="none" stroke="#6c5ce7" strokeWidth="2" />
                  <path d="M 5 55 Q 25 52 45 40 T 95 5 V 55 H 5 Z" fill="url(#curveGradient)" />
                  <text x="50" y="58" fontSize="6" fill="#a0a0a5" textAnchor="middle">
                    Supply →
                  </text>
                  <text x="3" y="30" fontSize="6" fill="#a0a0a5" transform="rotate(-90 8 30)">
                    Price →
                  </text>
                </svg>
              </div>
              <p className="text-xs text-center text-muted-foreground mt-2">Polynomial bonding curve visualization</p>
            </div>
          </div>
        </Card>

        {/* ZKP Explanation */}
        <Card className="p-6 glass neon-border" id="zkp-identity">
          <h2 className="font-heading text-xl font-semibold mb-4">Understanding ZKP Identity</h2>
          <div className="space-y-4 text-muted-foreground">
            <p>
              Zero-Knowledge Proofs (ZKPs) allow you to prove something is true without revealing the underlying
              information. On InfluenceX, this means you can verify your identity without exposing personal data.
            </p>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-muted/30 text-center">
                <Shield className="w-8 h-8 text-primary mx-auto mb-2" />
                <h4 className="font-semibold text-foreground mb-1">Privacy First</h4>
                <p className="text-xs">Your data never leaves your device</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/30 text-center">
                <Zap className="w-8 h-8 text-secondary mx-auto mb-2" />
                <h4 className="font-semibold text-foreground mb-1">Instant Verification</h4>
                <p className="text-xs">Prove identity in seconds</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/30 text-center">
                <TrendingUp className="w-8 h-8 text-accent mx-auto mb-2" />
                <h4 className="font-semibold text-foreground mb-1">Build Trust</h4>
                <p className="text-xs">Verified users earn higher trust scores</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Contact Support */}
        <Card className="p-6 glass gradient-border">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <MessageCircle className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-semibold">Still need help?</h3>
                <p className="text-muted-foreground">Our support team is here to assist you</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="neon-border bg-transparent">
                <ExternalLink className="w-4 h-4 mr-2" />
                Documentation
              </Button>
              <Button className="bg-gradient-to-r from-primary to-accent glow-primary">Contact Support</Button>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}
