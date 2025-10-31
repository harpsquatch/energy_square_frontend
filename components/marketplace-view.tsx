"use client"

import { useState } from "react"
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
  DollarSign,
  BarChart3,
  Users,
  AlertTriangle,
  CheckCircle,
  Star,
  Settings,
  History,
  Filter,
  Search,
  RefreshCw,
  Lock,
  Unlock,
  Activity,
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
  const [activeTab, setActiveTab] = useState("marketplace")
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<"all" | "buy" | "sell">("all")
  const [filterSource, setFilterSource] = useState<"all" | "solar" | "wind" | "battery" | "grid">("all")
  const [showCreateListing, setShowCreateListing] = useState(false)
  const [autoRefresh, setAutoRefresh] = useState(true)

  // User Profile & Wallet
  const userProfile: UserProfile = {
    id: "user_001",
    name: "Energy Prosumer",
    role: "prosumer",
    tier: "gold",
    verified: true,
    rating: 4.8,
    totalTrades: 156,
    successRate: 98.5,
    smartMeterConnected: true,
    deviceCertification: true
  }

  const wallet: Wallet = {
    energyCredits: 245.5,
    cashBalance: 1250.75,
    pendingCredits: 12.3,
    pendingCash: 45.20
  }

  // Dynamic Pricing Data
  const priceData: PriceData = {
    current: 0.32,
    min24h: 0.24,
    max24h: 0.38,
    avg24h: 0.31,
    trend: "up",
    change24h: 3.2
  }

  // Energy Listings
  const [listings, setListings] = useState<EnergyListing[]>([
    {
      id: "L001",
      seller: "Solar Farm Alpha",
      sellerId: "SF001",
      amount: 500,
      pricePerKwh: 0.28,
      type: "sell",
      timestamp: "2 min ago",
      expiry: "2 hours",
      status: "active",
      source: "solar",
      verified: true,
      rating: 4.9,
      trades: 1247,
      gridStability: "stable"
    },
    {
      id: "L002",
      seller: "Wind Cluster Beta",
      sellerId: "WC002",
      amount: 300,
      pricePerKwh: 0.26,
      type: "sell",
      timestamp: "5 min ago",
      expiry: "1.5 hours",
      status: "active",
      source: "wind",
      verified: true,
      rating: 4.7,
      trades: 892,
      gridStability: "stable"
    },
    {
      id: "L003",
      seller: "Battery Storage Pro",
      sellerId: "BS003",
      amount: 200,
      pricePerKwh: 0.35,
      type: "sell",
      timestamp: "8 min ago",
      expiry: "3 hours",
      status: "active",
      source: "battery",
      verified: true,
      rating: 4.8,
      trades: 634,
      gridStability: "warning"
    },
    {
      id: "L004",
      seller: "Community Solar",
      sellerId: "CS004",
      amount: 150,
      pricePerKwh: 0.24,
      type: "sell",
      timestamp: "12 min ago",
      expiry: "4 hours",
      status: "active",
      source: "solar",
      verified: true,
      rating: 4.6,
      trades: 445,
      gridStability: "stable"
    },
    {
      id: "L005",
      seller: "Energy Consumer",
      sellerId: "EC005",
      amount: 100,
      pricePerKwh: 0.30,
      type: "buy",
      timestamp: "15 min ago",
      expiry: "2 hours",
      status: "active",
      source: "grid",
      verified: false,
      rating: 4.2,
      trades: 23,
      gridStability: "stable"
    }
  ])

  // Transaction History
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: "T001",
      type: "buy",
      amount: 50,
      pricePerKwh: 0.28,
      total: 14.0,
      timestamp: "2 hours ago",
      counterparty: "Solar Farm Alpha",
      counterpartyId: "SF001",
      status: "completed",
      blockchainHash: "0x1234...5678",
      fees: 0.70,
      tax: 1.40
    },
    {
      id: "T002",
      type: "sell",
      amount: 75,
      pricePerKwh: 0.32,
      total: 24.0,
      timestamp: "1 day ago",
      counterparty: "Wind Cluster Beta",
      counterpartyId: "WC002",
      status: "completed",
      blockchainHash: "0x2345...6789",
      fees: 1.20,
      tax: 2.40
    },
    {
      id: "T003",
      type: "buy",
      amount: 100,
      pricePerKwh: 0.26,
      total: 26.0,
      timestamp: "2 days ago",
      counterparty: "Community Solar",
      counterpartyId: "CS004",
      status: "completed",
      blockchainHash: "0x3456...7890",
      fees: 1.30,
      tax: 2.60
    }
  ])

  // Smart Meter Integration Status
  const smartMeterStatus = {
    connected: true,
    lastSync: "30 seconds ago",
    currentSurplus: 12.4,
    currentDeficit: 0,
    availableForSale: 12.4,
    autoListEnabled: true
  }

  // Grid Interaction Status
  const gridStatus = {
    stability: "stable",
    peakDemand: false,
    restrictions: [],
    incentives: ["Peak pricing active: +20% bonus for exports"]
  }

  const filteredListings = listings.filter(listing => {
    const matchesSearch = listing.seller.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === "all" || listing.type === filterType
    const matchesSource = filterSource === "all" || listing.source === filterSource
    return matchesSearch && matchesType && matchesSource
  })

  const handleCreateListing = (listingData: Partial<EnergyListing>) => {
    const newListing: EnergyListing = {
      id: `L${Date.now()}`,
      seller: userProfile.name,
      sellerId: userProfile.id,
      amount: listingData.amount || 0,
      pricePerKwh: listingData.pricePerKwh || 0,
      type: listingData.type || "sell",
      timestamp: "Just now",
      expiry: "2 hours",
      status: "active",
      source: "solar",
      verified: userProfile.verified,
      rating: userProfile.rating,
      trades: userProfile.totalTrades,
      gridStability: gridStatus.stability as "stable" | "warning" | "critical"
    }
    setListings([newListing, ...listings])
  }

  const handleAcceptListing = (listingId: string) => {
    const listing = listings.find(l => l.id === listingId)
    if (listing) {
      const transaction: Transaction = {
        id: `T${Date.now()}`,
        type: listing.type === "sell" ? "buy" : "sell",
        amount: listing.amount,
        pricePerKwh: listing.pricePerKwh,
        total: listing.amount * listing.pricePerKwh,
        timestamp: "Just now",
        counterparty: listing.seller,
        counterpartyId: listing.sellerId,
        status: "pending",
        fees: (listing.amount * listing.pricePerKwh) * 0.05,
        tax: (listing.amount * listing.pricePerKwh) * 0.10
      }
      setTransactions([transaction, ...transactions])
      setListings(listings.filter(l => l.id !== listingId))
    }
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-4 bg-card border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Energy Credits</p>
                <p className="text-xl font-bold text-green-500">{wallet.energyCredits} kWh</p>
                <p className="text-xs text-muted-foreground">+{wallet.pendingCredits} pending</p>
              </div>
              <Zap className="w-8 h-8 text-green-500" />
            </div>
          </Card>

          <Card className="p-4 bg-card border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Cash Balance</p>
                <p className="text-xl font-bold text-blue-500">${wallet.cashBalance}</p>
                <p className="text-xs text-muted-foreground">+${wallet.pendingCash} pending</p>
              </div>
              <DollarSign className="w-8 h-8 text-blue-500" />
            </div>
          </Card>

          <Card className="p-4 bg-card border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">User Rating</p>
                <p className="text-xl font-bold text-yellow-500">{userProfile.rating}/5.0</p>
                <p className="text-xs text-muted-foreground">{userProfile.totalTrades} trades</p>
              </div>
              <Star className="w-8 h-8 text-yellow-500" />
            </div>
          </Card>

          <Card className="p-4 bg-card border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Smart Meter</p>
                <p className="text-xl font-bold text-purple-500">
                  {smartMeterStatus.connected ? "Connected" : "Disconnected"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {smartMeterStatus.availableForSale} kWh available
                </p>
              </div>
              <Activity className="w-8 h-8 text-purple-500" />
            </div>
          </Card>
        </div>

        {/* Dynamic Pricing */}
        <Card className="p-6 bg-card border border-border mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-foreground">Dynamic Pricing</h2>
            <div className="flex items-center gap-2">
              <RefreshCw className={cn("w-4 h-4", autoRefresh && "animate-spin")} />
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

        {/* Main Marketplace Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="marketplace">Marketplace</TabsTrigger>
            <TabsTrigger value="transactions">Transactions</TabsTrigger>
            <TabsTrigger value="wallet">Wallet</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Marketplace Tab */}
          <TabsContent value="marketplace" className="space-y-6">
            {/* Search & Filters */}
            <Card className="p-4 bg-card border border-border">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search listings..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value as any)}
                    className="px-3 py-2 border border-border rounded-md bg-background"
                  >
                    <option value="all">All Types</option>
                    <option value="buy">Buy Orders</option>
                    <option value="sell">Sell Orders</option>
                  </select>
                  <select
                    value={filterSource}
                    onChange={(e) => setFilterSource(e.target.value as any)}
                    className="px-3 py-2 border border-border rounded-md bg-background"
                  >
                    <option value="all">All Sources</option>
                    <option value="solar">Solar</option>
                    <option value="wind">Wind</option>
                    <option value="battery">Battery</option>
                    <option value="grid">Grid</option>
                  </select>
                  <Button onClick={() => setShowCreateListing(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Listing
                  </Button>
                </div>
              </div>
            </Card>

            {/* Energy Listings */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredListings.map((listing) => (
                <Card key={listing.id} className="p-6 bg-card border border-border">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                        {listing.source === "solar" && <Sun className="w-5 h-5 text-yellow-500" />}
                        {listing.source === "wind" && <Wind className="w-5 h-5 text-blue-500" />}
                        {listing.source === "battery" && <Battery className="w-5 h-5 text-purple-500" />}
                        {listing.source === "grid" && <Globe className="w-5 h-5 text-green-500" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-foreground">{listing.seller}</h3>
                          {listing.verified && <Shield className="w-4 h-4 text-green-500" />}
                          <Badge variant={listing.gridStability === "stable" ? "default" : "destructive"}>
                            {listing.gridStability}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Star className="w-4 h-4 text-yellow-500" />
                          <span>{listing.rating}/5.0</span>
                          <span>•</span>
                          <span>{listing.trades} trades</span>
                          <span>•</span>
                          <span>{listing.timestamp}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Expires in</p>
                      <p className="font-semibold text-foreground">{listing.expiry}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Amount</p>
                      <p className="text-lg font-semibold text-foreground">{listing.amount} kWh</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Price</p>
                      <p className="text-lg font-semibold text-foreground">${listing.pricePerKwh}/kWh</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Value</p>
                      <p className="text-lg font-semibold text-green-500">
                        ${(listing.amount * listing.pricePerKwh).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Source</p>
                      <p className="text-lg font-semibold text-foreground capitalize">{listing.source}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleAcceptListing(listing.id)}
                      className="flex-1"
                      disabled={listing.sellerId === userProfile.id}
                    >
                      <Check className="w-4 h-4 mr-2" />
                      {listing.type === "sell" ? "Buy" : "Sell"}
                    </Button>
                    <Button variant="outline" size="sm">
                      <Settings className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Transactions Tab */}
          <TabsContent value="transactions" className="space-y-6">
            <Card className="p-6 bg-card border border-border">
              <h2 className="text-xl font-semibold text-foreground mb-4">Transaction History</h2>
              <div className="space-y-4">
                {transactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 bg-background rounded-lg border border-border">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center",
                        transaction.type === "buy" ? "bg-blue-500/20" : "bg-green-500/20"
                      )}>
                        {transaction.type === "buy" ? (
                          <TrendingDown className="w-5 h-5 text-blue-500" />
                        ) : (
                          <TrendingUp className="w-5 h-5 text-green-500" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground">
                            {transaction.type === "buy" ? "Bought" : "Sold"} {transaction.amount} kWh
                          </span>
                          <Badge variant={transaction.status === "completed" ? "default" : "secondary"}>
                            {transaction.status}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          From: {transaction.counterparty} • {transaction.timestamp}
                        </div>
                        {transaction.blockchainHash && (
                          <div className="text-xs text-muted-foreground font-mono">
                            Hash: {transaction.blockchainHash}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-foreground">${transaction.total.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">
                        Fees: ${transaction.fees.toFixed(2)} • Tax: ${transaction.tax.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Wallet Tab */}
          <TabsContent value="wallet" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6 bg-card border border-border">
                <h3 className="text-lg font-semibold text-foreground mb-4">Energy Credits</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Available</span>
                    <span className="text-xl font-bold text-green-500">{wallet.energyCredits} kWh</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Pending</span>
                    <span className="text-lg font-semibold text-yellow-500">{wallet.pendingCredits} kWh</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: `${(wallet.energyCredits / (wallet.energyCredits + wallet.pendingCredits)) * 100}%` }}
                    />
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-card border border-border">
                <h3 className="text-lg font-semibold text-foreground mb-4">Cash Balance</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Available</span>
                    <span className="text-xl font-bold text-blue-500">${wallet.cashBalance}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Pending</span>
                    <span className="text-lg font-semibold text-yellow-500">${wallet.pendingCash}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${(wallet.cashBalance / (wallet.cashBalance + wallet.pendingCash)) * 100}%` }}
                    />
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card className="p-6 bg-card border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Smart Meter Integration</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Auto-list surplus energy</p>
                    <p className="text-sm text-muted-foreground">Automatically create sell orders when surplus is available</p>
                  </div>
                  <Switch checked={smartMeterStatus.autoListEnabled} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Grid stability awareness</p>
                    <p className="text-sm text-muted-foreground">Prevent trading during grid instability</p>
                  </div>
                  <Switch checked={true} />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Device certification</p>
                    <p className="text-sm text-muted-foreground">Verified smart meter connection</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {userProfile.deviceCertification ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                    <span className="text-sm">{userProfile.deviceCertification ? "Verified" : "Not Verified"}</span>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}