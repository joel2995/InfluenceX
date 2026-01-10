"use client"

import { useState, useEffect, useRef } from "react"
import {
  User,
  Shield,
  AlertCircle,
  Copy,
  Check,
  Camera,
  Edit3,
  Wallet,
  TrendingUp,
  Coins,
  Star,
  ExternalLink,
  Calendar,
  MapPin,
  Link as LinkIcon,
  Twitter,
  Loader2,
  Save,
} from "lucide-react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useWallet } from "@/lib/wallet-context"
import { checkLocalZKPStatus, formatZKPId, type ZKPStatus } from "@/lib/web3/zkpService"
import { getUserPortfolio, type UserPortfolio } from "@/lib/web3/tokenService"
import { getCreatedTokens, type CreatedToken } from "@/lib/token-storage"
import Link from "next/link"
import Image from "next/image"
import { cn, formatNumber } from "@/lib/utils"

interface UserProfile {
  displayName: string
  bio: string
  location: string
  website: string
  twitter: string
}

export default function ProfilePage() {
  const { isConnected, walletAddress } = useWallet()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [zkpStatus, setZkpStatus] = useState<ZKPStatus>({ isVerified: false, zkpId: null, walletAddress: null, verifiedAt: null })
  const [portfolio, setPortfolio] = useState<UserPortfolio | null>(null)
  const [createdTokens, setCreatedTokens] = useState<CreatedToken[]>([])
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const [profile, setProfile] = useState<UserProfile>({
    displayName: "",
    bio: "",
    location: "",
    website: "",
    twitter: "",
  })
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load profile data
  useEffect(() => {
    async function loadData() {
      if (!isConnected || !walletAddress) {
        setLoading(false)
        return
      }

      setLoading(true)
      try {
        // Check ZKP status
        const status = await checkLocalZKPStatus(walletAddress)
        setZkpStatus(status)

        // Load portfolio
        const portfolioData = await getUserPortfolio(walletAddress)
        setPortfolio(portfolioData)

        // Load created tokens
        const tokens = getCreatedTokens()
        setCreatedTokens(tokens)

        // Load profile from localStorage
        const savedProfile = localStorage.getItem(`profile_${walletAddress}`)
        if (savedProfile) {
          setProfile(JSON.parse(savedProfile))
        }

        // Load profile image
        const savedImage = localStorage.getItem("profilePicture")
        if (savedImage) {
          setProfileImage(savedImage)
        }
      } catch (error) {
        console.error("Error loading profile:", error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [isConnected, walletAddress])

  const handleCopyAddress = () => {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64 = reader.result as string
        setProfileImage(base64)
        localStorage.setItem("profilePicture", base64)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSaveProfile = async () => {
    if (!walletAddress) return
    
    setSaving(true)
    try {
      localStorage.setItem(`profile_${walletAddress}`, JSON.stringify(profile))
      setIsEditing(false)
    } catch (error) {
      console.error("Error saving profile:", error)
    } finally {
      setSaving(false)
    }
  }

  if (!isConnected) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
          <div className="w-20 h-20 mb-6 rounded-full bg-primary/10 flex items-center justify-center">
            <Wallet className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-heading text-2xl font-bold mb-2">Connect Your Wallet</h1>
          <p className="text-muted-foreground mb-6 max-w-md">
            Connect your wallet to view and edit your profile.
          </p>
          <Link href="/connect">
            <Button className="bg-gradient-to-r from-primary to-accent glow-primary">
              Connect Wallet
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    )
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-4xl mx-auto">
        {/* Profile Header */}
        <Card className="glass neon-border rounded-2xl overflow-hidden">
          {/* Cover Image */}
          <div className="h-32 sm:h-48 bg-gradient-to-br from-primary/30 via-accent/20 to-secondary/30 relative">
            <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />
          </div>

          {/* Profile Info */}
          <div className="px-6 pb-6">
            {/* Avatar */}
            <div className="relative -mt-16 mb-4">
              <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-background bg-muted overflow-hidden">
                {profileImage ? (
                  <Image
                    src={profileImage}
                    alt="Profile"
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                    <User className="w-12 h-12 text-white" />
                  </div>
                )}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center"
                >
                  <Camera className="w-8 h-8 text-white" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>

              {/* Verification Badge */}
              <div className="absolute bottom-2 right-0">
                {zkpStatus.isVerified ? (
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center border-2 border-background">
                    <Shield className="w-4 h-4 text-white" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center border-2 border-background">
                    <AlertCircle className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            </div>

            {/* Name & Actions */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="flex-1">
                {isEditing ? (
                  <Input
                    value={profile.displayName}
                    onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                    placeholder="Display Name"
                    className="text-xl font-bold bg-muted/30 border-primary/30 mb-2"
                  />
                ) : (
                  <h1 className="font-heading text-2xl font-bold mb-1">
                    {profile.displayName || "Anonymous User"}
                  </h1>
                )}

                {/* Wallet Address */}
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="font-mono text-sm">
                    {walletAddress?.slice(0, 6)}...{walletAddress?.slice(-4)}
                  </span>
                  <button
                    onClick={handleCopyAddress}
                    className="p-1 hover:text-primary transition-colors"
                  >
                    {copied ? <Check className="w-4 h-4 text-secondary" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                {/* ZKP ID */}
                {zkpStatus.isVerified && zkpStatus.zkpId && (
                  <div className="flex items-center gap-2 mt-2">
                    <Shield className="w-4 h-4 text-secondary" />
                    <span className="text-sm text-secondary font-mono">
                      {formatZKPId(zkpStatus.zkpId)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                {isEditing ? (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => setIsEditing(false)}
                      className="bg-transparent"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSaveProfile}
                      disabled={saving}
                      className="bg-gradient-to-r from-primary to-accent"
                    >
                      {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                      Save
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => setIsEditing(true)}
                      className="bg-transparent neon-border"
                    >
                      <Edit3 className="w-4 h-4 mr-2" />
                      Edit Profile
                    </Button>
                    {!zkpStatus.isVerified && (
                      <Link href="/zkp-verify">
                        <Button className="bg-gradient-to-r from-primary to-accent">
                          <Shield className="w-4 h-4 mr-2" />
                          Verify Identity
                        </Button>
                      </Link>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Bio */}
            <div className="mt-4">
              {isEditing ? (
                <Textarea
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  placeholder="Tell us about yourself..."
                  className="bg-muted/30 border-primary/30 resize-none"
                  rows={3}
                />
              ) : (
                <p className="text-muted-foreground">
                  {profile.bio || "No bio yet. Click edit to add one!"}
                </p>
              )}
            </div>

            {/* Profile Links */}
            <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
              {isEditing ? (
                <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <Input
                      value={profile.location}
                      onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                      placeholder="Location"
                      className="bg-muted/30 border-primary/30 h-9"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <LinkIcon className="w-4 h-4" />
                    <Input
                      value={profile.website}
                      onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                      placeholder="Website URL"
                      className="bg-muted/30 border-primary/30 h-9"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Twitter className="w-4 h-4" />
                    <Input
                      value={profile.twitter}
                      onChange={(e) => setProfile({ ...profile, twitter: e.target.value })}
                      placeholder="Twitter handle"
                      className="bg-muted/30 border-primary/30 h-9"
                    />
                  </div>
                </div>
              ) : (
                <>
                  {profile.location && (
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{profile.location}</span>
                    </div>
                  )}
                  {profile.website && (
                    <a
                      href={profile.website.startsWith("http") ? profile.website : `https://${profile.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 hover:text-primary transition-colors"
                    >
                      <LinkIcon className="w-4 h-4" />
                      <span>{profile.website}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {profile.twitter && (
                    <a
                      href={`https://twitter.com/${profile.twitter.replace("@", "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 hover:text-primary transition-colors"
                    >
                      <Twitter className="w-4 h-4" />
                      <span>@{profile.twitter.replace("@", "")}</span>
                    </a>
                  )}
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Joined {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="glass neon-border p-4 text-center">
            <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-primary/10 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-primary" />
            </div>
            <p className="text-2xl font-bold">${formatNumber(Math.round(portfolio?.totalValue || 0))}</p>
            <p className="text-xs text-muted-foreground">Portfolio Value</p>
          </Card>
          <Card className="glass neon-border p-4 text-center">
            <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-secondary/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-secondary" />
            </div>
            <p className="text-2xl font-bold">{portfolio?.influenceScore || 0}</p>
            <p className="text-xs text-muted-foreground">Influence Score</p>
          </Card>
          <Card className="glass neon-border p-4 text-center">
            <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-accent/10 flex items-center justify-center">
              <Coins className="w-5 h-5 text-accent" />
            </div>
            <p className="text-2xl font-bold">{portfolio?.totalTokensHeld || 0}</p>
            <p className="text-xs text-muted-foreground">Tokens Held</p>
          </Card>
          <Card className="glass neon-border p-4 text-center">
            <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-blue-400/10 flex items-center justify-center">
              <Star className="w-5 h-5 text-blue-400" />
            </div>
            <p className="text-2xl font-bold">{createdTokens.length}</p>
            <p className="text-xs text-muted-foreground">Tokens Created</p>
          </Card>
        </div>

        {/* Created Tokens */}
        <Card className="glass neon-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-xl font-semibold">Created Tokens</h2>
            <Link href="/create">
              <Button variant="outline" size="sm" className="bg-transparent neon-border">
                Create New
              </Button>
            </Link>
          </div>

          {createdTokens.length > 0 ? (
            <div className="space-y-3">
              {createdTokens.map((token) => (
                <Link key={token.id} href={`/token/${token.contractAddress}`}>
                  <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold">
                      {token.symbol.slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate">{token.name}</p>
                      <p className="text-sm text-muted-foreground">{token.symbol}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm">{token.totalSupply}</p>
                      <p className="text-xs text-muted-foreground">Supply</p>
                    </div>
                    {token.isCreatorVerified && (
                      <Shield className="w-5 h-5 text-secondary flex-shrink-0" />
                    )}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Star className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No Tokens Created</h3>
              <p className="text-muted-foreground text-sm mb-4">
                You haven&apos;t created any tokens yet. Start building your influence!
              </p>
              <Link href="/create">
                <Button className="bg-gradient-to-r from-primary to-accent">
                  Create Your First Token
                </Button>
              </Link>
            </div>
          )}
        </Card>

        {/* Verification Status */}
        <Card className={cn(
          "glass rounded-2xl p-6",
          zkpStatus.isVerified ? "border-secondary/50" : "border-yellow-500/50 neon-border"
        )}>
          <div className="flex items-start gap-4">
            <div className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0",
              zkpStatus.isVerified ? "bg-secondary/10" : "bg-yellow-500/10"
            )}>
              {zkpStatus.isVerified ? (
                <Shield className="w-6 h-6 text-secondary" />
              ) : (
                <AlertCircle className="w-6 h-6 text-yellow-500" />
              )}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold mb-1">
                {zkpStatus.isVerified ? "Identity Verified" : "Identity Not Verified"}
              </h3>
              <p className="text-sm text-muted-foreground mb-3">
                {zkpStatus.isVerified
                  ? "Your identity has been verified using Zero-Knowledge Proof. All tokens you create will show a verified badge."
                  : "Verify your identity to build trust with your community. Verified creators get a special badge on their tokens."}
              </p>
              {zkpStatus.isVerified ? (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">ZKP ID:</span>
                  <span className="font-mono text-secondary">{formatZKPId(zkpStatus.zkpId || "")}</span>
                  {zkpStatus.verifiedAt && (
                    <span className="text-muted-foreground">
                      • Verified on {new Date(zkpStatus.verifiedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              ) : (
                <Link href="/zkp-verify">
                  <Button className="bg-gradient-to-r from-primary to-accent">
                    <Shield className="w-4 h-4 mr-2" />
                    Verify Now
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}
