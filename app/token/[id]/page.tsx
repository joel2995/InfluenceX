"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Users,
  BarChart3,
  Clock,
  ExternalLink,
  Trash2,
  Loader2,
  Activity,
  DollarSign,
  Coins,
  Star,
  Share2,
  Bell,
  Zap,
  Flame,
  Shield,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";
import { useWallet } from "@/lib/wallet-context";
import { TradeModal } from "@/components/ui/trade-modal";
import { formatEther } from "ethers";
import { checkLocalZKPStatus, formatZKPId } from "@/lib/web3/zkpService";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  getTokenByAddress,
  getAllTokens,
  getAMMForToken,
  getAMMData,
  getTradeHistory,
  TokenData,
  TradeEvent,
  AMMData,
} from "@/lib/web3/tokenService";

// Token interface for localStorage tokens
interface LocalToken {
  id: string;
  name: string;
  symbol: string;
  creatorName: string;
  creatorAddress: string;
  image: string;
  description: string;
  price: string;
  priceChange24h: number;
  marketCap: string;
  volume24h: string;
  holders: number;
  socialScore: number;
  category: string;
  contractAddress: string;
  bondingCurve: {
    currentPrice: number;
    targetPrice: number;
    progress: number;
    liquidity: number;
  };
  createdAt: string;
  ammAddress?: string;
}

// Unified token display interface
interface DisplayToken {
  id: string;
  name: string;
  symbol: string;
  creatorName: string;
  creatorAddress: string;
  image: string;
  description: string;
  price: number;
  priceChange24h: number;
  marketCap: number;
  volume24h: number;
  holders: number;
  socialScore: number;
  category: string;
  contractAddress: string;
  bondingCurve: {
    currentPrice: number;
    targetPrice: number;
    progress: number;
    liquidity: number;
  };
  createdAt: string;
  ammAddress?: string;
  totalSupply?: number;
  // ZKP verification info
  creatorZkpId?: string | null;
  isCreatorVerified?: boolean;
}

interface Trade {
  id: string;
  type: "buy" | "sell";
  amount: string;
  price: string;
  total: string;
  trader: string;
  timestamp: string;
  txHash: string;
}

// Chart periods
const PERIODS = ["1H", "24H", "7D", "30D", "ALL"] as const;
type Period = (typeof PERIODS)[number];

// Helper function to safely convert Wei to ETH
const safeFormatEther = (value: any): number => {
  try {
    if (typeof value === 'string' || typeof value === 'bigint') {
      return parseFloat(formatEther(value));
    }
    if (typeof value === 'number') {
      // If the number is extremely large (> 1e15), it's probably Wei
      if (value > 1e15) {
        return parseFloat(formatEther(value.toString()));
      }
      return value;
    }
    return 0.00001;
  } catch (error) {
    console.error('Error formatting ether:', error);
    return 0.00001;
  }
};

