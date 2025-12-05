"use client"

import { useState, useEffect } from "react"
import { apiClient } from "@/lib/api-client"
import {
  ShoppingCart,
  TrendingUp,
  TrendingDown,
  Plus,
  X,
  Check,
  Wallet,
  Shield,
  Clock,
  Zap,
  BarChart3,
  Users,
  AlertTriangle,
  CheckCircle,
  Settings,
  History,
  Filter,
  Search,
  RefreshCw,
  Lock,
  Unlock,
  Globe,
  Battery,
  Sun,
  Wind
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

interface EnergyListing {
  id: string
  seller: string
  sellerId: string
  amount: number
  pricePerKwh: number
  type: "buy" | "sell"
  timestamp: string
  expiry: string
  status: "active" | "completed" | "cancelled" | "expired"
  source: "solar" | "wind" | "battery" | "grid"
  verified: boolean
  rating: number
  trades: number
  gridStability: "stable" | "warning" | "critical"
}

interface Transaction {
  id: string
  type: "buy" | "sell"
  amount: number
  pricePerKwh: number
  total: number
  timestamp: string
  counterparty: string
  counterpartyId: string
  status: "pending" | "completed" | "failed"
  blockchainHash?: string
  fees: number
  tax: number
}

interface Wallet {
  energyCredits: number
  cashBalance: number
  pendingCredits: number
  pendingCash: number
}

interface UserProfile {
  id: string
  name: string
  role: "producer" | "consumer" | "prosumer"
  tier: "bronze" | "silver" | "gold" | "platinum"
  verified: boolean
  rating: number
  totalTrades: number
  successRate: number
  smartMeterConnected: boolean
  deviceCertification: boolean
}

interface PriceData {
  current: number
  min24h: number
  max24h: number
  avg24h: number
  trend: "up" | "down" | "stable"
  change24h: number
}

export function MarketplaceView() {
  const [activeTab, setActiveTab] = useState<"my-trades" | "available-surplus" | "buy-energy" | "sell-energy">("my-trades")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  
  // Get member ID from localStorage - reactive state that updates
  const [MEMBER_ID, setMEMBER_ID] = useState<string>('user_001')
  
  useEffect(() => {
    const getMemberId = () => {
      if (typeof window === 'undefined') return 'user_001'
      const memberId = localStorage.getItem('member_id')
      const userId = localStorage.getItem('user_id')
      const result = memberId || userId || 'user_001'
      console.log('[Marketplace] Using member_id:', result, { memberId, userId, fromStorage: { memberId, userId } })
      return result
    }
    
    const memberId = getMemberId()
    setMEMBER_ID(memberId)
    
    // Listen for storage changes (when user logs in/out)
    const handleStorageChange = () => {
      const newMemberId = getMemberId()
      if (newMemberId !== memberId) {
        console.log('[Marketplace] member_id changed:', newMemberId)
        setMEMBER_ID(newMemberId)
      }
    }
    
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])
  
  // State for real data
  const [offers, setOffers] = useState<any[]>([])
  const [requests, setRequests] = useState<any[]>([])
  const [myTrades, setMyTrades] = useState<any[]>([])
  const [mySurplus, setMySurplus] = useState<any>(null)
  const [marketplaceStats, setMarketplaceStats] = useState<any>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [wallet, setWallet] = useState<Wallet | null>(null)
  const [showBuyCredits, setShowBuyCredits] = useState(false)
  const [buyCreditsAmount, setBuyCreditsAmount] = useState("")
  
  // Form states
  const [sellForm, setSellForm] = useState({
    available_surplus_kw: 0,
    price_per_kwh: 0.15,
    time_blocks: [] as string[]
  })
  
  const [buyForm, setBuyForm] = useState({
    required_energy_kwh: 0,
    max_price_per_kwh: 0.20,
    time_blocks: [] as string[],
    preferred_seller_id: ""
  })

  // Fetch data functions
  const fetchOffers = async () => {
    try {
      const response = await apiClient.getMarketplaceOffers() as any
      if (response.status === "success") {
        setOffers(response.offers || [])
      }
    } catch (err) {
      console.error("Error fetching offers:", err)
      setError("Failed to load offers")
    }
  }

  const fetchRequests = async () => {
    try {
      const response = await apiClient.getMarketplaceRequests() as any
      if (response.status === "success") {
        setRequests(response.requests || [])
      }
    } catch (err) {
      console.error("Error fetching requests:", err)
    }
  }

  const fetchMyTrades = async () => {
    try {
      const response = await apiClient.getMemberTrades(MEMBER_ID) as any
      if (response.status === "success") {
        setMyTrades(response.trades || [])
      }
    } catch (err) {
      console.error("Error fetching trades:", err)
    }
  }

  const fetchMySurplus = async () => {
    try {
      const response = await apiClient.getMemberSurplus(MEMBER_ID) as any
      if (response.surplus) {
        setMySurplus(response.surplus)
      } else if (response.status === "success") {
        setMySurplus(response)
      }
    } catch (err) {
      console.error("Error fetching surplus:", err)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await apiClient.getMarketplaceStats() as any
      if (response.status === "success") {
        setMarketplaceStats(response.statistics)
      }
    } catch (err) {
      console.error("Error fetching stats:", err)
    }
  }

  const fetchUserProfile = async () => {
    try {
      const response = await apiClient.getUserProfile(MEMBER_ID) as any
      if (response.status === "success") {
        // Transform backend response to frontend format
        const profile = response.profile
        setUserProfile({
          id: profile.id,
          name: profile.name,
          role: profile.role as "producer" | "consumer" | "prosumer",
          tier: profile.tier as "bronze" | "silver" | "gold" | "platinum",
          verified: profile.verified,
          rating: profile.rating,
          totalTrades: profile.total_trades,
          successRate: profile.success_rate,
          smartMeterConnected: profile.smart_meter_connected,
          deviceCertification: profile.device_certification
        })
        
        const walletData = response.wallet
        setWallet({
          energyCredits: walletData.energy_credits,
          cashBalance: walletData.cash_balance,
          pendingCredits: walletData.pending_credits,
          pendingCash: walletData.pending_cash
        })
      }
    } catch (err) {
      console.error("Error fetching user profile:", err)
    }
  }

  const handleBuyCredits = async () => {
    const amount = parseFloat(buyCreditsAmount)
    if (isNaN(amount) || amount <= 0) {
      setError("Please enter a valid amount greater than 0")
      return
    }

    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.buyEnergyCredits(MEMBER_ID, amount) as any
      if (response.status === "success") {
        setSuccess(`Successfully purchased ${amount} credits!`)
        setBuyCreditsAmount("")
        setShowBuyCredits(false)
        // Refresh wallet
        await fetchUserProfile()
        setTimeout(() => setSuccess(null), 3000)
      }
    } catch (err: any) {
      setError(err.message || "Failed to buy credits")
    } finally {
      setLoading(false)
    }
  }


  // Load data on mount and when tab changes
  useEffect(() => {
    fetchMyTrades()
    fetchMySurplus()
    fetchStats()
    fetchUserProfile()
    
    if (activeTab === "available-surplus") {
      fetchOffers()
    }
    if (activeTab === "buy-energy") {
      fetchOffers()
      fetchRequests()
    }
  }, [activeTab, MEMBER_ID])

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (activeTab === "my-trades") fetchMyTrades()
      if (activeTab === "available-surplus") fetchOffers()
      if (activeTab === "buy-energy") {
        fetchOffers()
        fetchRequests()
      }
      fetchMySurplus()
      fetchUserProfile()
    }, 30000)
    return () => clearInterval(interval)
  }, [activeTab, MEMBER_ID])

  // Handle create offer (sell energy)
  const handleCreateOffer = async () => {
    setLoading(true)
    setError(null)
    setSuccess(null)
    
    try {
      // Time blocks are ignored by backend - always uses current hour
      const timeBlocks: string[] = [new Date().toISOString()]
      
      const response = await apiClient.createTradeOffer({
        seller_id: MEMBER_ID,
        available_surplus_kw: sellForm.available_surplus_kw,
        price_per_kwh: sellForm.price_per_kwh,
        time_blocks: timeBlocks
      }) as any
      
      if (response.status === "success") {
        setSuccess("Trade offer created successfully!")
        setSellForm({ available_surplus_kw: 0, price_per_kwh: 0.15, time_blocks: [] })
        fetchOffers()
        fetchMySurplus()
      }
    } catch (err: any) {
      setError(err.message || "Failed to create offer")
    } finally {
      setLoading(false)
    }
  }

  // Handle create request (buy energy)
  const handleCreateRequest = async () => {
    setLoading(true)
    setError(null)
    setSuccess(null)
    
    try {
      // Time blocks are ignored by backend - always uses current hour
      const timeBlocks: string[] = [new Date().toISOString()]
      
      const payload: any = {
        buyer_id: MEMBER_ID,
        required_energy_kwh: buyForm.required_energy_kwh,
        max_price_per_kwh: buyForm.max_price_per_kwh,
        time_blocks: timeBlocks
      }
      
      if (buyForm.preferred_seller_id) {
        payload.preferred_seller_id = buyForm.preferred_seller_id
      }
      
      const response = await apiClient.createTradeRequest(payload) as any
      
      if (response.status === "success") {
        setSuccess("Trade request created successfully!")
        setBuyForm({ required_energy_kwh: 0, max_price_per_kwh: 0.20, time_blocks: [], preferred_seller_id: "" })
        fetchRequests()
      }
    } catch (err: any) {
      setError(err.message || "Failed to create request")
    } finally {
      setLoading(false)
    }
  }

  // Handle execute trade (match offer with request)
  const handleExecuteTrade = async (offerId: string, requestId: string, energyKwh: number) => {
    setLoading(true)
    setError(null)
    setSuccess(null)
    
    try {
      const response = await apiClient.executeTrade({
        offer_id: offerId,
        request_id: requestId,
        energy_kwh: energyKwh
      }) as any
      
      if (response.status === "success") {
        setSuccess("Trade executed successfully!")
        fetchMyTrades()
        fetchOffers()
        fetchRequests()
        fetchMySurplus()
      }
    } catch (err: any) {
      setError(err.message || "Failed to execute trade")
    } finally {
      setLoading(false)
    }
  }

  // Handle Buy Now - directly buy from an offer
  const handleBuyNow = async (offer: any) => {
    setLoading(true)
    setError(null)
    setSuccess(null)
    
    try {
      // Time blocks are ignored by backend - always uses current hour
      const timeBlocks: string[] = [new Date().toISOString()]
      
      // Create a request that matches this offer
      const requestPayload: any = {
        buyer_id: MEMBER_ID,
        required_energy_kwh: Math.min(offer.available_surplus_kw, 10), // Buy up to 10 kWh or available amount
        max_price_per_kwh: offer.price_per_kwh + 0.01, // Willing to pay slightly more
        time_blocks: timeBlocks,
        preferred_seller_id: offer.seller_id
      }
      
      // Create the request
      const requestResponse = await apiClient.createTradeRequest(requestPayload) as any
      
      if (requestResponse.status === "success") {
        const requestId = requestResponse.request_id
        
        // Immediately match and execute
        const executeResponse = await apiClient.executeTrade({
          offer_id: offer.offer_id,
          request_id: requestId,
          energy_kwh: requestPayload.required_energy_kwh
        }) as any
        
        if (executeResponse.status === "success") {
          setSuccess(`Successfully bought ${requestPayload.required_energy_kwh} kWh from ${offer.seller_id}!`)
          // Refresh all data
          fetchMyTrades()
          fetchOffers()
          fetchRequests()
          fetchMySurplus()
          
          // Refresh user dashboard data immediately
          // The dashboard should auto-refresh, but we can also trigger a manual refresh
          // by navigating away and back, or the page will auto-refresh
          setTimeout(() => {
            // Try to trigger a refresh of the dashboard if we're on that view
            if (window.location.pathname.includes('user-dashboard') || window.location.hash.includes('user-dashboard')) {
              window.location.reload()
            }
          }, 1500)
        } else {
          setError("Failed to execute trade")
        }
      } else {
        setError("Failed to create buy request")
      }
    } catch (err: any) {
      setError(err.message || "Failed to buy energy")
    } finally {
      setLoading(false)
    }
  }

  // User Profile & Wallet (from MongoDB)
  // Use fetched data or defaults
  const displayProfile: UserProfile = userProfile || {
    id: MEMBER_ID,
    name: `User ${MEMBER_ID}`,
    role: "consumer",
    tier: "bronze",
    verified: false,
    rating: 0.0,
    totalTrades: 0,
    successRate: 0.0,
    smartMeterConnected: false,
    deviceCertification: false
  }

  const displayWallet: Wallet = wallet || {
    energyCredits: 0.0,
    cashBalance: 0.0,
    pendingCredits: 0.0,
    pendingCash: 0.0
  }

  // Dynamic Pricing Data (from MongoDB - calculated from demand/supply)
  const priceData: PriceData = marketplaceStats?.price_24h ? {
    current: marketplaceStats.current_price || marketplaceStats.price_24h.current || 0.15,
    min24h: marketplaceStats.price_24h.min || 0.10,
    max24h: marketplaceStats.price_24h.max || 0.30,
    avg24h: marketplaceStats.price_24h.average || 0.15,
    trend: (() => {
      // Determine trend based on current vs average
      const current = marketplaceStats.current_price || marketplaceStats.price_24h.current || 0.15
      const avg = marketplaceStats.price_24h.average || 0.15
      if (current > avg * 1.05) return "up"
      if (current < avg * 0.95) return "down"
      return "stable"
    })(),
    change24h: (() => {
      // Calculate percentage change from average
      const current = marketplaceStats.current_price || marketplaceStats.price_24h.current || 0.15
      const avg = marketplaceStats.price_24h.average || 0.15
      if (avg === 0) return 0
      return ((current - avg) / avg) * 100
    })()
  } : {
    current: 0.15,
    min24h: 0.10,
    max24h: 0.30,
    avg24h: 0.15,
    trend: "stable",
    change24h: 0
  }

  // Grid Interaction Status (mock data for display)
  const gridStatus = {
    stability: "stable",
    peakDemand: false,
    restrictions: [],
    incentives: marketplaceStats ? [] : ["Peak pricing active: +20% bonus for exports"]
  }

  return (
    <div className="flex-1 overflow-y-auto bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-2">P2P Energy Marketplace</h1>
          <p className="text-muted-foreground">Trade renewable energy directly with your community</p>
        </div>

        {/* User Status & Wallet */}
        <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mb-6">
          <Card className="p-4 bg-card border border-border">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-1">Energy Credits</p>
                <p className="text-xl font-bold text-green-500">{displayWallet.energyCredits.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">+{displayWallet.pendingCredits.toFixed(1)} pending</p>
              </div>
              <div className="flex flex-col gap-1">
                <Zap className="w-8 h-8 text-green-500" />
                <button
                  onClick={() => setShowBuyCredits(!showBuyCredits)}
                  className="text-xs px-2 py-1 bg-green-500/20 text-green-500 rounded hover:bg-green-500/30 transition"
                >
                  Buy
                </button>
              </div>
            </div>
            {showBuyCredits && (
              <div className="mt-3 pt-3 border-t border-border">
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Amount ($)"
                    value={buyCreditsAmount}
                    onChange={(e) => setBuyCreditsAmount(e.target.value)}
                    className="flex-1 px-2 py-1 text-sm bg-background border border-border rounded"
                    min="0"
                    step="0.01"
                  />
                  <button
                    onClick={handleBuyCredits}
                    disabled={loading}
                    className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
                  >
                    Buy
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">$1 = 1 credit</p>
              </div>
            )}
          </Card>
        </div>

        {/* Dynamic Pricing */}
        <Card className="p-6 bg-card border border-border mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-foreground">Dynamic Pricing</h2>
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              <span className="text-sm text-muted-foreground">Live</span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Current Price</p>
              <p className="text-2xl font-bold text-foreground">${priceData.current}/kWh</p>
              <div className="flex items-center justify-center gap-1 mt-1">
                {priceData.trend === "up" && <TrendingUp className="w-4 h-4 text-green-500" />}
                {priceData.trend === "down" && <TrendingDown className="w-4 h-4 text-red-500" />}
                <span className={cn(
                  "text-sm",
                  priceData.trend === "up" && "text-green-500",
                  priceData.trend === "down" && "text-red-500",
                  priceData.trend === "stable" && "text-muted-foreground"
                )}>
                  {priceData.change24h > 0 ? "+" : ""}{priceData.change24h}%
                </span>
              </div>
            </div>
            
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">24h High</p>
              <p className="text-xl font-bold text-green-500">${priceData.max24h}/kWh</p>
            </div>
            
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">24h Low</p>
              <p className="text-xl font-bold text-red-500">${priceData.min24h}/kWh</p>
            </div>
            
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">24h Average</p>
              <p className="text-xl font-bold text-blue-500">${priceData.avg24h}/kWh</p>
            </div>
          </div>
        </Card>

        {/* Grid Status & Alerts */}
        {gridStatus.incentives.length > 0 && (
          <Alert className="mb-6 border-green-500/50 bg-green-500/10">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <span className="font-medium">Grid Incentives Active:</span> {gridStatus.incentives.join(", ")}
            </AlertDescription>
          </Alert>
        )}

        {/* Error/Success Messages */}
        {error && (
          <Alert className="mb-6 border-red-500/50 bg-red-500/10">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {success && (
          <Alert className="mb-6 border-green-500/50 bg-green-500/10">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        {/* Main Marketplace Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="mb-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="my-trades">My Trades</TabsTrigger>
            <TabsTrigger value="available-surplus">Available Surplus</TabsTrigger>
            <TabsTrigger value="buy-energy">Buy Energy</TabsTrigger>
            <TabsTrigger value="sell-energy">Sell Energy</TabsTrigger>
          </TabsList>

          {/* My Trades Tab */}
          <TabsContent value="my-trades" className="space-y-6">
            <Card className="p-6 bg-card border border-border">
              <h2 className="text-xl font-semibold text-foreground mb-4">My Trade History</h2>
              {loading && <p className="text-muted-foreground">Loading...</p>}
              {myTrades.length === 0 && !loading && (
                <p className="text-muted-foreground">No trades yet. Start trading to see your history here.</p>
              )}
              <div className="space-y-4">
                {myTrades.map((trade) => (
                  <div key={trade.transaction_id} className="flex items-center justify-between p-4 bg-background rounded-lg border border-border">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        trade.seller_id === MEMBER_ID ? "bg-green-500/20" : "bg-blue-500/20"
                      }`}>
                        {trade.seller_id === MEMBER_ID ? (
                          <TrendingUp className="w-5 h-5 text-green-500" />
                        ) : (
                          <TrendingDown className="w-5 h-5 text-blue-500" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground">
                            {trade.seller_id === MEMBER_ID ? "Sold" : "Bought"} {trade.energy_kwh} kWh
                          </span>
                          <Badge variant={trade.status === "executed" ? "default" : "secondary"}>
                            {trade.status}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {trade.seller_id === MEMBER_ID ? `To: ${trade.buyer_id}` : `From: ${trade.seller_id}`} • 
                          {new Date(trade.time_block).toLocaleString()}
                        </div>
                        {trade.transaction_hash && (
                          <div className="text-xs text-muted-foreground font-mono">
                            Hash: {trade.transaction_hash.substring(0, 16)}...
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-foreground">
                        ${trade.seller_id === MEMBER_ID ? trade.seller_amount : trade.buyer_amount} USD
                      </p>
                      <p className="text-sm text-muted-foreground">
                        @ ${trade.price_per_kwh}/kWh
                      </p>
                      {trade.service_fee > 0 && (
                        <p className="text-xs text-muted-foreground">
                          Fee: ${trade.service_fee.toFixed(2)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Available Surplus Tab */}
          <TabsContent value="available-surplus" className="space-y-6">
            <Card className="p-6 bg-card border border-border">
              <h2 className="text-xl font-semibold text-foreground mb-4">Available Surplus Energy</h2>
              <p className="text-muted-foreground mb-4">Browse available energy from prosumers in your community</p>
              
              {loading && <p className="text-muted-foreground">Loading offers...</p>}
              {offers.length === 0 && !loading && (
                <p className="text-muted-foreground">No offers available at the moment.</p>
              )}
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {offers.map((offer) => (
                  <Card key={offer.offer_id} className="p-6 bg-card border border-border">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                          <Sun className="w-5 h-5 text-yellow-500" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-foreground">Seller: {offer.seller_id}</h3>
                            <Badge variant="default">Active</Badge>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Created: {new Date(offer.created_at).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Available Surplus</p>
                        <p className="text-lg font-semibold text-foreground">{offer.available_surplus_kw} kW</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Price</p>
                        <p className="text-lg font-semibold text-foreground">${offer.price_per_kwh}/kWh</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Time Blocks</p>
                        <p className="text-sm font-semibold text-foreground">
                          {offer.time_blocks.length} blocks
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Status</p>
                        <p className="text-sm font-semibold text-green-500 capitalize">{offer.status}</p>
                      </div>
                    </div>

                    <div className="text-sm text-muted-foreground mb-4">
                      <p>Next available: {offer.time_blocks[0] ? new Date(offer.time_blocks[0]).toLocaleString() : 'N/A'}</p>
                    </div>
                    
                    {/* Buy Now Button - only show if not my offer */}
                    {offer.seller_id !== MEMBER_ID && offer.status === "active" && (
                      <Button
                        onClick={async () => {
                          await handleBuyNow(offer)
                        }}
                        disabled={loading}
                        className="w-full mt-4"
                        variant="default"
                      >
                        {loading ? "Processing..." : "Buy Now"}
                      </Button>
                    )}
                  </Card>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Buy Energy Tab */}
          <TabsContent value="buy-energy" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Create Buy Request Form */}
              <Card className="p-6 bg-card border border-border">
                <h2 className="text-xl font-semibold text-foreground mb-4">Request Energy</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Create a request to buy energy from prosumers
                </p>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Required Energy (kWh)
                    </label>
                    <Input
                      type="number"
                      step="0.1"
                      min="0"
                      value={buyForm.required_energy_kwh}
                      onChange={(e) => setBuyForm({...buyForm, required_energy_kwh: parseFloat(e.target.value) || 0})}
                      placeholder="e.g., 10.5"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Maximum Price per kWh (USD)
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={buyForm.max_price_per_kwh}
                      onChange={(e) => setBuyForm({...buyForm, max_price_per_kwh: parseFloat(e.target.value) || 0})}
                      placeholder="e.g., 0.20"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Preferred Seller ID (Optional)
                    </label>
                    <Input
                      type="text"
                      value={buyForm.preferred_seller_id}
                      onChange={(e) => setBuyForm({...buyForm, preferred_seller_id: e.target.value})}
                      placeholder="e.g., user_002"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Leave empty for open market matching
                    </p>
                  </div>
                  
                  <Button 
                    onClick={handleCreateRequest} 
                    disabled={loading || buyForm.required_energy_kwh <= 0 || buyForm.max_price_per_kwh <= 0}
                    className="w-full"
                  >
                    {loading ? "Creating..." : "Create Buy Request"}
                  </Button>
                </div>
              </Card>

              {/* Available Offers */}
              <Card className="p-6 bg-card border border-border">
                <h2 className="text-xl font-semibold text-foreground mb-4">Available Offers</h2>
                {offers.length === 0 ? (
                  <p className="text-muted-foreground">No offers available</p>
                ) : (
                  <div className="space-y-4">
                    {offers.map((offer) => (
                      <div key={offer.offer_id} className="p-4 bg-background rounded-lg border border-border">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-medium text-foreground">Seller: {offer.seller_id}</p>
                            <p className="text-sm text-muted-foreground">
                              {offer.available_surplus_kw} kW @ ${offer.price_per_kwh}/kWh
                            </p>
                          </div>
                          <Badge variant="default">{offer.status}</Badge>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => {
                            // Create a request and match immediately if preferred seller matches
                            if (buyForm.preferred_seller_id === offer.seller_id || !buyForm.preferred_seller_id) {
                              // For now, just show info - full matching would require creating request first
                              setBuyForm({...buyForm, preferred_seller_id: offer.seller_id})
                            }
                          }}
                          className="w-full mt-2"
                        >
                          Select This Offer
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </TabsContent>

          {/* Sell Energy Tab */}
          <TabsContent value="sell-energy" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Current Surplus Info */}
              <Card className="p-6 bg-card border border-border">
                <h2 className="text-xl font-semibold text-foreground mb-4">My Current Surplus</h2>
                {mySurplus ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-background rounded-lg">
                      <p className="text-sm text-muted-foreground mb-1">Available Surplus</p>
                      <p className="text-2xl font-bold text-green-500">
                        {mySurplus.available_surplus_kw?.toFixed(2) || 0} kW
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Current Generation</p>
                        <p className="text-lg font-semibold text-foreground">
                          {mySurplus.current_generation_kw?.toFixed(2) || 0} kW
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Current Consumption</p>
                        <p className="text-lg font-semibold text-foreground">
                          {mySurplus.current_consumption_kw?.toFixed(2) || 0} kW
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Net Balance</p>
                      <p className={`text-lg font-semibold ${
                        (mySurplus.net_balance_kw || 0) >= 0 ? 'text-green-500' : 'text-red-500'
                      }`}>
                        {mySurplus.net_balance_kw?.toFixed(2) || 0} kW
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground">Loading surplus data...</p>
                )}
              </Card>

              {/* Create Sell Offer Form */}
              <Card className="p-6 bg-card border border-border">
                <h2 className="text-xl font-semibold text-foreground mb-4">List Surplus for Sale</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Create an offer to sell your surplus energy
                </p>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Available Surplus (kW)
                    </label>
                    <Input
                      type="number"
                      step="0.1"
                      min="0"
                      max={mySurplus?.available_surplus_kw || 0}
                      value={sellForm.available_surplus_kw}
                      onChange={(e) => setSellForm({...sellForm, available_surplus_kw: parseFloat(e.target.value) || 0})}
                      placeholder={`Max: ${mySurplus?.available_surplus_kw?.toFixed(1) || 0} kW`}
                    />
                    {mySurplus && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Available: {mySurplus.available_surplus_kw?.toFixed(2) || 0} kW
                      </p>
                    )}
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-foreground mb-2 block">
                      Price per kWh (USD)
                    </label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={sellForm.price_per_kwh}
                      onChange={(e) => setSellForm({...sellForm, price_per_kwh: parseFloat(e.target.value) || 0})}
                      placeholder="e.g., 0.15"
                    />
                    {marketplaceStats && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Suggested: ${(marketplaceStats.current_price || marketplaceStats.price_24h?.current || 0.15).toFixed(2)}/kWh
                        {marketplaceStats.price_24h && (
                          <span className="ml-2">
                            (24h avg: ${marketplaceStats.price_24h.average.toFixed(2)}/kWh)
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                  
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Time Blocks</p>
                    <p className="text-xs text-muted-foreground">
                      Energy will be available 4-8 hours from now (automatically calculated)
                    </p>
                  </div>
                  
                  <Button 
                    onClick={handleCreateOffer} 
                    disabled={loading || sellForm.available_surplus_kw <= 0 || sellForm.price_per_kwh <= 0}
                    className="w-full"
                  >
                    {loading ? "Creating..." : "Create Sell Offer"}
                  </Button>
                </div>
              </Card>
            </div>

            {/* My Active Offers */}
            <Card className="p-6 bg-card border border-border">
              <h2 className="text-xl font-semibold text-foreground mb-4">My Active Offers</h2>
              {offers.filter(o => o.seller_id === MEMBER_ID).length === 0 ? (
                <p className="text-muted-foreground">No active offers</p>
              ) : (
                <div className="space-y-4">
                  {offers.filter(o => o.seller_id === MEMBER_ID).map((offer) => (
                    <div key={offer.offer_id} className="p-4 bg-background rounded-lg border border-border">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-foreground">
                            {offer.available_surplus_kw} kW @ ${offer.price_per_kwh}/kWh
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Status: {offer.status} • Created: {new Date(offer.created_at).toLocaleString()}
                          </p>
                        </div>
                        <Badge variant={offer.status === "active" ? "default" : "secondary"}>
                          {offer.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}