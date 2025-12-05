"use client"

import { useState, useEffect } from "react"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Switch } from "@/components/ui/switch"
import { 
  TrendingUp, 
  TrendingDown, 
  Zap, 
  Leaf, 
  Battery, 
  AlertTriangle,
  DollarSign,
  Target,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Award,
  Users,
  MessageSquare,
  Settings,
  ExternalLink,
  CheckCircle,
  XCircle,
  Info,
  Loader2,
  RefreshCw
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useUserDashboard } from "@/hooks/use-api-data"
import { apiClient } from "@/lib/api-client"

export function UserDashboardView() {
  const [timeRange, setTimeRange] = useState<"today" | "week" | "month">("today")
  const [demandResponseOptIn, setDemandResponseOptIn] = useState(true)
  
  // Get logged-in user's member_id from localStorage - make it reactive
  const [loggedInMemberId, setLoggedInMemberId] = useState<string>('user_001')
  
  useEffect(() => {
    const getMemberId = () => {
      if (typeof window === 'undefined') return 'user_001'
      const memberId = localStorage.getItem('member_id')
      const userId = localStorage.getItem('user_id')
      const result = memberId || userId || 'user_001'
      console.log('[UserDashboard] Reading member_id from localStorage:', { memberId, userId, result })
      return result
    }
    
    // Set initial value
    const memberId = getMemberId()
    setLoggedInMemberId(memberId)
    console.log('[UserDashboard] Initial member_id set to:', memberId)
    
    // Listen for storage changes (when user logs in/out in another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'member_id' || e.key === 'user_id') {
        const newMemberId = getMemberId()
        console.log('[UserDashboard] Storage changed, updating member_id to:', newMemberId)
        setLoggedInMemberId(newMemberId)
      }
    }
    
    // Also check periodically in case localStorage was updated in same tab
    // Use a ref to track the current value to avoid stale closure
    let currentValue = memberId
    const interval = setInterval(() => {
      const newMemberId = getMemberId()
      if (newMemberId !== currentValue) {
        console.log('[UserDashboard] member_id changed (polling):', newMemberId, 'was:', currentValue)
        currentValue = newMemberId
        setLoggedInMemberId(newMemberId)
      }
    }, 1000) // Check every second
    
    window.addEventListener('storage', handleStorageChange)
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [])
  
  // Fetch user dashboard data from backend for logged-in user
  const { data: userData, loading, error, refresh } = useUserDashboard(
    loggedInMemberId,
    true
  ) as any
  
  // Debug log when member_id changes
  useEffect(() => {
    console.log('[UserDashboard] Fetching data for member_id:', loggedInMemberId)
  }, [loggedInMemberId])

  // 1. Energy Balance (Today) - from backend
  const energyBalance = userData ? {
    produced: userData.produced_kwh_today,
    consumed: userData.consumed_kwh_today,
    net: userData.net_kwh_today,
    currentGeneration: userData.current_generation_kw || 0, // Current solar generation in kW
    currentConsumption: userData.current_consumption_kw || 0, // Current consumption in kW
    flowStatus: (userData.net_kwh_today > 0 ? "producing" : userData.net_kwh_today < 0 ? "importing" : "idle") as "producing" | "storing" | "importing" | "idle",
    flowRate: userData.current_net_balance_kw || Math.abs(userData.net_kwh_today), // Use current flow in kW, fallback to daily total if not available
  } : {
    produced: 0,
    consumed: 0,
    net: 0,
    currentGeneration: 0,
    currentConsumption: 0,
    flowStatus: "idle" as const,
    flowRate: 0,
  }

  // 2. Storage Status - from backend
  const storageStatus = userData ? {
    soc: userData.battery_soc_pct,
    capacity: userData.battery_capacity_kwh,
    available: userData.battery_available_kwh,
    autonomy: userData.battery_capacity_kwh > 0 ? (userData.battery_available_kwh / Math.max(energyBalance.consumed, 1)) : 0,
    chargeSchedule: [
      { time: "2 AM - 6 AM", rate: "0.8 kW", cost: "$0.12/kWh" },
      { time: "2 PM - 4 PM", rate: "1.2 kW", cost: "$0.08/kWh" }
    ]
  } : {
    soc: 0,
    capacity: 0,
    available: 0,
    autonomy: 0,
    chargeSchedule: []
  }

  // 3. Financials - from backend
  const financials = userData ? {
    creditsToday: userData.credits_today,
    creditsTotal: userData.total_credits,
    buyRate: userData.current_rate_eur_kwh,
    sellRate: userData.current_rate_eur_kwh * 0.95, // 5% discount for export
    transactions: (userData.recent_transactions || []).map((tx: any) => ({
      time: new Date(tx.timestamp).toLocaleTimeString(),
      type: tx.type,
      amount: `${tx.amount_kwh.toFixed(2)} kWh`,
      price: `$${tx.total_eur.toFixed(2)}`,
      status: "completed"
    }))
  } : {
    creditsToday: 0,
    creditsTotal: 0,
    buyRate: 0,
    sellRate: 0,
    transactions: []
  }

  // 4. Carbon Offset - from backend
  const carbonOffset = userData ? {
    today: userData.carbon_offset_today_kg,
    thisMonth: userData.carbon_offset_month_kg,
    communityRank: userData.carbon_offset_community_rank,
    totalMembers: 1284 // Could come from config if needed
  } : {
    today: 0,
    thisMonth: 0,
    communityRank: 0,
    totalMembers: 0
  }

  // 5. Participation Metrics - from backend
  const participation = userData ? {
    tier: "Silver", // TODO: derive from contribution tiers if available
    tierProgress: 68, // TODO: calculate from backend data
    rewardsUnlocked: userData.dr_events_participated,
    demandResponseEvents: [
      // TODO: populate from DR service if available
      { id: 1, title: "Peak Load Reduction", time: "3:00 PM - 6:00 PM", reward: `$${userData.dr_total_rewards_eur.toFixed(2)}`, status: "active" as const }
    ]
  } : {
    tier: "Silver",
    tierProgress: 0,
    rewardsUnlocked: 0,
    demandResponseEvents: []
  }

  // 6. System Alerts & Actions - from backend
  const alerts = userData?.user_alerts ? userData.user_alerts.map((alert: any, idx: number) => ({
    id: idx + 1,
    type: alert.type as "warning" | "info" | "success",
    title: alert.severity === "high" ? "Urgent Alert" : alert.type === "warning" ? "Warning" : alert.type === "info" ? "Information" : "Success",
    message: alert.message,
    action: alert.severity === "high" ? "Take Action" : "View Details",
    time: alert.created_at ? new Date(alert.created_at).toLocaleString() : "Recently",
    urgent: alert.severity === "high"
  })) : []

  // 7. Quick Actions
  const quickActions = [
    { label: "Sell Surplus", icon: ArrowUpRight, color: "text-green-500", action: "sell" },
    { label: "Buy Energy", icon: ArrowDownRight, color: "text-blue-500", action: "buy" },
    { label: "View Contract", icon: ExternalLink, color: "text-purple-500", action: "contract" },
    { label: "Contact Support", icon: MessageSquare, color: "text-orange-500", action: "support" },
  ]

  // 8. Community Feed
  const communityFeed = [
    { type: "tip", content: "💡 Tip: Charge your battery during off-peak hours (2-6 AM) for maximum savings", time: "2 hours ago" },
    { type: "leaderboard", content: "🏆 Weekly Leaderboard: You're #12 out of 1,284 members!", time: "4 hours ago" },
    { type: "education", content: "📚 Learn: How demand response programs work and earn rewards", time: "1 day ago" }
  ]


  // Loading state
  if (loading) {
    return (
      <div className="flex-1 overflow-y-auto bg-background p-6">
        <div className="max-w-7xl mx-auto flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-primary" />
            <p className="text-muted-foreground">Loading your dashboard data...</p>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="flex-1 overflow-y-auto bg-background p-6">
        <div className="max-w-7xl mx-auto">
          <Alert className="border-red-500/50 bg-red-500/10">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Error loading dashboard:</strong> {error}
            </AlertDescription>
          </Alert>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">My Dashboard</h1>
              <p className="text-muted-foreground">Your personal energy performance and community participation</p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => refresh()}
                disabled={loading}
              >
                <RefreshCw className={cn("w-4 h-4 mr-2", loading && "animate-spin")} />
                Refresh
              </Button>
              {userData && (
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">{userData.name || 'Member'}</p>
                  <p className="text-xs text-muted-foreground">{loggedInMemberId}</p>
                </div>
              )}
            </div>
          </div>
          {userData && (
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>📍 {userData.location || "Unknown Location"}</span>
              <span>☀️ {userData.solar_capacity_kw?.toFixed(1) || "0"} kW Solar</span>
              <span>🔋 {userData.battery_capacity_kwh?.toFixed(1) || "0"} kWh Battery</span>
            </div>
          )}
        </div>

        {/* 1. Energy Balance (Today) */}
        <Card className="p-6 bg-card border border-border mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-foreground">Energy Balance (Today)</h2>
            <div className="flex items-center gap-2">
              <div className={cn(
                "w-3 h-3 rounded-full",
                energyBalance.flowStatus === "producing" && "bg-green-500 animate-pulse",
                energyBalance.flowStatus === "storing" && "bg-blue-500 animate-pulse",
                energyBalance.flowStatus === "importing" && "bg-orange-500 animate-pulse",
                energyBalance.flowStatus === "idle" && "bg-gray-500"
              )} />
              <span className="text-sm text-muted-foreground capitalize">{energyBalance.flowStatus}</span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Produced Today</p>
              <p className="text-2xl font-bold text-green-500">{energyBalance.produced.toFixed(1)} kWh</p>
              <p className="text-xs text-green-600 mt-1">
                Current: {energyBalance.currentGeneration.toFixed(2)} kW
              </p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Consumed Today</p>
              <p className="text-2xl font-bold text-red-500">{energyBalance.consumed.toFixed(1)} kWh</p>
              <p className="text-xs text-red-600 mt-1">
                Current: {energyBalance.currentConsumption.toFixed(2)} kW
              </p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Net Balance</p>
              <p className={cn(
                "text-2xl font-bold",
                energyBalance.net > 0 ? "text-green-500" : "text-red-500"
              )}>
                {energyBalance.net > 0 ? "+" : ""}{energyBalance.net.toFixed(1)} kWh
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Current flow: {energyBalance.flowRate.toFixed(2)} kW
              </p>
            </div>
          </div>
        </Card>

        {/* Energy Flow Breakdown - P2P & Grid */}
        {userData && (userData.p2p_trades || userData.grid_import_kw > 0) && (
          <Card className="p-6 bg-card border border-border mb-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">Energy Flow Breakdown</h2>
            
            <div className="space-y-4">
              {/* P2P Energy Sources */}
              {userData.p2p_trades?.buying_from && userData.p2p_trades.buying_from.length > 0 && (
                <div className="p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
                  <h3 className="font-semibold text-blue-400 mb-3 flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Buying from P2P Marketplace
                  </h3>
                  <div className="space-y-2">
                    {userData.p2p_trades.buying_from.map((trade: any, idx: number) => {
                      const gridCost = trade.energy_kwh * (userData.grid_import_rate_usd_per_kwh || 0.30)
                      const savings = gridCost - trade.total_cost
                      return (
                        <div key={idx} className="p-3 bg-background/50 rounded border border-blue-500/10">
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <p className="text-sm font-medium text-foreground">
                                From: {trade.seller_id}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {trade.energy_kwh.toFixed(2)} kWh @ ${trade.price_per_kwh.toFixed(3)}/kWh
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-semibold text-blue-400">
                                ${trade.total_cost.toFixed(2)}
                              </p>
                              <p className="text-xs text-muted-foreground">P2P Cost</p>
                            </div>
                          </div>
                          <div className="pt-2 border-t border-blue-500/20 flex items-center justify-between">
                            <div>
                              <p className="text-xs text-muted-foreground">Grid would cost</p>
                              <p className="text-xs font-medium text-orange-400">
                                ${gridCost.toFixed(2)}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-muted-foreground">You saved</p>
                              <p className="text-xs font-semibold text-green-400">
                                ${savings.toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                    <div className="pt-2 border-t border-blue-500/20 mt-2">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-medium text-foreground">Total P2P Energy</p>
                        <p className="text-sm font-semibold text-blue-400">
                          {userData.p2p_bought_kw?.toFixed(2) || 0} kW
                        </p>
                      </div>
                      {userData.p2p_savings_today > 0 && (
                        <div className="flex items-center justify-between pt-2 border-t border-blue-500/20">
                          <p className="text-sm font-medium text-foreground">Total Savings Today</p>
                          <p className="text-sm font-bold text-green-400">
                            ${userData.p2p_savings_today?.toFixed(2) || 0}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
              
              {/* Grid Import */}
              {(userData.grid_import_kw > 0 || userData.p2p_bought_kw > 0) && (
                <div className="p-4 bg-orange-500/10 rounded-lg border border-orange-500/20">
                  <h3 className="font-semibold text-orange-400 mb-3 flex items-center gap-2">
                    <Zap className="w-4 h-4" />
                    Grid Import
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Current Import</p>
                        <p className="text-lg font-semibold text-orange-400">
                          {userData.grid_import_kw.toFixed(2)} kW
                        </p>
                        {userData.p2p_bought_kw > 0 && (
                          <p className="text-xs text-green-400 mt-1">
                            ↓ Reduced by {userData.p2p_bought_kw.toFixed(2)} kW via P2P
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Rate</p>
                        <p className="text-lg font-semibold text-orange-400">
                          ${userData.grid_import_rate_usd_per_kwh?.toFixed(3) || '0.000'}/kWh
                        </p>
                        {userData.p2p_trades?.buying_from?.[0] && (
                          <p className="text-xs text-muted-foreground mt-1">
                            vs P2P: ${userData.p2p_trades.buying_from[0].price_per_kwh.toFixed(3)}/kWh
                          </p>
                        )}
                      </div>
                    </div>
                    {userData.p2p_bought_kw > 0 && (
                      <div className="pt-2 border-t border-orange-500/20">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground">Without P2P, you would import</p>
                            <p className="text-sm font-semibold text-orange-400">
                              {(userData.grid_import_kw + userData.p2p_bought_kw).toFixed(2)} kW
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">Cost without P2P</p>
                            <p className="text-sm font-semibold text-orange-400">
                              ${((userData.grid_import_kw + userData.p2p_bought_kw) * (userData.grid_import_rate_usd_per_kwh || 0.30)).toFixed(2)}
                            </p>
                          </div>
                        </div>
                        {userData.p2p_savings_today > 0 && (
                          <div className="mt-2 pt-2 border-t border-green-500/20 flex items-center justify-between">
                            <p className="text-sm font-medium text-foreground">Total Savings from P2P</p>
                            <p className="text-sm font-bold text-green-400">
                              ${userData.p2p_savings_today.toFixed(2)}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {/* P2P Sales */}
              {userData.p2p_trades?.selling_to && userData.p2p_trades.selling_to.length > 0 && (
                <div className="p-4 bg-green-500/10 rounded-lg border border-green-500/20">
                  <h3 className="font-semibold text-green-400 mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Selling to P2P Marketplace
                  </h3>
                  <div className="space-y-2">
                    {userData.p2p_trades.selling_to.map((trade: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-2 bg-background/50 rounded">
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            To: {trade.buyer_id}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {trade.energy_kwh.toFixed(2)} kWh @ ${trade.price_per_kwh.toFixed(3)}/kWh
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-green-400">
                            ${trade.total_revenue.toFixed(2)}
                          </p>
                          <p className="text-xs text-muted-foreground">Revenue</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* 2. Storage Status */}
        <Card className="p-6 bg-card border border-border mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Storage Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Battery SOC</span>
                <span className="text-lg font-bold text-foreground">{storageStatus.soc}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-3 mb-2">
                <div 
                  className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${storageStatus.soc}%` }}
                />
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Capacity</p>
                  <p className="font-semibold">{storageStatus.capacity} kWh</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Available</p>
                  <p className="font-semibold">{storageStatus.available} kWh</p>
                </div>
              </div>
              <div className="mt-3 p-3 bg-blue-500/10 rounded-lg">
                <p className="text-sm text-blue-600 font-medium">
                  Estimated autonomy: {storageStatus.autonomy} hours
                </p>
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3">Charge Schedule</h3>
              <div className="space-y-2">
                {storageStatus.chargeSchedule.map((schedule, index) => (
                  <div key={index} className="flex justify-between items-center p-2 bg-background rounded">
                    <div>
                      <p className="text-sm font-medium">{schedule.time}</p>
                      <p className="text-xs text-muted-foreground">{schedule.rate}</p>
                    </div>
                    <p className="text-sm text-green-600 font-medium">{schedule.cost}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* 3. Financials */}
        <Card className="p-6 bg-card border border-border mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Financials</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Credits Today</p>
              <p className="text-2xl font-bold text-green-500">${financials.creditsToday}</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Total Credits</p>
              <p className="text-2xl font-bold text-foreground">${financials.creditsTotal}</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Current Rates</p>
              <div className="space-y-1">
                <p className="text-sm text-green-600">Sell: ${financials.sellRate}/kWh</p>
                <p className="text-sm text-blue-600">Buy: ${financials.buyRate}/kWh</p>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">Recent Transactions</h3>
            <div className="space-y-2">
              {financials.transactions.slice(0, 5).map((tx: any, index: number) => (
                <div key={index} className="flex justify-between items-center p-3 bg-background rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      tx.type === "sell" ? "bg-green-500" : "bg-blue-500"
                    )} />
                    <div>
                      <p className="text-sm font-medium capitalize">{tx.type} {tx.amount}</p>
                      <p className="text-xs text-muted-foreground">{tx.time}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{tx.price}</p>
                    <p className="text-xs text-green-600">{tx.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* 4. Carbon Offset */}
        <Card className="p-6 bg-card border border-border mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Carbon Offset</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Today</p>
              <p className="text-2xl font-bold text-green-500">{carbonOffset.today} kg CO₂</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">This Month</p>
              <p className="text-2xl font-bold text-foreground">{carbonOffset.thisMonth} kg CO₂</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Community Rank</p>
              <p className="text-2xl font-bold text-purple-500">#{carbonOffset.communityRank}</p>
              <p className="text-xs text-muted-foreground">of {carbonOffset.totalMembers} members</p>
            </div>
          </div>
        </Card>

        {/* 5. Participation Metrics */}
        <Card className="p-6 bg-card border border-border mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Participation Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">Contribution Tier</p>
                  <p className="text-xl font-bold text-foreground">{participation.tier}</p>
                </div>
                <Badge variant="secondary" className="bg-purple-500/20 text-purple-600">
                  {participation.rewardsUnlocked} rewards unlocked
                </Badge>
              </div>
              <div className="w-full bg-muted rounded-full h-2 mb-2">
                <div 
                  className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${participation.tierProgress}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">{participation.tierProgress}% to next tier</p>
              {userData && (
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">DR Engagement:</span>
                    <span className="font-semibold">{userData.dr_engagement.toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Events Participated:</span>
                    <span className="font-semibold">{userData.dr_events_participated}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Rewards:</span>
                    <span className="font-semibold text-green-600">€{userData.dr_total_rewards_eur.toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3">Demand Response Events</h3>
              <div className="space-y-2">
                {participation.demandResponseEvents.length > 0 ? (
                  participation.demandResponseEvents.map((event) => (
                    <div key={event.id} className="flex justify-between items-center p-3 bg-background rounded-lg">
                      <div>
                        <p className="text-sm font-medium">{event.title}</p>
                        <p className="text-xs text-muted-foreground">{event.time}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-green-600">{event.reward}</p>
                        <Badge variant={event.status === "active" ? "default" : "secondary"}>
                          {event.status}
                        </Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground p-3">No active demand response events</p>
                )}
                <div className="flex items-center justify-between p-2 bg-muted rounded">
                  <span className="text-sm">Opt-in to demand response</span>
                  <Switch 
                    checked={demandResponseOptIn} 
                    onCheckedChange={setDemandResponseOptIn}
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* 6. System Alerts & Actions */}
        <Card className="p-6 bg-card border border-border mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">System Alerts & Actions</h2>
          <div className="space-y-3">
            {alerts.length > 0 ? (
              alerts.map((alert: any) => (
                <Alert key={alert.id} className={cn(
                  alert.type === "warning" && "border-yellow-500/50 bg-yellow-500/10",
                  alert.type === "info" && "border-blue-500/50 bg-blue-500/10",
                  alert.type === "success" && "border-green-500/50 bg-green-500/10",
                  alert.urgent && "ring-2 ring-red-500/20"
                )}>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{alert.title}</p>
                      <p className="text-sm text-muted-foreground">{alert.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">{alert.time}</p>
                    </div>
                    <Button size="sm" variant="outline">
                      {alert.action}
                    </Button>
                  </AlertDescription>
                </Alert>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center p-4">No alerts at this time</p>
            )}
          </div>
        </Card>

        {/* 7. Quick Actions */}
        <Card className="p-6 bg-card border border-border mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action, index) => {
              const Icon = action.icon
              return (
                <Button
                  key={index}
                  variant="outline"
                  className="h-20 flex flex-col gap-2 hover:bg-accent/10"
                >
                  <Icon className={cn("w-5 h-5", action.color)} />
                  <span className="text-sm">{action.label}</span>
                </Button>
              )
            })}
          </div>
        </Card>

        {/* 8. Community Feed */}
        <Card className="p-6 bg-card border border-border">
          <h2 className="text-xl font-semibold text-foreground mb-4">Community Feed</h2>
          <div className="space-y-3">
            {communityFeed.map((item, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-background rounded-lg">
                <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                  {item.type === "tip" && <Info className="w-4 h-4 text-blue-500" />}
                  {item.type === "leaderboard" && <Award className="w-4 h-4 text-yellow-500" />}
                  {item.type === "education" && <MessageSquare className="w-4 h-4 text-purple-500" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm">{item.content}</p>
                  <p className="text-xs text-muted-foreground mt-1">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
