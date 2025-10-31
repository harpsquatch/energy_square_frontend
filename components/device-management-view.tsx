"use client"

import type React from "react"

import { useState } from "react"
import { Plus, Power, AlertCircle, Zap, Battery, Sun, Wind, Settings, Trash2 } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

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
  const [devices, setDevices] = useState<Device[]>([
    {
      id: "1",
      name: "Solar Array - Roof",
      type: "solar",
      status: "active",
      capacity: 5000,
      current: 3850,
      efficiency: 77,
      lastUpdated: "2 min ago",
      icon: <Sun className="w-5 h-5" />,
    },
    {
      id: "2",
      name: "Battery Pack - Main",
      type: "battery",
      status: "active",
      capacity: 10000,
      current: 8500,
      efficiency: 95,
      lastUpdated: "1 min ago",
      icon: <Battery className="w-5 h-5" />,
    },
    {
      id: "3",
      name: "Wind Turbine - Backyard",
      type: "wind",
      status: "active",
      capacity: 3000,
      current: 1200,
      efficiency: 40,
      lastUpdated: "3 min ago",
      icon: <Wind className="w-5 h-5" />,
    },
    {
      id: "4",
      name: "Grid Connection",
      type: "grid",
      status: "active",
      capacity: 15000,
      current: 2300,
      efficiency: 98,
      lastUpdated: "Just now",
      icon: <Zap className="w-5 h-5" />,
    },
  ])

  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null)

  const toggleDeviceStatus = (id: string) => {
    setDevices((prev) =>
      prev.map((device) => {
        if (device.id === id) {
          return {
            ...device,
            status: device.status === "active" ? "inactive" : "active",
          }
        }
        return device
      }),
    )
  }

  const deleteDevice = (id: string) => {
    setDevices((prev) => prev.filter((device) => device.id !== id))
    setSelectedDevice(null)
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
                        deleteDevice(device.id)
                      }}
                      className="h-8 w-8 p-0 hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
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

                  <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                    <Settings className="w-4 h-4 mr-2" />
                    Configure Device
                  </Button>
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
