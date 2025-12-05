"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { 
  Save, 
  RotateCcw, 
  CheckCircle, 
  AlertTriangle, 
  Info,
  Home,
  Sun,
  Battery,
  Zap,
  TrendingUp
} from "lucide-react"
import { cn } from "@/lib/utils"

interface CommunityConfig {
  total_households: number
  average_household_size: number
  households_with_solar: number
  average_solar_capacity_per_household: number
  solar_panel_efficiency: number
  solar_panel_area_per_household: number
  average_household_consumption: number
  peak_household_consumption: number
  regional_to_community_scaling: number
  demand_scaling_factor: number
  grid_import_capacity: number
  grid_export_capacity: number
  grid_stability_threshold: number
  battery_capacity_per_household: number
  battery_efficiency: number
  trading_volume_percentage: number
  price_fluctuation_range: number
  average_energy_price: number
}

interface ConfigResponse {
  config: CommunityConfig
  metrics: {
    total_households: number
    households_with_solar: number
    solar_coverage_percentage: number
    total_solar_capacity: number
    total_community_consumption: number
    average_household_consumption: number
    total_battery_capacity: number
    grid_import_capacity: number
    grid_export_capacity: number
  }
  scaling_factors: {
    regional_to_community_scaling: number
    demand_scaling_factor: number
    generation_scaling_factor: number
    trading_volume_percentage: number
  }
}

interface ValidationResponse {
  valid: boolean
  issues: string[]
  warnings: string[]
  config_summary: {
    total_households: number
    solar_coverage: string
    total_solar_capacity: string
    total_consumption: string
    solar_ratio: string
  }
}

