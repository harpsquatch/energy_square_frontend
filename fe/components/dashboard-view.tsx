"use client"

import { useState } from "react"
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
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { 
  TrendingUp, 
  TrendingDown, 
  Zap, 
  Leaf, 
  Users, 
  Battery,
  Activity,
  AlertTriangle,
  Award,
  DollarSign,
  BarChart3,
  Globe,
  Shield,
  Clock,
  Target,
  MessageSquare,
  CheckCircle,
  XCircle,
  Info,
  RefreshCw,
  Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useCommunityDashboardData, useEnergyTrends, useDemandResponse, useGridTelemetry } from "@/hooks/use-api-data"

export function DashboardView() {
  const [timeRange, setTimeRange] = useState<"24h" | "7d" | "30d">("24h")

  // Fetch data from backend API
  const { data: communityData, loading: communityLoading, error: communityError, refresh: refreshCommunity } = useCommunityDashboardData()
  const daysForRange = timeRange === "24h" ? 1 : timeRange === "7d" ? 7 : 30
  const { data: energyTrends, loading: trendsLoading, error: trendsError } = useEnergyTrends(daysForRange)
  const { data: drData } = useDemandResponse() as any
  const { data: telemetry } = useGridTelemetry() as any

  // Loading state
  const isLoading = communityLoading || trendsLoading
  const hasError = communityError || trendsError

  // Refresh all data
  const refreshAllData = async () => {
    await refreshCommunity()
  }

  // Transform API data to match component expectations
  const energyFlow = communityData ? {
    current: {
      generation: Math.round(communityData.total_energy_flow.generation.live), // kW
      consumption: Math.round(communityData.total_energy_flow.consumption.live), // kW
      net: Math.round(communityData.total_energy_flow.net), // kW surplus/deficit
      gridImport: Math.round(communityData.total_energy_flow.source_breakdown.grid), // kW
      gridExport: Math.round(Math.max(0, communityData.total_energy_flow.net)), // kW
    },
    daily: {
      generation: Math.round(communityData.total_energy_flow.generation.history_24h), // kWh
      consumption: Math.round(communityData.total_energy_flow.consumption.history_24h), // kWh
      net: Math.round(communityData.total_energy_flow.net), // kWh surplus
    }
  } : {
    current: { generation: 0, consumption: 0, net: 0, gridImport: 0, gridExport: 0 },
    daily: { generation: 0, consumption: 0, net: 0 }
  }

  // Transform energy trends data for charts
  const energyFlowData = energyTrends && Array.isArray(energyTrends) ? energyTrends.map((trend: any) => {
    const d = new Date(trend.date)
    const label = timeRange === "24h"
      ? `${d.getHours().toString().padStart(2, '0')}:00`
      : `${d.getMonth()+1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:00`
    return {
      time: label,
      generation: Math.round(trend.produced),
      consumption: Math.round(trend.consumed),
      net: Math.round(trend.produced - trend.consumed)
    }
  }) : [
    { time: "00:00", generation: 0, consumption: 0, net: 0 },
    { time: "04:00", generation: 0, consumption: 0, net: 0 },
    { time: "08:00", generation: 0, consumption: 0, net: 0 },
    { time: "12:00", generation: 0, consumption: 0, net: 0 },
    { time: "16:00", generation: 0, consumption: 0, net: 0 },
    { time: "20:00", generation: 0, consumption: 0, net: 0 },
    { time: "24:00", generation: 0, consumption: 0, net: 0 },
  ]

  // Calculate source breakdown percentages based on current power values (community: solar + grid only)
  const sourceBreakdown = communityData ? (() => {
    const sourceData = communityData.total_energy_flow.source_breakdown
    const solar = Number(sourceData.solar || 0)
    const grid = Number(sourceData.grid || 0)
    const totalPower = solar + grid

    if (totalPower === 0) {
      return [
        { name: "Solar", value: 50, color: "#fbbf24", capacity: "0 kW" },
        { name: "Grid", value: 50, color: "#34d399", capacity: "0 kW" }
      ]
    }

    return [
      { 
        name: "Solar", 
        value: Math.round((solar / totalPower) * 100), 
        color: "#fbbf24", 
        capacity: `${solar.toFixed(1)} kW` 
      },
      { 
        name: "Grid", 
        value: Math.round((grid / totalPower) * 100), 
        color: "#34d399", 
        capacity: `${grid.toFixed(1)} kW` 
      }
    ]
  })() : [
    { name: "Solar", value: 0, color: "#fbbf24", capacity: "0 kW" },
    { name: "Grid", value: 0, color: "#34d399", capacity: "0 kW" }
  ]

  // 2. Storage Network Overview (community level: hidden when not provided)
  const hasStorage = Boolean(communityData && communityData.storage_network && Object.keys(communityData.storage_network).length > 0)
  const storageNetwork = hasStorage && communityData ? {
    totalCapacity: (communityData.storage_network.total_capacity || 0) / 1000, // Convert to MWh
    currentSOC: Math.round(communityData.storage_network.aggregate_soc || 0), // %
    availableEnergy: ((communityData.storage_network.total_capacity || 0) * (communityData.storage_network.aggregate_soc || 0) / 100) / 1000, // MWh
    distribution: [
      { node: "North Cluster", capacity: ((communityData.storage_network.distribution?.north || 0) / 1000), soc: Math.round((communityData.storage_network.aggregate_soc || 0) * 1.1), status: "healthy" },
      { node: "South Cluster", capacity: ((communityData.storage_network.distribution?.south || 0) / 1000), soc: Math.round((communityData.storage_network.aggregate_soc || 0) * 0.9), status: "healthy" },
      { node: "Center Cluster", capacity: ((communityData.storage_network.distribution?.center || 0) / 1000), soc: Math.round((communityData.storage_network.aggregate_soc || 0) * 0.7), status: (communityData.storage_network.aggregate_soc || 0) < 50 ? "warning" : "healthy" },
    ],
    criticalAlerts: communityData.storage_network.critical_alerts || []
  } : null

  // 3. Grid Interaction
  const gridMetrics = communityData ? {
    stabilityIndex: Math.round(communityData.grid_interaction.stability_index * 100), // %
    importRate: communityData.grid_interaction.import_rate, // $/kWh
    exportRate: communityData.grid_interaction.export_rate, // $/kWh
    outageZones: communityData.grid_interaction.outage_zones || [],
    gridHealth: communityData.grid_interaction.stability_index > 0.9 ? "excellent" : "good"
  } : {
    stabilityIndex: 0,
    importRate: 0,
    exportRate: 0,
    outageZones: [],
    gridHealth: "unknown"
  }

  // Demand Response metrics (aggregates, signals, recommendations)
  const drAggGen = Math.round(drData?.aggregate_generation_kw || 0)
  const drAggCons = Math.round(drData?.aggregate_consumption_kw || 0)
  const drNet = Math.round(drData?.net_balance_kw || 0)
  const drPotential = Math.round(drData?.aggregate_potential_shed_kw || 0)
  const drPrice = drData?.price_signal_eur_kwh ? Number(drData.price_signal_eur_kwh).toFixed(3) : "0.000"
  const drAlerts: string[] = Array.isArray(drData?.alerts) ? drData.alerts : []
  const drRecs: string[] = Array.isArray(drData?.recommendations) ? drData.recommendations : []

  // 4. Participation Summary
  const participation = communityData ? {
    activeMembers: communityData.participation_summary.active_members,
    tierDistribution: [
      { tier: "Gold", count: Math.round(communityData.participation_summary.active_members * communityData.participation_summary.contribution_tiers.gold), percentage: Math.round(communityData.participation_summary.contribution_tiers.gold * 100) },
      { tier: "Silver", count: Math.round(communityData.participation_summary.active_members * communityData.participation_summary.contribution_tiers.silver), percentage: Math.round(communityData.participation_summary.contribution_tiers.silver * 100) },
      { tier: "Bronze", count: Math.round(communityData.participation_summary.active_members * communityData.participation_summary.contribution_tiers.bronze), percentage: Math.round(communityData.participation_summary.contribution_tiers.bronze * 100) },
    ],
    demandResponse: {
      currentEngagement: Math.round((drData?.engagement || 0) * 100), // % from DR service
      historicalAverage: Math.round((drData?.engagement || 0) * 100), // placeholder until history available
      activeEvents: Array.isArray(drData?.active_events) ? drData.active_events.length : 0,
      totalParticipants: Math.round(communityData.participation_summary.active_members * (drData?.engagement || 0))
    }
  } : {
    activeMembers: 0,
    tierDistribution: [],
    demandResponse: { currentEngagement: 0, historicalAverage: 0, activeEvents: 0, totalParticipants: 0 }
  }

  // 5. Carbon Metrics
  const carbonMetrics = communityData ? {
    todayOffset: Math.round(communityData.carbon_metrics.total_offset_kg), // kg CO₂
    cumulativeOffset: Math.round(communityData.carbon_metrics.cumulative_offset_kg || 0), // kg CO₂ over 30 days
    baselineComparison: Math.round(communityData.carbon_metrics.baseline_comparison * 100), // % reduction vs fossil grid
    communityRank: communityData.carbon_metrics.regional_rank, // in regional rankings
  } : {
    todayOffset: 0,
    cumulativeOffset: 0,
    baselineComparison: 0,
    communityRank: 0
  }

  // 6. Marketplace Activity (using community data instead)
  const marketplace = communityData ? {
    volumeTraded: Math.round(communityData.marketplace_activity.volume_traded_kwh), // kWh today
    currencyVolume: Math.round(communityData.marketplace_activity.volume_traded_currency), // $ today
    tradesCount: communityData.marketplace_activity.number_of_trades || 0,
    priceRange: { 
      min: 0.15, // Default price range
      max: 0.35, 
      current: 0.25 
    },
    topTraders: (communityData.marketplace_activity.top_traders || []).map((trader: any, index: number) => ({
      id: trader.name,
      volume: Math.round(trader.volume),
      trades: Math.round(trader.volume / 50), // Estimate trades
      rank: trader.rank
    }))
  } : {
    volumeTraded: 0,
    currencyVolume: 0,
    tradesCount: 0,
    priceRange: { min: 0, max: 0, current: 0 },
    topTraders: []
  }

  // 7. Alerts & System Notices
  const systemAlerts = communityData ? communityData.alerts_system_notices.map((alert, index) => ({
    id: index + 1,
    type: alert.type === "warning" ? "warning" as const : alert.type === "info" ? "info" as const : "success" as const,
    title: alert.type === "warning" ? "System Warning" : alert.type === "info" ? "System Notice" : "System Status",
    message: alert.message,
    severity: alert.severity,
    time: "Just now",
    action: alert.severity === "high" ? "Immediate action required" : "Monitor closely"
  })) : []

  // 8. Leaderboards
  const leaderboards = communityData ? {
    topProducers: communityData.leaderboards.top_producers.map(producer => ({
      rank: producer.rank,
      name: producer.name,
      generation: producer.production,
      type: "Solar Farm" // This would come from device type data
    })),
    mostEfficient: communityData.leaderboards.most_efficient.map(user => ({
      rank: user.rank,
      name: user.name,
      efficiency: Math.round(user.efficiency * 100),
      savings: Math.round(user.efficiency * 15) // Estimate savings percentage
    })),
    carbonLeaders: communityData.leaderboards.carbon_offsetters.map(leader => ({
      rank: leader.rank,
      name: leader.name,
      offset: leader.offset,
      reduction: Math.round(leader.offset / 20) // Estimate reduction percentage
    }))
  } : {
    topProducers: [],
    mostEfficient: [],
    carbonLeaders: []
  }

  // 9. Community Sentiment
  const communitySentiment = {
    activePolls: [
      { id: 1, question: "Should we expand solar capacity?", votes: 892, total: 1284, status: "active" },
      { id: 2, question: "New battery storage locations?", votes: 456, total: 1284, status: "active" }
    ],
    issueReports: [
      { id: 1, type: "infrastructure", description: "Grid connection issue in North Zone", status: "investigating", votes: 23 },
      { id: 2, type: "pricing", description: "Energy price volatility concerns", status: "addressed", votes: 45 }
    ]
  }

  return (
    <div className="flex-1 overflow-y-auto bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Community Energy Operations</h1>
              <p className="text-muted-foreground">System health, resource flow, and operational coordination</p>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                onClick={refreshAllData} 
                disabled={isLoading}
                variant="outline" 
                size="sm"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                Refresh Data
              </Button>
            </div>
          </div>
          
          {/* Error Display */}
          {hasError && (
            <Alert className="mt-4 border-red-500/50 bg-red-500/10">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Data Loading Error:</strong> {communityError || trendsError}
                <br />
                <span className="text-sm text-muted-foreground">
                  Some data may not be available. Click "Refresh Data" to retry.
                </span>
              </AlertDescription>
            </Alert>
          )}
          
          {/* Loading Indicator */}
          {isLoading && (
            <Alert className="mt-4 border-blue-500/50 bg-blue-500/10">
              <Loader2 className="h-4 w-4 animate-spin" />
              <AlertDescription>
                Loading real-time energy data from backend...
              </AlertDescription>
            </Alert>
          )}
        </div>

        {/* 1. Total Energy Flow */}
        <Card className="p-6 bg-card border border-border mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-foreground">Total Energy Flow</h2>
              <p className="text-xs text-muted-foreground mt-1">
                📊 Real-time data from Italian energy market & rooftop solar plants
              </p>
            </div>
            <div className="flex gap-1">
              {(["24h", "7d", "30d"] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={cn(
                    "px-3 py-1 text-sm rounded",
                    timeRange === range 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {range}
                </button>
              ))}
              </div>
              </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Current Generation</p>
              <p className="text-2xl font-bold text-green-500">{energyFlow.current.generation} kW</p>
              <p className="text-xs text-muted-foreground">Live</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Current Consumption</p>
              <p className="text-2xl font-bold text-blue-500">{energyFlow.current.consumption} kW</p>
              <p className="text-xs text-muted-foreground">Live</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Net Balance</p>
              <p className={cn(
                "text-2xl font-bold",
                energyFlow.current.net > 0 ? "text-green-500" : "text-red-500"
              )}>
                {energyFlow.current.net > 0 ? "+" : ""}{energyFlow.current.net} kW
              </p>
              <p className="text-xs text-muted-foreground">Surplus</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Grid Export</p>
              <p className="text-2xl font-bold text-purple-500">{energyFlow.current.gridExport} kW</p>
              <p className="text-xs text-muted-foreground">To grid</p>
            </div>
        </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3">Energy Flow ({timeRange})</h3>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={energyFlowData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis stroke="var(--color-muted-foreground)" />
                <YAxis stroke="var(--color-muted-foreground)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--color-card)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "8px",
                  }}
                />
                  <Area type="monotone" dataKey="generation" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="consumption" stackId="2" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} />
                </AreaChart>
            </ResponsiveContainer>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3">Energy Source Breakdown</h3>
              <p className="text-xs text-muted-foreground mb-2">Rooftop Solar Community</p>
              <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                    data={sourceBreakdown}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(props: any) => props.value > 0 ? `${props.name} ${props.value}%` : ''}
                    outerRadius={60}
                  fill="#8884d8"
                  dataKey="value"
                >
                    {sourceBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--color-card)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "8px",
                  }}
                  formatter={(value: any, name: any, props: any) => [
                    `${value}% (${props.payload.capacity})`,
                    props.payload.name
                  ]}
                />
                <Legend 
                  verticalAlign="bottom" 
                  height={36}
                  formatter={(value, entry) => (
                    <span style={{ color: entry.color, fontSize: '12px' }}>
                      {value}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
            </div>
          </div>
        </Card>

        {/* 2. Storage Network Overview */}
        {hasStorage && storageNetwork && (
        <Card className="p-6 bg-card border border-border mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Storage Network Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Total Capacity</p>
              <p className="text-2xl font-bold text-foreground">{storageNetwork.totalCapacity} MWh</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Current SOC</p>
              <p className="text-2xl font-bold text-blue-500">{storageNetwork.currentSOC}%</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Available Energy</p>
              <p className="text-2xl font-bold text-green-500">{storageNetwork.availableEnergy} MWh</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3">Node Distribution</h3>
              <div className="space-y-3">
                {storageNetwork.distribution.map((node, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-background rounded-lg">
                    <div>
                      <p className="text-sm font-medium">{node.node}</p>
                      <p className="text-xs text-muted-foreground">{node.capacity} MWh</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{node.soc}%</p>
                      <Badge variant={node.status === "healthy" ? "default" : "destructive"}>
                        {node.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3">Critical Alerts</h3>
              <div className="space-y-2">
                {storageNetwork.criticalAlerts.map((alert, index) => (
                  <Alert key={index} className={cn(
                    alert.level === "warning" && "border-yellow-500/50 bg-yellow-500/10",
                    alert.level === "info" && "border-blue-500/50 bg-blue-500/10"
                  )}>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <span className="font-medium">{alert.node}: {alert.issue}</span>
                    </AlertDescription>
                  </Alert>
                ))}
              </div>
            </div>
          </div>
        </Card>
        )}

        {/* 3. Grid Interaction */}
        <Card className="p-6 bg-card border border-border mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Grid Interaction</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Stability Index</p>
              <p className="text-2xl font-bold text-green-500">{gridMetrics.stabilityIndex}%</p>
              <p className="text-xs text-green-600">{gridMetrics.gridHealth}</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Import Rate</p>
              <p className="text-2xl font-bold text-blue-500">${gridMetrics.importRate}/kWh</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Export Rate</p>
              <p className="text-2xl font-bold text-green-500">${gridMetrics.exportRate}/kWh</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Outage Zones</p>
              <p className="text-2xl font-bold text-foreground">{gridMetrics.outageZones.length}</p>
              <p className="text-xs text-green-600">None active</p>
            </div>
          </div>
        </Card>

        {/* 4. Participation Summary */}
        <Card className="p-6 bg-card border border-border mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Participation Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">Active Members</p>
                  <p className="text-2xl font-bold text-foreground">{participation.activeMembers.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Demand Response</p>
                  <p className="text-lg font-bold text-blue-500">{participation.demandResponse.currentEngagement}%</p>
                </div>
              </div>
              
              <h3 className="text-sm font-medium text-foreground mb-3">Tier Distribution</h3>
              <div className="space-y-2">
                {participation.tierDistribution.map((tier, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "w-3 h-3 rounded-full",
                        tier.tier === "Gold" && "bg-yellow-500",
                        tier.tier === "Silver" && "bg-gray-400",
                        tier.tier === "Bronze" && "bg-orange-500"
                      )} />
                      <span className="text-sm">{tier.tier}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{tier.count}</p>
                      <p className="text-xs text-muted-foreground">{tier.percentage}%</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3">Demand Response Events</h3>
              <div className="space-y-3">
                <div className="p-3 bg-background rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Active Events</span>
                    <Badge variant="default">{participation.demandResponse.activeEvents}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Participants</span>
                    <span className="text-sm font-semibold">{participation.demandResponse.totalParticipants}</span>
                  </div>
                </div>
                <div className="p-3 bg-background rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Historical Average</span>
                    <span className="text-sm font-semibold">{participation.demandResponse.historicalAverage}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Grid Telemetry */}
        <Card className="p-6 bg-card border border-border mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Grid Telemetry</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Frequency</p>
              <p className="text-2xl font-bold">{telemetry?.frequency_hz?.toFixed(2) ?? '—'} Hz</p>
              <p className="text-xs text-muted-foreground">Nominal: 50.00 Hz</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Voltage</p>
              <p className="text-2xl font-bold">{telemetry?.voltage_v?.toFixed(1) ?? '—'} V</p>
              <p className="text-xs text-muted-foreground">Nominal: 230 V</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Grid Load</p>
              <p className="text-2xl font-bold">{telemetry?.load_pct != null ? `${Math.round(telemetry.load_pct)}%` : '—'}</p>
              <p className="text-xs text-muted-foreground">Capacity utilization</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Renewable %</p>
              <p className="text-2xl font-bold text-green-500">{telemetry?.renewable_pct != null ? `${Math.round(telemetry.renewable_pct)}%` : '—'}</p>
              <p className="text-xs text-muted-foreground">Of total supply</p>
            </div>
          </div>
        </Card>

        {/* Demand Response */}
        <Card className="p-6 bg-card border border-border mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Demand Response</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-4">
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Aggregate Generation</p>
              <p className="text-2xl font-bold text-green-500">{drAggGen} kW</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Aggregate Consumption</p>
              <p className="text-2xl font-bold text-blue-500">{drAggCons} kW</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Net Balance</p>
              <p className={cn("text-2xl font-bold", drNet >= 0 ? "text-green-500" : "text-red-500")}>{drNet} kW</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Potential Shed</p>
              <p className="text-2xl font-bold text-orange-500">{drPotential} kW</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 bg-background rounded-lg border border-border">
              <p className="text-sm text-muted-foreground mb-2">Price Signal</p>
              <p className="text-xl font-semibold">€{drPrice}/kWh</p>
            </div>
            <div className="p-4 bg-background rounded-lg border border-border">
              <p className="text-sm text-muted-foreground mb-2">Recommendations</p>
              <ul className="list-disc ml-5 text-sm space-y-1">
                {(drRecs.length ? drRecs : ["No recommendations at this time."]).map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
          {drAlerts.length > 0 && (
            <div className="mt-4 space-y-2">
              {drAlerts.map((msg, i) => (
                <Alert key={i} className="border-yellow-500/50 bg-yellow-500/10">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{msg}</AlertDescription>
                </Alert>
              ))}
            </div>
          )}
        </Card>

        {/* 5. Carbon Metrics */}
        <Card className="p-6 bg-card border border-border mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Carbon Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Today's Offset</p>
              <p className="text-2xl font-bold text-green-500">{carbonMetrics.todayOffset.toLocaleString()} kg CO₂</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Cumulative Offset</p>
              <p className="text-2xl font-bold text-foreground">{carbonMetrics.cumulativeOffset.toLocaleString()} kg CO₂</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">vs Fossil Grid</p>
              <p className="text-2xl font-bold text-green-500">{carbonMetrics.baselineComparison}% reduction</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Regional Rank</p>
              <p className="text-2xl font-bold text-purple-500">#{carbonMetrics.communityRank}</p>
            </div>
          </div>
          </Card>

        {/* 6. Marketplace Activity */}
        <Card className="p-6 bg-card border border-border mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Marketplace Activity</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Volume Traded</p>
              <p className="text-2xl font-bold text-blue-500">{marketplace.volumeTraded} kWh</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Currency Volume</p>
              <p className="text-2xl font-bold text-green-500">${marketplace.currencyVolume.toLocaleString()}</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Trades Count</p>
              <p className="text-2xl font-bold text-foreground">{marketplace.tradesCount}</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Current Price</p>
              <p className="text-2xl font-bold text-purple-500">${marketplace.priceRange.current}/kWh</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3">Price Range</h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center p-2 bg-background rounded">
                  <span className="text-sm">Min Price</span>
                  <span className="text-sm font-semibold">${marketplace.priceRange.min}/kWh</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-background rounded">
                  <span className="text-sm">Max Price</span>
                  <span className="text-sm font-semibold">${marketplace.priceRange.max}/kWh</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-background rounded">
                  <span className="text-sm">Current Price</span>
                  <span className="text-sm font-semibold text-green-600">${marketplace.priceRange.current}/kWh</span>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3">Top Active Traders</h3>
              <div className="space-y-2">
                {marketplace.topTraders.map((trader, index) => (
                  <div key={index} className="flex justify-between items-center p-2 bg-background rounded">
                    <div>
                      <p className="text-sm font-medium">{trader.id}</p>
                      <p className="text-xs text-muted-foreground">{trader.trades} trades</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{trader.volume} kWh</p>
                      <p className="text-xs text-muted-foreground">#{trader.rank}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          </Card>

        {/* 7. Alerts & System Notices */}
        <Card className="p-6 bg-card border border-border mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Alerts & System Notices</h2>
            <div className="space-y-3">
            {systemAlerts.map((alert) => (
              <Alert key={alert.id} className={cn(
                alert.type === "warning" && "border-yellow-500/50 bg-yellow-500/10",
                alert.type === "info" && "border-blue-500/50 bg-blue-500/10",
                alert.type === "success" && "border-green-500/50 bg-green-500/10",
                alert.severity === "high" && "ring-2 ring-red-500/20"
              )}>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{alert.title}</p>
                    <p className="text-sm text-muted-foreground">{alert.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{alert.time}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant={alert.severity === "high" ? "destructive" : "secondary"}>
                      {alert.severity}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">{alert.action}</p>
                  </div>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        </Card>

        {/* 8. Leaderboards */}
        <Card className="p-6 bg-card border border-border mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Leaderboards</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3">Top Producers</h3>
              <div className="space-y-2">
                {leaderboards.topProducers.map((producer, index) => (
                  <div key={index} className="flex justify-between items-center p-2 bg-background rounded">
                    <div>
                      <p className="text-sm font-medium">{producer.name}</p>
                      <p className="text-xs text-muted-foreground">{producer.type}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{producer.generation.toLocaleString()} kWh</p>
                      <p className="text-xs text-muted-foreground">#{producer.rank}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3">Most Efficient</h3>
              <div className="space-y-2">
                {leaderboards.mostEfficient.map((user, index) => (
                  <div key={index} className="flex justify-between items-center p-2 bg-background rounded">
                    <div>
                      <p className="text-sm font-medium">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.efficiency}% efficiency</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{user.savings}% savings</p>
                      <p className="text-xs text-muted-foreground">#{user.rank}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3">Carbon Leaders</h3>
              <div className="space-y-2">
                {leaderboards.carbonLeaders.map((leader, index) => (
                  <div key={index} className="flex justify-between items-center p-2 bg-background rounded">
                    <div>
                      <p className="text-sm font-medium">{leader.name}</p>
                      <p className="text-xs text-muted-foreground">{leader.offset} kg CO₂</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{leader.reduction}% reduction</p>
                      <p className="text-xs text-muted-foreground">#{leader.rank}</p>
                    </div>
                </div>
              ))}
              </div>
            </div>
            </div>
          </Card>

        {/* 9. Community Sentiment */}
        <Card className="p-6 bg-card border border-border">
          <h2 className="text-xl font-semibold text-foreground mb-4">Community Sentiment</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3">Active Polls</h3>
              <div className="space-y-3">
                {communitySentiment.activePolls.map((poll, index) => (
                  <div key={index} className="p-3 bg-background rounded-lg">
                    <p className="text-sm font-medium mb-2">{poll.question}</p>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full"
                            style={{ width: `${(poll.votes / poll.total) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">{poll.votes}/{poll.total}</span>
                      </div>
                      <Badge variant="default">{poll.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3">Issue Reports</h3>
              <div className="space-y-3">
                {communitySentiment.issueReports.map((issue, index) => (
                  <div key={index} className="p-3 bg-background rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <p className="text-sm font-medium">{issue.description}</p>
                      <Badge variant={issue.status === "addressed" ? "default" : "secondary"}>
                        {issue.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-muted-foreground capitalize">{issue.type}</span>
                      <span className="text-xs text-muted-foreground">{issue.votes} votes</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
        </div>
        </Card>
      </div>
    </div>
  )
}