export default function TokenDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { walletAddress } = useWallet();
  const tokenId = params.id as string;
  
  const [token, setToken] = useState<DisplayToken | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<Period>("24H");
  const [recentTrades, setRecentTrades] = useState<Trade[]>([]);
  const [tradeModalOpen, setTradeModalOpen] = useState(false);
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [ammAddress, setAmmAddress] = useState<string | null>(null);
  const [ammData, setAmmData] = useState<AMMData | null>(null);
  const [quickAmount, setQuickAmount] = useState<string>("");

  // Generate mock price data for chart
  const generateChartData = useCallback((period: Period) => {
    const points: number[] = [];
    const count =
      period === "1H"
        ? 60
        : period === "24H"
          ? 24
          : period === "7D"
            ? 7
            : period === "30D"
              ? 30
              : 90;
    let base = 0.00001;
    for (let i = 0; i < count; i++) {
      base += (Math.random() - 0.45) * 0.000002;
      if (base < 0.000005) base = 0.000005;
      points.push(base);
    }
    return points;
  }, []);

  const [chartData, setChartData] = useState<number[]>([]);

  useEffect(() => {
    setChartData(generateChartData(selectedPeriod));
  }, [selectedPeriod, generateChartData]);

  // Fetch token data
  useEffect(() => {
    const fetchToken = async () => {
      try {
        let displayToken: DisplayToken | null = null;
        
        // First, check localStorage for created tokens
        const storedTokens = localStorage.getItem("createdTokens");
        if (storedTokens) {
          const tokens: LocalToken[] = JSON.parse(storedTokens);
          const foundToken = tokens.find(
            (t) => t.id === tokenId || t.contractAddress === tokenId
          );
          if (foundToken) {
            displayToken = {
              ...foundToken,
              price: foundToken.bondingCurve?.currentPrice || parseFloat(foundToken.price) || 0.00001,
              marketCap: parseFloat(foundToken.marketCap?.replace(/[^0-9.]/g, "") || "0"),
              volume24h: parseFloat(foundToken.volume24h?.replace(/[^0-9.]/g, "") || "0"),
            };
          }
        }

        // If not found in localStorage, try blockchain
        if (!displayToken && tokenId.startsWith("0x") && tokenId.length === 42) {
          try {
            const blockchainToken = await getTokenByAddress(tokenId);
            if (blockchainToken) {
              // Check if creator is ZKP verified
              const creatorZkpStatus = checkLocalZKPStatus(blockchainToken.creator);
              
              displayToken = {
                id: blockchainToken.address,
                name: blockchainToken.name,
                symbol: blockchainToken.symbol,
                creatorName: blockchainToken.creator !== "Unknown" 
                  ? `${blockchainToken.creator.slice(0, 6)}...${blockchainToken.creator.slice(-4)}`
                  : "Unknown",
                creatorAddress: blockchainToken.creator,
                image: blockchainToken.metadata?.logo || "",
                description: blockchainToken.metadata?.description || "",
                price: blockchainToken.price || 0.00001,
                priceChange24h: blockchainToken.priceChange24h || 0,
                marketCap: (blockchainToken.price || 0.00001) * Number(blockchainToken.totalSupply),
                volume24h: blockchainToken.volume24h || 0,
                holders: blockchainToken.holders || 0,
                socialScore: 75,
                category: blockchainToken.metadata?.category || "Token",
                contractAddress: blockchainToken.address,
                bondingCurve: {
                  currentPrice: blockchainToken.price || 0.00001,
                  targetPrice: 0.001,
                  progress: 1,
                  liquidity: 0,
                },
                createdAt: new Date().toISOString(),
                totalSupply: Number(blockchainToken.totalSupply),
                isCreatorVerified: creatorZkpStatus.isVerified,
                creatorZkpId: creatorZkpStatus.zkpId,
              };
              
              // Try to get AMM data
              const amm = await getAMMForToken(blockchainToken.address);
              if (amm) {
                setAmmAddress(amm);
                const ammInfo = await getAMMData(amm);
                if (ammInfo) {
                  setAmmData(ammInfo);
                  // Convert Wei to ETH for all price values
                  displayToken.bondingCurve.currentPrice = safeFormatEther(ammInfo.currentPrice);
                  displayToken.bondingCurve.liquidity = safeFormatEther(ammInfo.ethReserve);
                  displayToken.price = safeFormatEther(ammInfo.currentPrice);
                  displayToken.ammAddress = amm;
                }
                
                // Get trade history
                const trades = await getTradeHistory(amm);
                if (trades.length > 0) {
                  const formattedTrades: Trade[] = trades.slice(0, 10).map((trade, i) => {
                    // Convert Wei to ETH for trade amounts
                    const ethAmount = safeFormatEther(trade.ethAmount);
                    const tokenAmount = Number(trade.tokenAmount);
                    const pricePerToken = tokenAmount > 0 ? ethAmount / tokenAmount : 0;
                    
                    return {
                      id: `trade-${i}`,
                      type: trade.type,
                      amount: tokenAmount.toString(),
                      price: pricePerToken.toFixed(8),
                      total: ethAmount.toString(),
                      trader: trade.trader,
                      timestamp: new Date(trade.timestamp * 1000).toISOString(),
                      txHash: trade.txHash,
                    };
                  });
                  setRecentTrades(formattedTrades);
                }
              }
            }
          } catch (err) {
            console.error("Error fetching from blockchain:", err);
          }
        }

        // Also try to find by index in all blockchain tokens
        if (!displayToken) {
          try {
            const allTokens = await getAllTokens();
            const index = parseInt(tokenId, 10) - 1;
            if (!isNaN(index) && index >= 0 && index < allTokens.length) {
              const blockchainToken = allTokens[index];
              displayToken = {
                id: blockchainToken.address,
                name: blockchainToken.name,
                symbol: blockchainToken.symbol,
                creatorName: blockchainToken.creator !== "Unknown" 
                  ? `${blockchainToken.creator.slice(0, 6)}...${blockchainToken.creator.slice(-4)}`
                  : "Unknown",
                creatorAddress: blockchainToken.creator,
                image: blockchainToken.metadata?.logo || "",
                description: blockchainToken.metadata?.description || "",
                price: blockchainToken.price || 0.00001,
                priceChange24h: blockchainToken.priceChange24h || 0,
                marketCap: (blockchainToken.price || 0.00001) * Number(blockchainToken.totalSupply),
                volume24h: blockchainToken.volume24h || 0,
                holders: blockchainToken.holders || 0,
                socialScore: 75,
                category: blockchainToken.metadata?.category || "Token",
                contractAddress: blockchainToken.address,
                bondingCurve: {
                  currentPrice: blockchainToken.price || 0.00001,
                  targetPrice: 0.001,
                  progress: 1,
                  liquidity: 0,
                },
                createdAt: new Date().toISOString(),
                totalSupply: Number(blockchainToken.totalSupply),
              };
            }
          } catch (err) {
            console.error("Error fetching all tokens:", err);
          }
        }

        if (displayToken) {
          setToken(displayToken);
          if (walletAddress) {
            setIsOwner(
              displayToken.creatorAddress?.toLowerCase() === walletAddress.toLowerCase()
            );
          }
        }

        // Generate mock trades if none found
        if (recentTrades.length === 0) {
          const mockTrades: Trade[] = Array.from({ length: 8 }, (_, i) => ({
            id: `trade-${i}`,
            type: Math.random() > 0.5 ? "buy" : "sell",
            amount: (Math.random() * 10000 + 100).toFixed(2),
            price: (Math.random() * 0.0001 + 0.00001).toFixed(8),
            total: (Math.random() * 0.5 + 0.01).toFixed(4),
            trader: `0x${Math.random().toString(16).slice(2, 10)}...${Math.random().toString(16).slice(2, 6)}`,
            timestamp: new Date(
              Date.now() - Math.random() * 3600000
            ).toISOString(),
            txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
          }));
          setRecentTrades(mockTrades);
        }
      } catch (error) {
        console.error("Error fetching token:", error);
      } finally {
        setLoading(false);
      }
    };

    if (tokenId) {
      fetchToken();
    }
  }, [tokenId, walletAddress]);

  const handleTrade = (type: "buy" | "sell") => {
    setTradeType(type);
    setTradeModalOpen(true);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const storedTokens = localStorage.getItem("createdTokens");
      if (storedTokens) {
        const tokens = JSON.parse(storedTokens);
        const updatedTokens = tokens.filter(
          (t: LocalToken) => t.id !== tokenId && t.contractAddress !== tokenId
        );
        localStorage.setItem("createdTokens", JSON.stringify(updatedTokens));
      }
      router.push("/explore");
    } catch (error) {
      console.error("Error deleting token:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  // Chart rendering
  const renderChart = () => {
    if (chartData.length === 0) return null;
    const max = Math.max(...chartData);
    const min = Math.min(...chartData);
    const range = max - min || 1;
    const height = 200;
    const width = 100;

    const points = chartData
      .map((val, i) => {
        const x = (i / (chartData.length - 1)) * width;
        const y = 100 - ((val - min) / range) * 100;
        return `${x},${y}`;
      })
      .join(" ");

    const isPositive = chartData[chartData.length - 1] >= chartData[0];

    return (
      <svg
        viewBox={`0 0 ${width} 100`}
        className="w-full h-48"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient
            id="chartGradient"
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <stop
              offset="0%"
              stopColor={isPositive ? "#10b981" : "#ef4444"}
              stopOpacity="0.3"
            />
            <stop
              offset="100%"
              stopColor={isPositive ? "#10b981" : "#ef4444"}
              stopOpacity="0"
            />
          </linearGradient>
        </defs>
        <polygon
          points={`0,100 ${points} ${width},100`}
          fill="url(#chartGradient)"
        />
        <polyline
          points={points}
          fill="none"
          stroke={isPositive ? "#10b981" : "#ef4444"}
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-gray-400">Token not found</p>
        <Link href="/explore">
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Explore
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Animated background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-48 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/3 -right-48 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
      </div>

      <div className="relative">
        {/* Top Navigation */}
        <div className="sticky top-0 z-50 backdrop-blur-2xl bg-slate-950/80 border-b border-white/5">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <Link
                href="/explore"
                className="group inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
              >
                <div className="p-2 rounded-lg bg-white/5 group-hover:bg-cyan-500/10 transition-colors">
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                </div>
                <span className="font-medium">Back to Tokens</span>
              </Link>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-xl hover:bg-cyan-500/10 hover:text-cyan-400 transition-all"
                >
                  <Star className="w-5 h-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-xl hover:bg-cyan-500/10 hover:text-cyan-400 transition-all"
                >
                  <Bell className="w-5 h-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-xl hover:bg-cyan-500/10 hover:text-cyan-400 transition-all"
                >
                  <Share2 className="w-5 h-5" />
                </Button>
                {isOwner && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-xl hover:bg-red-500/10 hover:text-red-400 transition-all"
                    onClick={() => setDeleteModalOpen(true)}
                  >
                    <Trash2 className="w-5 h-5" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
          {/* Hero: Token Identity + Key Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900/50 to-slate-900/30 border border-white/10 backdrop-blur-xl p-8">
              {/* Grid: Icon + Info + Price */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                {/* Token Icon */}
                <div className="md:col-span-2 flex justify-center md:justify-start">
                  <motion.div
                    initial={{ scale: 0.8, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ duration: 0.5, type: "spring" }}
                    className="relative group"
                  >
                    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-600 p-1 shadow-2xl shadow-cyan-500/30">
                      {token.image ? (
                        <img
                          src={token.image}
                          alt={token.name}
                          className="w-full h-full rounded-xl object-cover"
                        />
                      ) : (
                        <div className="w-full h-full rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center text-3xl font-bold text-white">
                          {token.symbol?.charAt(0) || "?"}
                        </div>
                      )}
                    </div>
                    {/* Glow effect */}
                    <div className="absolute inset-0 rounded-2xl bg-cyan-500/20 blur-xl scale-110 opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
                  </motion.div>
                </div>

                {/* Token Info */}
                <div className="md:col-span-6 space-y-3">
                  <div className="space-y-2">
                    <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
                      {token.name}
                    </h1>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-sm font-bold">
                        ${token.symbol}
                      </span>
                      <span className="text-gray-400 text-sm">Created by</span>
                      <span className="px-3 py-1 rounded-lg bg-white/5 text-white text-sm font-medium">
                        {token.creatorName}
                      </span>
                      {token.isCreatorVerified ? (
                        <span className="px-3 py-1 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-xs font-semibold flex items-center gap-1.5">
                          <ShieldCheck size={12} />
                          Verified User
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-xs font-semibold flex items-center gap-1.5">
                          <ShieldAlert size={12} />
                          Unverified
                        </span>
                      )}
                      <span className="px-3 py-1 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-semibold uppercase">
                        {token.category}
                      </span>
                    </div>
                    {/* Show ZKP ID if verified */}
                    {token.isCreatorVerified && token.creatorZkpId && (
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-gray-500 text-xs">ZKP ID:</span>
                        <span className="px-2 py-0.5 rounded bg-green-500/5 border border-green-500/20 text-green-400 font-mono text-xs">
                          {formatZKPId(token.creatorZkpId)}
                        </span>
                      </div>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm leading-relaxed max-w-2xl">
                    {token.description || "A revolutionary token on the InfluenceX platform, empowering creators and communities through decentralized finance."}
                  </p>
                </div>

                {/* Price & CTA */}
                <div className="md:col-span-4 space-y-4">
                  <div className="text-right space-y-1">
                    <div className="text-sm text-gray-500 uppercase tracking-wide font-medium">Current Price</div>
                    <div className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
                      {token.price < 0.001 ? token.price.toFixed(8) : token.price.toFixed(4)} ETH
                    </div>
                    <div className={`flex items-center justify-end gap-2 text-sm font-bold ${token.priceChange24h >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {token.priceChange24h >= 0 ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : (
                        <TrendingDown className="w-4 h-4" />
                      )}
                      {Math.abs(token.priceChange24h).toFixed(2)}% (24h)
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      onClick={() => { setQuickAmount(""); handleTrade("buy") }}
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-6 rounded-xl shadow-lg shadow-green-500/30 hover:shadow-green-500/50 transition-all"
                    >
                      <Zap className="w-5 h-5 mr-2" />
                      Buy
                    </Button>
                    <Button
                      onClick={() => { setQuickAmount(""); handleTrade("sell") }}
                      variant="outline"
                      className="flex-1 border-2 border-red-500/30 bg-red-500/5 hover:bg-red-500/10 text-red-400 hover:text-red-300 font-bold py-6 rounded-xl transition-all"
                    >
                      <Flame className="w-5 h-5 mr-2" />
                      Sell
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Stats Bar - Horizontal Scroll on Mobile */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="relative"
          >
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-transparent rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-5 hover:border-cyan-500/30 transition-all">
                  <div className="flex items-center gap-2 text-gray-400 text-xs uppercase tracking-wide mb-2">
                    <BarChart3 className="w-4 h-4" />
                    Market Cap
                  </div>
                  <div className="text-2xl font-bold text-white">
                    ${token.marketCap >= 1000000 ? `${(token.marketCap/1000000).toFixed(2)}M` : token.marketCap >= 1000 ? `${(token.marketCap/1000).toFixed(1)}K` : token.marketCap.toFixed(0)}
                  </div>
                </div>
              </div>

              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-transparent rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-5 hover:border-purple-500/30 transition-all">
                  <div className="flex items-center gap-2 text-gray-400 text-xs uppercase tracking-wide mb-2">
                    <Activity className="w-4 h-4" />
                    24h Volume
                  </div>
                  <div className="text-2xl font-bold text-white">
                    ${token.volume24h >= 1000 ? `${(token.volume24h/1000).toFixed(1)}K` : token.volume24h.toFixed(0)}
                  </div>
                </div>
              </div>

              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 to-transparent rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-5 hover:border-green-500/30 transition-all">
                  <div className="flex items-center gap-2 text-gray-400 text-xs uppercase tracking-wide mb-2">
                    <Users className="w-4 h-4" />
                    Holders
                  </div>
                  <div className="text-2xl font-bold text-white">{token.holders.toLocaleString()}</div>
                </div>
              </div>

              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/20 to-transparent rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-5 hover:border-yellow-500/30 transition-all">
                  <div className="flex items-center gap-2 text-gray-400 text-xs uppercase tracking-wide mb-2">
                    <Shield className="w-4 h-4" />
                    Social Score
                  </div>
                  <div className="text-2xl font-bold text-white">{token.socialScore}/100</div>
                </div>
              </div>

              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-pink-500/20 to-transparent rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-xl p-5 hover:border-pink-500/30 transition-all">
                  <div className="flex items-center gap-2 text-gray-400 text-xs uppercase tracking-wide mb-2">
                    <DollarSign className="w-4 h-4" />
                    Liquidity
                  </div>
                  <div className="text-2xl font-bold text-white">
                    {token.bondingCurve.liquidity.toFixed(2)} ETH
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Main Layout: Chart + Trading */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Chart & Activity */}
            <div className="lg:col-span-2 space-y-6">
              {/* Price Chart */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
              >
                <Card className="bg-slate-900/50 backdrop-blur-xl border border-white/10 overflow-hidden">
                  <CardHeader className="border-b border-white/5 bg-gradient-to-r from-slate-900/80 to-slate-900/40">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                        Price Performance
                      </CardTitle>
                      <div className="flex items-center gap-2">
                        {PERIODS.map((period) => (
                          <button
                            key={period}
                            onClick={() => setSelectedPeriod(period)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                              selectedPeriod === period
                                ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/30"
                                : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                            }`}
                          >
                            {period}
                          </button>
                        ))}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">{renderChart()}</CardContent>
                </Card>
              </motion.div>

              {/* Bonding Curve Progress */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <Card className="bg-slate-900/50 backdrop-blur-xl border border-white/10">
                  <CardHeader className="border-b border-white/5">
                    <CardTitle className="text-xl font-bold text-white">Bonding Curve</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative bg-white/5 border border-white/10 rounded-xl p-4 space-y-1">
                          <div className="text-xs text-gray-400 uppercase tracking-wide">Current Price</div>
                          <div className="text-2xl font-bold text-cyan-400">
                            {token.bondingCurve.currentPrice.toFixed(8)} ETH
                          </div>
                        </div>
                      </div>
                      <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative bg-white/5 border border-white/10 rounded-xl p-4 space-y-1">
                          <div className="text-xs text-gray-400 uppercase tracking-wide">Target Price</div>
                          <div className="text-2xl font-bold text-purple-400">
                            {token.bondingCurve.targetPrice.toFixed(6)} ETH
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">Curve Progress</span>
                        <span className="font-bold text-cyan-400">{token.bondingCurve.progress.toFixed(1)}%</span>
                      </div>
                      <div className="relative h-4 bg-white/5 rounded-full overflow-hidden border border-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${token.bondingCurve.progress}%` }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                          className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 rounded-full"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
                      </div>
                    </div>

                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="relative bg-white/5 border border-white/10 rounded-xl p-4 space-y-1">
                        <div className="text-xs text-gray-400 uppercase tracking-wide">Liquidity Pool</div>
                        <div className="text-2xl font-bold text-green-400">
                          {token.bondingCurve.liquidity.toFixed(4)} ETH
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Recent Activity */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
              >
                <Card className="bg-slate-900/50 backdrop-blur-xl border border-white/10">
                  <CardHeader className="border-b border-white/5">
                    <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
                      <Activity className="w-5 h-5 text-cyan-400" />
                      Live Activity
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {recentTrades.map((trade, idx) => (
                        <motion.div
                          key={trade.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className={`relative group p-4 rounded-xl border transition-all hover:scale-[1.02] ${
                            trade.type === "buy"
                              ? "bg-green-500/5 border-green-500/20 hover:border-green-500/40"
                              : "bg-red-500/5 border-red-500/20 hover:border-red-500/40"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3">
                              <div className={`mt-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                                trade.type === "buy"
                                  ? "bg-green-500 text-white"
                                  : "bg-red-500 text-white"
                              }`}>
                                {trade.type.toUpperCase()}
                              </div>
                              <div className="space-y-1">
                                <div className="text-white font-semibold">
                                  {Number(trade.amount).toFixed(2)} {token.symbol}
                                </div>
                                <div className="text-xs text-gray-400 font-mono">
                                  {trade.trader}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {new Date(trade.timestamp).toLocaleTimeString()}
                                </div>
                              </div>
                            </div>
                            <div className="text-right space-y-1">
                              <div className="text-white font-bold">{trade.total} ETH</div>
                              <a
                                href={`https://sepolia.etherscan.io/tx/${trade.txHash}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
                              >
                                View Tx
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Right: Trading Panel */}
            <div className="space-y-6">
              {/* Trade Widget */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="sticky top-24"
              >
                <Card className="bg-gradient-to-br from-slate-900 to-slate-900/50 backdrop-blur-xl border border-white/10 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-purple-500/5 pointer-events-none" />
                  <CardHeader className="relative border-b border-white/10 bg-gradient-to-r from-slate-900/80 to-transparent">
                    <CardTitle className="text-xl font-bold text-white flex items-center gap-2">
                      <Zap className="w-5 h-5 text-cyan-400" />
                      Quick Trade
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="relative p-6 space-y-6">
                    {/* Amount Input */}
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-wide text-gray-400 font-semibold">
                        Amount
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={quickAmount}
                          onChange={(e) => setQuickAmount(e.target.value)}
                          placeholder="0.00"
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-2xl font-bold text-white placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/50 focus:bg-white/10 transition-all"
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                          <span className="px-3 py-1 bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-cyan-300 text-sm font-bold">
                            {token.symbol}
                          </span>
                        </div>
                      </div>
                      {quickAmount && (
                        <div className="text-sm text-gray-400">
                          ≈ {(Number(quickAmount) * token.price).toFixed(6)} ETH
                        </div>
                      )}
                    </div>

                    {/* Trade Buttons */}
                    <div className="space-y-3">
                      <Button
                        onClick={() => handleTrade("buy")}
                        className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-6 text-lg rounded-xl shadow-2xl shadow-green-500/30 hover:shadow-green-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all"
                      >
                        <TrendingUp className="w-5 h-5 mr-2" />
                        Buy {token.symbol}
                      </Button>
                      <Button
                        onClick={() => handleTrade("sell")}
                        variant="outline"
                        className="w-full border-2 border-red-500/30 bg-red-500/5 hover:bg-red-500/10 hover:border-red-500/50 text-red-400 hover:text-red-300 font-bold py-6 text-lg rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all"
                      >
                        <TrendingDown className="w-5 h-5 mr-2" />
                        Sell {token.symbol}
                      </Button>
                    </div>

                    <div className="pt-4 border-t border-white/5">
                      <p className="text-xs text-gray-500 leading-relaxed">
                        Instant swaps powered by bonding curve AMM. Network fees and slippage apply.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Token Details Card */}
                <Card className="mt-6 bg-slate-900/50 backdrop-blur-xl border border-white/10">
                  <CardHeader className="border-b border-white/5">
                    <CardTitle className="text-lg font-bold text-white">Token Details</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-4 py-2">
                        <span className="text-sm text-gray-400">Contract</span>
                        <a
                          href={`https://sepolia.etherscan.io/address/${token.contractAddress}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5 font-mono group transition-colors"
                        >
                          <span className="truncate max-w-[120px]">{token.contractAddress}</span>
                          <ExternalLink className="w-3.5 h-3.5 flex-shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </a>
                      </div>

                      <div className="flex items-center justify-between py-2">
                        <span className="text-sm text-gray-400">Category</span>
                        <span className="px-3 py-1 bg-purple-500/10 border border-purple-500/30 rounded-lg text-purple-300 text-xs font-semibold uppercase">
                          {token.category}
                        </span>
                      </div>

                      <div className="flex items-center justify-between py-2">
                        <span className="text-sm text-gray-400">Created</span>
                        <span className="text-sm text-white font-medium">
                          {new Date(token.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      {token.ammAddress && (
                        <div className="flex items-start justify-between gap-4 py-2 border-t border-white/5 pt-4">
                          <span className="text-sm text-gray-400">AMM Pool</span>
                          <a
                            href={`https://sepolia.etherscan.io/address/${token.ammAddress}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5 font-mono group transition-colors"
                          >
                            <span className="truncate max-w-[120px]">{token.ammAddress}</span>
                            <ExternalLink className="w-3.5 h-3.5 flex-shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                          </a>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {/* Trade Modal */}
      <TradeModal
        open={tradeModalOpen}
        onOpenChange={setTradeModalOpen}
        ammAddress={token!.ammAddress || ammAddress || undefined}
        defaultAmount={quickAmount}
        token={{
          id: token!.id,
          name: token!.name,
          symbol: token!.symbol,
          price: token!.bondingCurve.currentPrice,
          priceChange24h: token!.priceChange24h,
          volume24h: token!.volume24h,
          marketCap: token!.marketCap,
          supply: token!.totalSupply || 1000000,
          influenceScore: token!.socialScore,
          trustScore: 80,
          category: (token!.category as "Creator" | "Influencer" | "Brand" | "Community") || "Creator",
          creator: {
            id: token!.creatorAddress,
            name: token!.creatorName,
            avatar: "",
            bio: token!.description,
            influenceScore: token!.socialScore,
            trustScore: 80,
            followers: token!.holders,
            tokenId: token!.id,
            verified: true,
          },
          logo: token!.image,
          contractAddress: token!.contractAddress,
          holders: token!.holders,
          stakedAmount: 0,
          createdAt: token!.createdAt,
        }}
        type={tradeType}
      />

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent className="bg-slate-900 border border-red-500/30 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="text-white text-xl">Delete Token</DialogTitle>
            <DialogDescription className="text-gray-400">
              Are you sure you want to delete {token!.name}? This action will
              remove it from your local storage but will not affect the
              blockchain.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => setDeleteModalOpen(false)}
                className="border-white/10 hover:bg-white/5"
              >
                Cancel
              </Button>
              <Button
                onClick={handleDelete}
                disabled={isDeleting}
                className="bg-red-500 hover:bg-red-600 text-white"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </>
                )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
