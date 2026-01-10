"use client"

import { Home, ArrowLeft, Search, Compass } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { motion } from "framer-motion"

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse delay-1000" />
      
      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />

      <div className="relative z-10 text-center max-w-2xl mx-auto">
        {/* Animated 404 */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: "spring" }}
          className="mb-8"
        >
          <h1 className="font-heading text-[150px] sm:text-[200px] font-bold leading-none bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
            404
          </h1>
        </motion.div>

        {/* Glitch Effect Text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <h2 className="font-heading text-2xl sm:text-3xl font-bold mb-4">
            Page Not Found
          </h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Oops! It looks like you&apos;ve ventured into uncharted territory. 
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
        >
          <Link href="/">
            <Button className="bg-gradient-to-r from-primary to-accent glow-primary w-full sm:w-auto">
              <Home className="w-4 h-4 mr-2" />
              Go Home
            </Button>
          </Link>
          <Button
            variant="outline"
            onClick={() => window.history.back()}
            className="neon-border bg-transparent w-full sm:w-auto"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        </motion.div>

        {/* Quick Links */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="border-t border-primary/10 pt-8"
        >
          <p className="text-sm text-muted-foreground mb-4">Or try one of these:</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/explore" className="group">
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                <Search className="w-4 h-4 text-primary" />
                <span className="text-sm">Explore Tokens</span>
              </div>
            </Link>
            <Link href="/dashboard" className="group">
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                <Compass className="w-4 h-4 text-accent" />
                <span className="text-sm">Dashboard</span>
              </div>
            </Link>
            <Link href="/create" className="group">
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                <span className="text-lg">✨</span>
                <span className="text-sm">Create Token</span>
              </div>
            </Link>
          </div>
        </motion.div>

        {/* Fun Animation - Floating Elements */}
        <div className="absolute top-20 left-10 animate-bounce delay-100">
          <div className="w-8 h-8 rounded-lg bg-primary/20 rotate-12" />
        </div>
        <div className="absolute top-40 right-20 animate-bounce delay-300">
          <div className="w-6 h-6 rounded-full bg-accent/20" />
        </div>
        <div className="absolute bottom-40 left-20 animate-bounce delay-500">
          <div className="w-10 h-10 rounded-xl bg-secondary/20 -rotate-12" />
        </div>
        <div className="absolute bottom-20 right-10 animate-bounce delay-700">
          <div className="w-4 h-4 rounded bg-primary/30 rotate-45" />
        </div>
      </div>
    </div>
  )
}
