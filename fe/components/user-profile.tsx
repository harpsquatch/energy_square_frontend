"use client"

import { LogOut, Settings, Bell } from "lucide-react"
import { Button } from "@/components/ui/button"

export function UserProfile() {
  return (
    <div className="w-72 bg-card border-l border-border flex flex-col">
      {/* User Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-lg font-semibold">
            👤
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Alex Chen</h3>
            <p className="text-xs text-muted-foreground">Community Member</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="p-4 border-b border-border space-y-3">
        <div>
          <p className="text-xs text-muted-foreground mb-1">Energy Generated</p>
          <p className="text-lg font-bold text-accent">2,450 kWh</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-1">Carbon Offset</p>
          <p className="text-lg font-bold text-accent">1.2 tons CO2</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-1">Community Points</p>
          <p className="text-lg font-bold text-accent">850 XP</p>
        </div>
      </div>

      {/* Active Systems */}
      <div className="p-4 border-b border-border">
        <h4 className="text-sm font-semibold text-foreground mb-3">Active Systems</h4>
        <div className="space-y-2">
          <div className="flex items-center justify-between p-2 bg-background rounded">
            <span className="text-sm text-foreground">☀️ Solar Array</span>
            <span className="text-xs text-accent font-semibold">Active</span>
          </div>
          <div className="flex items-center justify-between p-2 bg-background rounded">
            <span className="text-sm text-foreground">🔋 Battery Pack</span>
            <span className="text-xs text-muted-foreground">85%</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 mt-auto space-y-2">
        <Button variant="ghost" className="w-full justify-start text-foreground hover:bg-background">
          <Bell className="w-4 h-4 mr-2" />
          Notifications
        </Button>
        <Button variant="ghost" className="w-full justify-start text-foreground hover:bg-background">
          <Settings className="w-4 h-4 mr-2" />
          Settings
        </Button>
        <Button variant="ghost" className="w-full justify-start text-destructive hover:bg-destructive/10">
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  )
}
