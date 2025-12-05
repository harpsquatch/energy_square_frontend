"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Plus, Power, AlertCircle, Zap, Battery, Sun, Wind, Settings, Trash2, RefreshCw, Save, X } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { apiClient } from "@/lib/api-client"
import { cn } from "@/lib/utils"

interface Device {
  id: string
  name: string
  type: "solar" | "battery" | "wind" | "grid"
  status: "active" | "inactive" | "error"
  capacity: number
  current: number
  efficiency: number
  lastUpdated: string
  icon: React.ReactNode
}

export function DeviceManagementView() {
  const [devices, setDevices] = useState<Device[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null)
  const [editingDevice, setEditingDevice] = useState<Device | null>(null)
  const [editCapacity, setEditCapacity] = useState<string>("")
  const [editStatus, setEditStatus] = useState<string>("active")
  const [saving, setSaving] = useState(false)

  // Get logged-in user ID from localStorage
  const [memberId, setMemberId] = useState<string>("user_001")

  useEffect(() => {
    // Get member_id from localStorage
    const storedMemberId = localStorage.getItem("member_id") || "user_001"
    setMemberId(storedMemberId)
    
    // Listen for storage changes (login/logout)
    const handleStorageChange = () => {
      const newMemberId = localStorage.getItem("member_id") || "user_001"
      setMemberId(newMemberId)
      fetchDevices(newMemberId)
    }
    
    window.addEventListener("storage", handleStorageChange)
    fetchDevices(storedMemberId)
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchDevices(memberId)
    }, 30000)
    
    return () => {
      window.removeEventListener("storage", handleStorageChange)
      clearInterval(interval)
    }
  }, [memberId])

  const fetchDevices = async (userId: string) => {
    try {
      setLoading(true)
      setError(null)
      const deviceData = await apiClient.getMemberDevices(userId) as any[]
      
      // Map API response to Device format
      const mappedDevices: Device[] = deviceData.map((d: any) => ({
        id: d.id,
        name: d.name,
        type: d.type,
        status: d.status,
        capacity: d.capacity,
        current: d.current,
        efficiency: d.efficiency,
        lastUpdated: d.lastUpdated,
        icon: d.type === "solar" ? <Sun className="w-5 h-5" /> :
              d.type === "battery" ? <Battery className="w-5 h-5" /> :
              d.type === "grid" ? <Zap className="w-5 h-5" /> :
              <Wind className="w-5 h-5" />
      }))
      
      setDevices(mappedDevices)
    } catch (err: any) {
      console.error("Error fetching devices:", err)
      setError(err.message || "Failed to load devices")
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (device: Device) => {
    setEditingDevice(device)
    setEditCapacity(device.capacity.toString())
    setEditStatus(device.status)
  }

  const handleCancelEdit = () => {
    setEditingDevice(null)
    setEditCapacity("")
    setEditStatus("active")
  }

  const handleSave = async () => {
    if (!editingDevice) return
    
    try {
      setSaving(true)
      const capacity = parseFloat(editCapacity)
      if (isNaN(capacity) || capacity < 0) {
        setError("Invalid capacity value")
        return
      }
      
      await apiClient.updateDevice(memberId, editingDevice.id, {
        capacity: capacity,
        status: editStatus
      })
      
      // Refresh devices after update
      await fetchDevices(memberId)
      setEditingDevice(null)
      setEditCapacity("")
      setEditStatus("active")
    } catch (err: any) {
      console.error("Error updating device:", err)
      setError(err.message || "Failed to update device")
    } finally {
      setSaving(false)
    }
  }

  const toggleDeviceStatus = async (id: string) => {
    const device = devices.find(d => d.id === id)
    if (!device) return
    
    try {
      const newStatus = device.status === "active" ? "inactive" : "active"
      await apiClient.updateDevice(memberId, id, {
        status: newStatus
      })
      await fetchDevices(memberId)
    } catch (err: any) {
      console.error("Error toggling device status:", err)
      setError(err.message || "Failed to toggle device status")
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "text-green-500"
      case "inactive":
        return "text-gray-500"
      case "error":
        return "text-red-500"
      default:
        return "text-gray-500"
    }
  }

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/10"
      case "inactive":
        return "bg-gray-500/10"
      case "error":
        return "bg-red-500/10"
      default:
        return "bg-gray-500/10"
    }
  }

  const totalCapacity = devices.reduce((sum, device) => sum + device.capacity, 0)
  const totalCurrent = devices.reduce((sum, device) => sum + device.current, 0)
  const averageEfficiency = Math.round(devices.reduce((sum, device) => sum + device.efficiency, 0) / devices.length)

  return (
    <div className="flex-1 overflow-y-auto bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">My Devices</h1>
            <p className="text-muted-foreground">Manage and monitor your energy devices</p>
          </div>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Plus className="w-4 h-4 mr-2" />
            Add Device
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6 bg-card border border-border">
            <p className="text-sm text-muted-foreground mb-1">Total Capacity</p>
            <p className="text-2xl font-bold text-foreground">{(totalCapacity / 1000).toFixed(1)} kW</p>
            <p className="text-xs text-muted-foreground mt-2">{devices.length} devices</p>
          </Card>

          <Card className="p-6 bg-card border border-border">
            <p className="text-sm text-muted-foreground mb-1">Current Output</p>
            <p className="text-2xl font-bold text-accent">{(totalCurrent / 1000).toFixed(1)} kW</p>
            <p className="text-xs text-green-500 mt-2">
              {((totalCurrent / totalCapacity) * 100).toFixed(0)}% utilization
            </p>
          </Card>

          <Card className="p-6 bg-card border border-border">
            <p className="text-sm text-muted-foreground mb-1">Average Efficiency</p>
            <p className="text-2xl font-bold text-foreground">{averageEfficiency}%</p>
            <p className="text-xs text-muted-foreground mt-2">Across all devices</p>
          </Card>

          <Card className="p-6 bg-card border border-border">
            <p className="text-sm text-muted-foreground mb-1">Active Devices</p>
            <p className="text-2xl font-bold text-green-500">{devices.filter((d) => d.status === "active").length}</p>
            <p className="text-xs text-muted-foreground mt-2">
              {devices.filter((d) => d.status === "inactive").length} inactive
            </p>
          </Card>
        </div>

        {/* Devices Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Devices List */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-semibold text-foreground mb-4">Connected Devices</h2>
            {devices.map((device) => (
              <Card
                key={device.id}
                className={`p-4 bg-card border cursor-pointer transition-all ${
                  selectedDevice?.id === device.id ? "border-primary" : "border-border hover:border-primary/50"
                }`}
                onClick={() => setSelectedDevice(device)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div
                      className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${getStatusBgColor(device.status)}`}
                    >
                      <div className={getStatusColor(device.status)}>{device.icon}</div>
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-foreground">{device.name}</h3>
                        <span
                          className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusBgColor(device.status)} ${getStatusColor(device.status)}`}
                        >
                          {device.status}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">Updated {device.lastUpdated}</p>

                      {/* Progress Bar */}
                      <div className="mb-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-muted-foreground">Capacity</span>
                          <span className="text-xs font-semibold text-foreground">
                            {device.current} / {device.capacity} W
                          </span>
                        </div>
                        <div className="w-full bg-background rounded-full h-2">
                          <div
                            className="bg-accent h-2 rounded-full transition-all"
                            style={{ width: `${(device.current / device.capacity) * 100}%` }}
                          />
                        </div>
                      </div>

                      {/* Efficiency */}
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">Efficiency</span>
                        <span className="text-xs font-semibold text-green-500">{device.efficiency}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleDeviceStatus(device.id)
                      }}
                      className="h-8 w-8 p-0"
                    >
                      <Power className={`w-4 h-4 ${device.status === "active" ? "text-green-500" : "text-gray-500"}`} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleEdit(device)
                      }}
                      className="h-8 w-8 p-0"
                      disabled={loading}
                    >
                      <Settings className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Device Details Panel */}
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4">Device Details</h2>
            {selectedDevice ? (
              <Card className="p-6 bg-card border border-border sticky top-6">
                <div className="flex items-center gap-3 mb-6">
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center ${getStatusBgColor(selectedDevice.status)}`}
                  >
                    <div className={getStatusColor(selectedDevice.status)}>{selectedDevice.icon}</div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{selectedDevice.name}</h3>
                    <p className={`text-sm font-medium ${getStatusColor(selectedDevice.status)}`}>
                      {selectedDevice.status.charAt(0).toUpperCase() + selectedDevice.status.slice(1)}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-3 bg-background rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Current Output</p>
                    <p className="text-xl font-bold text-accent">{(selectedDevice.current / 1000).toFixed(2)} kW</p>
                  </div>

                  <div className="p-3 bg-background rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Capacity</p>
                    <p className="text-xl font-bold text-foreground">
                      {(selectedDevice.capacity / 1000).toFixed(1)} kW
                    </p>
                  </div>

                  <div className="p-3 bg-background rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Efficiency</p>
                    <p className="text-xl font-bold text-green-500">{selectedDevice.efficiency}%</p>
                  </div>

                  <div className="p-3 bg-background rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Last Updated</p>
                    <p className="text-sm text-foreground">{selectedDevice.lastUpdated}</p>
                  </div>

                  {selectedDevice.status === "error" && (
                    <div className="p-3 bg-red-500/10 rounded-lg border border-red-500/20 flex gap-2">
                      <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-semibold text-red-500">Error Detected</p>
                        <p className="text-xs text-red-500/80">Device requires attention</p>
                      </div>
                    </div>
                  )}

                  {editingDevice?.id === selectedDevice.id ? (
                    <div className="space-y-4 pt-4 border-t border-border">
                      <div>
                        <Label htmlFor="capacity">Capacity (W)</Label>
                        <Input
                          id="capacity"
                          type="number"
                          value={editCapacity}
                          onChange={(e) => setEditCapacity(e.target.value)}
                          className="mt-1"
                          min="0"
                          step="100"
                        />
                      </div>
                      <div>
                        <Label htmlFor="status">Status</Label>
                        <select
                          id="status"
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          className="mt-1 w-full px-3 py-2 bg-background border border-border rounded-md text-foreground"
                        >
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
                          onClick={handleSave}
                          disabled={saving}
                        >
                          <Save className="w-4 h-4 mr-2" />
                          {saving ? "Saving..." : "Save"}
                        </Button>
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={handleCancelEdit}
                          disabled={saving}
                        >
                          <X className="w-4 h-4 mr-2" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button
                      className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                      onClick={() => handleEdit(selectedDevice)}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Edit Device
                    </Button>
                  )}
                </div>
              </Card>
            ) : (
              <Card className="p-6 bg-card border border-border text-center">
                <p className="text-muted-foreground">Select a device to view details</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
