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
import { useCommunityDashboardData, useModelStatus } from "@/hooks/use-api-data"

export function DashboardView() {
  const [timeRange, setTimeRange] = useState<"24h" | "7d" | "30d">("24h")

  // Fetch data from backend API - single call gets all CSV data
  const daysForRange = timeRange === "24h" ? 1 : timeRange === "7d" ? 7 : 30
  const { data: communityData, loading: communityLoading, error: communityError, refresh: refreshCommunity } = useCommunityDashboardData(daysForRange)
  
  // Fetch model status to check for configuration warnings
  const { data: modelStatusData } = useModelStatus()

  // Loading state
  const isLoading = communityLoading
  const hasError = communityError
  
  // Check if model is using defaults
  const modelStatus = modelStatusData?.model_status
  const hasDefaults = modelStatus?.configuration?.summary?.using_defaults > 0
  const defaultSettings = modelStatus?.configuration?.values ? 
    Object.entries(modelStatus.configuration.values)
      .filter(([_, val]: [string, any]) => val.is_default)
      .map(([key, _]) => key)
    : []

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
      gridImport: Math.round((communityData.total_energy_flow as any).grid_import_kw || 0), // kW
      gridExport: Math.round((communityData.total_energy_flow as any).grid_export_kw || 0), // kW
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

  // Transform energy trends data for charts (from communityData)
  const energyTrends = (communityData as any)?.energy_trends || []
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
    batteryPowerKw: communityData.storage_network.battery_power_kw || 0,
    status: communityData.storage_network.status || "idle",
    membersWithStorage: communityData.storage_network.members_with_storage || 0,
    chargingCount: communityData.storage_network.charging_count || 0,
    dischargingCount: communityData.storage_network.discharging_count || 0,
    idleCount: communityData.storage_network.idle_count || 0,
    criticalAlerts: communityData.storage_network.critical_alerts || []
  } : null

  // 3. Grid Interaction
  const gridMetrics = communityData ? {
    // Stability index is already 0-100 from backend (not 0-1), so don't multiply
    stabilityIndex: Math.round(communityData.grid_interaction.stability_index), // Already 0-100%
    importRate: communityData.grid_interaction.import_rate, // $/kWh (from MongoDB config)
    exportRate: communityData.grid_interaction.export_rate, // $/kWh (from MongoDB config)
    outageZones: communityData.grid_interaction.outage_zones || [], // Currently hardcoded as empty
    gridHealth: communityData.grid_interaction.stability_index >= 90 ? "excellent" : communityData.grid_interaction.stability_index >= 70 ? "good" : "warning"
  } : {
    stabilityIndex: 0,
    importRate: 0,
    exportRate: 0,
    outageZones: [],
    gridHealth: "unknown"
  }

  // Demand Response removed - data not available

  // 4. Participation Summary
  const participation = communityData ? {
    activeMembers: communityData.participation_summary?.active_members || 0,
    tierDistribution: null,  // Will be implemented with leaderboards
    demandResponse: {
      currentEngagement: 0, // Not available
      historicalAverage: 0, // Not available
      activeEvents: 0, // Not available
      totalParticipants: 0 // Not available
    }
  } : {
    activeMembers: 0,
    tierDistribution: null,
    demandResponse: { currentEngagement: 0, historicalAverage: 0, activeEvents: 0, totalParticipants: 0 }
  }

  // 5. Carbon Metrics
  const carbonMetrics = communityData?.carbon_metrics ? {
    todayOffset: Math.round((communityData.carbon_metrics as any).today_offset_kg || 0), // kg CO₂
    cumulativeOffset: Math.round((communityData.carbon_metrics as any).cumulative_offset_kg || 0), // kg CO₂ over 30 days
    baselineComparison: (communityData.carbon_metrics as any).vs_fossil_grid_reduction_pct ? Math.round((communityData.carbon_metrics as any).vs_fossil_grid_reduction_pct * 100) : 0, // % reduction vs fossil grid
    communityRank: (communityData.carbon_metrics as any).regional_rank || 0, // in regional rankings
  } : {
    todayOffset: 0,
    cumulativeOffset: 0,
    baselineComparison: 0,
    communityRank: 0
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



  return (
    <div className="flex-1 overflow-y-auto bg-background p-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Configuration Warning Banner */}
        {hasDefaults && (
          <Alert className="mb-6 border-yellow-500/50 bg-yellow-500/10">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800 dark:text-yellow-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="font-semibold mb-1">Configuration Warning</p>
                  <p className="text-sm mb-2">
                    The system is using default Pydantic values for {modelStatus?.configuration?.summary?.using_defaults} setting(s) instead of values from MongoDB.
                    These settings may need to be configured in your MongoDB document.
                  </p>
                  {defaultSettings.length > 0 && (
                    <details className="mt-2">
                      <summary className="text-sm font-medium cursor-pointer hover:underline">
                        Show default settings ({defaultSettings.length})
                      </summary>
                      <ul className="mt-2 text-sm list-disc list-inside space-y-1">
                        {defaultSettings.slice(0, 10).map((setting) => (
                          <li key={setting} className="capitalize">
                            {setting.replace(/_/g, ' ')}: {modelStatus?.configuration?.values[setting]?.value}
                          </li>
                        ))}
                        {defaultSettings.length > 10 && (
                          <li className="text-muted-foreground">
                            ... and {defaultSettings.length - 10} more
                          </li>
                        )}
                      </ul>
                    </details>
                  )}
                  <p className="text-xs mt-2 text-muted-foreground">
                    Check the <code className="px-1 py-0.5 bg-background rounded text-xs">community_control</code> section in your MongoDB document to configure these values.
                  </p>
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}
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
                <strong>Data Loading Error:</strong> {communityError}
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
              <p className="text-xs text-muted-foreground">
                {energyFlow.current.net > 0 ? "Surplus" : energyFlow.current.net < 0 ? "Deficit" : "Balanced"}
              </p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">
                {energyFlow.current.gridExport > 0 ? "Grid Export" : "Grid Import"}
              </p>
              <p className={cn(
                "text-2xl font-bold",
                energyFlow.current.gridExport > 0 ? "text-purple-500" : "text-orange-500"
              )}>
                {energyFlow.current.gridExport > 0 ? energyFlow.current.gridExport : energyFlow.current.gridImport} kW
              </p>
              <p className="text-xs text-muted-foreground">
                {energyFlow.current.gridExport > 0 ? "To grid" : "From grid"}
              </p>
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
              <h3 className="text-sm font-medium text-foreground mb-3">Battery Activity</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-background rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500"></div>
                    <p className="text-sm font-medium">Charging</p>
                  </div>
                  <p className="text-sm font-semibold">{storageNetwork.chargingCount} batteries</p>
                </div>
                <div className="flex justify-between items-center p-3 bg-background rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                    <p className="text-sm font-medium">Discharging</p>
                  </div>
                  <p className="text-sm font-semibold">{storageNetwork.dischargingCount} batteries</p>
                </div>
                <div className="flex justify-between items-center p-3 bg-background rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-gray-400"></div>
                    <p className="text-sm font-medium">Idle</p>
                  </div>
                  <p className="text-sm font-semibold">{storageNetwork.idleCount} batteries</p>
                </div>
                <div className="flex justify-between items-center p-3 bg-background rounded-lg border-2">
                  <p className="text-sm font-medium">Network Status</p>
                  <Badge variant={storageNetwork.status === "charging" ? "default" : storageNetwork.status === "discharging" ? "secondary" : "outline"}>
                    {storageNetwork.status}
                  </Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-background rounded-lg border-2">
                  <p className="text-sm font-medium">Power Flow</p>
                  <p className="text-sm font-semibold">
                    {storageNetwork.batteryPowerKw < 0 ? '↓' : storageNetwork.batteryPowerKw > 0 ? '↑' : '—'} {Math.abs(storageNetwork.batteryPowerKw).toFixed(1)} kW
                  </p>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-foreground mb-3">Critical Alerts</h3>
              <div className="space-y-2">
                {storageNetwork.criticalAlerts.length > 0 ? (
                  storageNetwork.criticalAlerts.map((alert, index) => (
                    <Alert key={index} className={cn(
                      alert.level === "warning" && "border-yellow-500/50 bg-yellow-500/10",
                      alert.level === "info" && "border-blue-500/50 bg-blue-500/10"
                    )}>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        <span className="font-medium">{alert.node}: {alert.issue}</span>
                      </AlertDescription>
                    </Alert>
                  ))
                ) : (
                  <div className="flex items-center justify-center h-32 text-muted-foreground">
                    <p className="text-sm">No critical alerts at this time</p>
                  </div>
                )}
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
              <p className="text-xs text-muted-foreground">Not implemented</p>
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
              <div className="flex items-center justify-center h-32 text-muted-foreground">
                <p className="text-sm">Will be implemented with leaderboards</p>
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
              <p className="text-2xl font-bold">{((communityData?.grid_interaction as any)?.frequency_hz)?.toFixed(2) ?? '—'} Hz</p>
              <p className="text-xs text-muted-foreground">Nominal: 50.00 Hz</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Voltage</p>
              <p className="text-2xl font-bold">{((communityData?.grid_interaction as any)?.voltage_v)?.toFixed(1) ?? '—'} V</p>
              <p className="text-xs text-muted-foreground">Nominal: 230 V</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Grid Load</p>
              <p className="text-2xl font-bold">{((communityData?.grid_interaction as any)?.grid_load_pct) != null ? `${Math.round((communityData?.grid_interaction as any)?.grid_load_pct)}%` : '—'}</p>
              <p className="text-xs text-muted-foreground">Capacity utilization</p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Renewable %</p>
              <p className="text-2xl font-bold text-green-500">{((communityData?.grid_interaction as any)?.renewable_pct) != null ? `${Math.round((communityData?.grid_interaction as any)?.renewable_pct)}%` : '—'}</p>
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
              <p className="text-2xl font-bold text-green-500">
                {((communityData?.demand_response?.aggregate_generation_kw || energyFlow.current.generation) || 0).toFixed(1)} kW
              </p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Aggregate Consumption</p>
              <p className="text-2xl font-bold text-blue-500">
                {((communityData?.demand_response?.aggregate_consumption_kw || energyFlow.current.consumption) || 0).toFixed(1)} kW
              </p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Net Balance</p>
              <p className={cn("text-2xl font-bold", (communityData?.demand_response?.net_balance_kw || energyFlow.current.net) >= 0 ? "text-green-500" : "text-red-500")}>
                {((communityData?.demand_response?.net_balance_kw || energyFlow.current.net) || 0).toFixed(1)} kW
              </p>
            </div>
            <div className="text-center p-4 bg-background rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Potential Shed</p>
              <p className="text-2xl font-bold text-orange-500">
                {(communityData?.demand_response?.potential_shed_kw || 0).toFixed(1)} kW
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 bg-background rounded-lg border border-border">
              <p className="text-sm text-muted-foreground mb-2">Price Signal</p>
              <p className="text-xl font-semibold">
                ${(communityData?.demand_response?.price_signal_usd_per_kwh || 0).toFixed(3)}/kWh
              </p>
            </div>
            <div className="p-4 bg-background rounded-lg border border-border">
              <p className="text-sm text-muted-foreground mb-2">Active Events</p>
              {(communityData?.demand_response?.active_event_count || 0) > 0 ? (
                <div className="text-sm space-y-1">
                  <p className="font-semibold">
                    {communityData?.demand_response?.active_event_count} event(s) active
                  </p>
                  <p className="text-muted-foreground">
                    {communityData?.demand_response?.participating_member_count} members participating
                  </p>
                  <p className="text-green-600">
                    {(communityData?.demand_response?.actual_reduction_kw || 0).toFixed(1)} kW reduced
                  </p>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No active DR events</p>
              )}
            </div>
          </div>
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


        {/* 6. P2P Transaction History */}
        {communityData?.p2p_transaction_history && communityData.p2p_transaction_history.length > 0 && (
          <Card className="p-6 bg-card border border-border mb-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">P2P Transaction History</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-2 text-sm font-medium text-muted-foreground">Time</th>
                    <th className="text-left p-2 text-sm font-medium text-muted-foreground">Seller</th>
                    <th className="text-left p-2 text-sm font-medium text-muted-foreground">Buyer</th>
                    <th className="text-right p-2 text-sm font-medium text-muted-foreground">Energy</th>
                    <th className="text-right p-2 text-sm font-medium text-muted-foreground">Price</th>
                    <th className="text-right p-2 text-sm font-medium text-muted-foreground">Amount</th>
                    <th className="text-left p-2 text-sm font-medium text-muted-foreground">Hash</th>
                  </tr>
                </thead>
                <tbody>
                  {communityData.p2p_transaction_history.slice(0, 20).map((tx: any, index: number) => {
                    const executedDate = tx.executed_at ? new Date(tx.executed_at) : null
                    const timeStr = executedDate 
                      ? executedDate.toLocaleString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })
                      : 'N/A'
                    
                    return (
                      <tr key={tx.transaction_id || index} className="border-b border-border/50 hover:bg-accent/50">
                        <td className="p-2 text-sm text-foreground">{timeStr}</td>
                        <td className="p-2 text-sm text-foreground">{tx.seller_name || tx.seller_id}</td>
                        <td className="p-2 text-sm text-foreground">{tx.buyer_name || tx.buyer_id}</td>
                        <td className="p-2 text-sm text-right text-foreground">{tx.energy_kwh?.toFixed(2) || '0.00'} kWh</td>
                        <td className="p-2 text-sm text-right text-foreground">${tx.price_per_kwh?.toFixed(3) || '0.000'}/kWh</td>
                        <td className="p-2 text-sm text-right text-foreground font-semibold">${tx.gross_amount?.toFixed(2) || '0.00'}</td>
                        <td className="p-2 text-sm text-muted-foreground font-mono">
                          {tx.transaction_hash ? `${tx.transaction_hash.substring(0, 8)}...` : 'N/A'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {communityData.p2p_transaction_history.length > 20 && (
              <p className="text-xs text-muted-foreground mt-4 text-center">
                Showing 20 of {communityData.p2p_transaction_history.length} transactions
              </p>
            )}
          </Card>
        )}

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


      </div>
    </div>
  )
}