export function CommunityConfigView() {
  const [config, setConfig] = useState<CommunityConfig | null>(null)
  const [metrics, setMetrics] = useState<any>(null)
  const [validation, setValidation] = useState<ValidationResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Load configuration on component mount
  useEffect(() => {
    loadConfiguration()
  }, [])

  const loadConfiguration = async () => {
    try {
      setLoading(true)
      const response = await fetch('http://localhost:8000/api/config/config')
      if (!response.ok) throw new Error('Failed to load configuration')
      
      const data: ConfigResponse = await response.json()
      setConfig(data.config)
      setMetrics(data.metrics)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load configuration')
    } finally {
      setLoading(false)
    }
  }

  const validateConfiguration = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/config/config/validation')
      if (!response.ok) throw new Error('Failed to validate configuration')
      
      const data: ValidationResponse = await response.json()
      setValidation(data)
    } catch (err) {
      console.error('Validation error:', err)
    }
  }

  const saveConfiguration = async () => {
    if (!config) return

    try {
      setSaving(true)
      const response = await fetch('http://localhost:8000/api/config/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to save configuration')
      }

      const data: ConfigResponse = await response.json()
      setConfig(data.config)
      setMetrics(data.metrics)
      setSuccess('Configuration saved successfully!')
      setError(null)
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save configuration')
      setSuccess(null)
    } finally {
      setSaving(false)
    }
  }

  const resetConfiguration = async () => {
    try {
      setSaving(true)
      const response = await fetch('http://localhost:8000/api/config/config/reset', {
        method: 'POST'
      })

      if (!response.ok) throw new Error('Failed to reset configuration')
      
      const data: ConfigResponse = await response.json()
      setConfig(data.config)
      setMetrics(data.metrics)
      setSuccess('Configuration reset to defaults!')
      setError(null)
      
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset configuration')
    } finally {
      setSaving(false)
    }
  }

  const updateConfig = (field: keyof CommunityConfig, value: number) => {
    if (!config) return
    setConfig({ ...config, [field]: value })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading configuration...</p>
        </div>
      </div>
    )
  }

  if (!config) {
    return (
      <Alert className="border-red-500/50 bg-red-500/10">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Failed to load configuration. Please try again.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Community Configuration</h1>
          <p className="text-muted-foreground">
            Configure your energy community parameters and scaling factors
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={validateConfiguration}
            disabled={saving}
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Validate
          </Button>
          <Button 
            variant="outline" 
            onClick={resetConfiguration}
            disabled={saving}
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button 
            onClick={saveConfiguration}
            disabled={saving}
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <Alert className="border-red-500/50 bg-red-500/10">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-500/50 bg-green-500/10">
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {/* Validation Results */}
      {validation && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Configuration Validation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant={validation.valid ? "default" : "destructive"}>
                  {validation.valid ? "Valid" : "Issues Found"}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {validation.issues.length} issues, {validation.warnings.length} warnings
                </span>
              </div>
              
              {validation.issues.length > 0 && (
                <div>
                  <h4 className="font-medium text-red-600 mb-2">Issues:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-red-600">
                    {validation.issues.map((issue, index) => (
                      <li key={index}>{issue}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              {validation.warnings.length > 0 && (
                <div>
                  <h4 className="font-medium text-yellow-600 mb-2">Warnings:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-yellow-600">
                    {validation.warnings.map((warning, index) => (
                      <li key={index}>{warning}</li>
                    ))}
                  </ul>
                </div>
              )}
              
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                <div>
                  <span className="font-medium">Households:</span>
                  <p>{validation.config_summary.total_households}</p>
                </div>
                <div>
                  <span className="font-medium">Solar Coverage:</span>
                  <p>{validation.config_summary.solar_coverage}</p>
                </div>
                <div>
                  <span className="font-medium">Solar Capacity:</span>
                  <p>{validation.config_summary.total_solar_capacity}</p>
                </div>
                <div>
                  <span className="font-medium">Total Consumption:</span>
                  <p>{validation.config_summary.total_consumption}</p>
                </div>
                <div>
                  <span className="font-medium">Solar Ratio:</span>
                  <p>{validation.config_summary.solar_ratio}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Configuration Tabs */}
      <Tabs defaultValue="community" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="community" className="flex items-center gap-2">
            <Home className="h-4 w-4" />
            Community
          </TabsTrigger>
          <TabsTrigger value="solar" className="flex items-center gap-2">
            <Sun className="h-4 w-4" />
            Solar
          </TabsTrigger>
          <TabsTrigger value="consumption" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Consumption
          </TabsTrigger>
          <TabsTrigger value="storage" className="flex items-center gap-2">
            <Battery className="h-4 w-4" />
            Storage
          </TabsTrigger>
          <TabsTrigger value="scaling" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Scaling
          </TabsTrigger>
        </TabsList>

        {/* Community Tab */}
        <TabsContent value="community" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Community Size</CardTitle>
              <CardDescription>
                Basic community demographics and structure
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="total_households">Total Households</Label>
                  <Input
                    id="total_households"
                    type="number"
                    value={config.total_households}
                    onChange={(e) => updateConfig('total_households', parseInt(e.target.value) || 0)}
                    min="1"
                    max="10000"
                  />
                  <p className="text-xs text-muted-foreground">
                    Number of households in your community
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="average_household_size">Average Household Size</Label>
                  <Input
                    id="average_household_size"
                    type="number"
                    step="0.1"
                    value={config.average_household_size}
                    onChange={(e) => updateConfig('average_household_size', parseFloat(e.target.value) || 0)}
                    min="1"
                    max="10"
                  />
                  <p className="text-xs text-muted-foreground">
                    Average number of people per household
                  </p>
                </div>
              </div>
              
              <Separator />
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {metrics?.total_households || 0}
                  </div>
                  <div className="text-sm text-blue-600">Total Households</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {metrics?.solar_coverage_percentage?.toFixed(1) || 0}%
                  </div>
                  <div className="text-sm text-green-600">Solar Coverage</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {Math.round((metrics?.total_households || 0) * (config.average_household_size || 0))}
                  </div>
                  <div className="text-sm text-purple-600">Total Population</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Solar Tab */}
        <TabsContent value="solar" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Solar Panel Configuration</CardTitle>
              <CardDescription>
                Solar panel specifications and capacity
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="households_with_solar">Households with Solar</Label>
                  <Input
                    id="households_with_solar"
                    type="number"
                    value={config.households_with_solar}
                    onChange={(e) => updateConfig('households_with_solar', parseInt(e.target.value) || 0)}
                    min="0"
                    max={config.total_households}
                  />
                  <p className="text-xs text-muted-foreground">
                    Number of households with solar panels
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="average_solar_capacity_per_household">Solar Capacity per Household (kW)</Label>
                  <Input
                    id="average_solar_capacity_per_household"
                    type="number"
                    step="0.1"
                    value={config.average_solar_capacity_per_household}
                    onChange={(e) => updateConfig('average_solar_capacity_per_household', parseFloat(e.target.value) || 0)}
                    min="0"
                    max="50"
                  />
                  <p className="text-xs text-muted-foreground">
                    Average solar capacity per household
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="solar_panel_efficiency">Panel Efficiency</Label>
                  <Input
                    id="solar_panel_efficiency"
                    type="number"
                    step="0.01"
                    value={config.solar_panel_efficiency}
                    onChange={(e) => updateConfig('solar_panel_efficiency', parseFloat(e.target.value) || 0)}
                    min="0.1"
                    max="0.5"
                  />
                  <p className="text-xs text-muted-foreground">
                    Solar panel efficiency (0.1-0.5)
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="solar_panel_area_per_household">Panel Area per Household (m²)</Label>
                  <Input
                    id="solar_panel_area_per_household"
                    type="number"
                    step="0.1"
                    value={config.solar_panel_area_per_household}
                    onChange={(e) => updateConfig('solar_panel_area_per_household', parseFloat(e.target.value) || 0)}
                    min="0"
                    max="200"
                  />
                  <p className="text-xs text-muted-foreground">
                    Solar panel area per household
                  </p>
                </div>
              </div>
              
              <Separator />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {metrics?.total_solar_capacity?.toFixed(0) || 0} kW
                  </div>
                  <div className="text-sm text-green-600">Total Solar Capacity</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {((config.households_with_solar / config.total_households) * 100).toFixed(1)}%
                  </div>
                  <div className="text-sm text-blue-600">Solar Penetration</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Consumption Tab */}
        <TabsContent value="consumption" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Energy Consumption</CardTitle>
              <CardDescription>
                Household energy consumption patterns
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="average_household_consumption">Average Consumption (kW)</Label>
                  <Input
                    id="average_household_consumption"
                    type="number"
                    step="0.1"
                    value={config.average_household_consumption}
                    onChange={(e) => updateConfig('average_household_consumption', parseFloat(e.target.value) || 0)}
                    min="0"
                    max="20"
                  />
                  <p className="text-xs text-muted-foreground">
                    Average energy consumption per household
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="peak_household_consumption">Peak Consumption (kW)</Label>
                  <Input
                    id="peak_household_consumption"
                    type="number"
                    step="0.1"
                    value={config.peak_household_consumption}
                    onChange={(e) => updateConfig('peak_household_consumption', parseFloat(e.target.value) || 0)}
                    min={config.average_household_consumption}
                    max="50"
                  />
                  <p className="text-xs text-muted-foreground">
                    Peak energy consumption per household
                  </p>
                </div>
              </div>
              
              <Separator />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    {metrics?.total_community_consumption?.toFixed(0) || 0} kW
                  </div>
                  <div className="text-sm text-orange-600">Total Community Consumption</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {metrics?.average_household_consumption?.toFixed(1) || 0} kW
                  </div>
                  <div className="text-sm text-blue-600">Average per Household</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Storage Tab */}
        <TabsContent value="storage" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Battery Storage</CardTitle>
              <CardDescription>
                Community battery storage configuration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="battery_capacity_per_household">Battery Capacity per Household (kWh)</Label>
                  <Input
                    id="battery_capacity_per_household"
                    type="number"
                    step="0.1"
                    value={config.battery_capacity_per_household}
                    onChange={(e) => updateConfig('battery_capacity_per_household', parseFloat(e.target.value) || 0)}
                    min="0"
                    max="100"
                  />
                  <p className="text-xs text-muted-foreground">
                    Battery capacity per household
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="battery_efficiency">Battery Efficiency</Label>
                  <Input
                    id="battery_efficiency"
                    type="number"
                    step="0.01"
                    value={config.battery_efficiency}
                    onChange={(e) => updateConfig('battery_efficiency', parseFloat(e.target.value) || 0)}
                    min="0.5"
                    max="1"
                  />
                  <p className="text-xs text-muted-foreground">
                    Battery round-trip efficiency (0.5-1.0)
                  </p>
                </div>
              </div>
              
              <Separator />
              
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {metrics?.total_battery_capacity?.toFixed(0) || 0} kWh
                </div>
                <div className="text-sm text-purple-600">Total Battery Capacity</div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Scaling Tab */}
        <TabsContent value="scaling" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Scaling Factors</CardTitle>
              <CardDescription>
                Advanced scaling parameters for energy calculations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="regional_to_community_scaling">Regional to Community Scaling</Label>
                  <Input
                    id="regional_to_community_scaling"
                    type="number"
                    step="0.00001"
                    value={config.regional_to_community_scaling}
                    onChange={(e) => updateConfig('regional_to_community_scaling', parseFloat(e.target.value) || 0)}
                    min="0.00001"
                    max="0.01"
                  />
                  <p className="text-xs text-muted-foreground">
                    Scaling factor from regional demand to community (0.00001-0.01)
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="demand_scaling_factor">Demand Scaling Factor</Label>
                  <Input
                    id="demand_scaling_factor"
                    type="number"
                    step="0.01"
                    value={config.demand_scaling_factor}
                    onChange={(e) => updateConfig('demand_scaling_factor', parseFloat(e.target.value) || 0)}
                    min="0.01"
                    max="1"
                  />
                  <p className="text-xs text-muted-foreground">
                    Historical demand scaling factor (0.01-1.0)
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="trading_volume_percentage">Trading Volume Percentage</Label>
                  <Input
                    id="trading_volume_percentage"
                    type="number"
                    step="0.01"
                    value={config.trading_volume_percentage}
                    onChange={(e) => updateConfig('trading_volume_percentage', parseFloat(e.target.value) || 0)}
                    min="0"
                    max="1"
                  />
                  <p className="text-xs text-muted-foreground">
                    Percentage of production traded (0-1)
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="average_energy_price">Average Energy Price (€/kWh)</Label>
                  <Input
                    id="average_energy_price"
                    type="number"
                    step="0.01"
                    value={config.average_energy_price}
                    onChange={(e) => updateConfig('average_energy_price', parseFloat(e.target.value) || 0)}
                    min="0"
                    max="2"
                  />
                  <p className="text-xs text-muted-foreground">
                    Average energy price in euros per kWh
                  </p>
                </div>
              </div>
              
              <Separator />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {(config.regional_to_community_scaling * 100).toFixed(4)}%
                  </div>
                  <div className="text-sm text-blue-600">Regional Scaling</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {(config.trading_volume_percentage * 100).toFixed(1)}%
                  </div>
                  <div className="text-sm text-green-600">Trading Volume</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
