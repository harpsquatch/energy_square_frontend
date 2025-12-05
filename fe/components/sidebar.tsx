"use client"

// Removed useState import since no state is needed
import {
  ChevronDown,
  Settings,
  Leaf,
  Users,
  BarChart3,
  Cpu,
  ShoppingCart,
  Trophy,
  Brain,
  Wifi,
  Bell,
  MessageSquare,
  BookOpen,
  Calendar,
  Folder,
  Zap,
  LogOut,
  CreditCard,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { BRAND } from "@/lib/design-system"
import { cn } from "@/lib/utils"

interface SidebarProps {
  selectedServer: string
  onSelectServer: (server: string) => void
  onViewModeChange?: (
    mode: "dashboard" | "user-dashboard" | "devices" | "marketplace" | "rewards" | "ai-advisor" | "announcements" | "community-feed" | "learning" | "events" | "documents" | "community-config" | "system-controller" | "demand-response" | "payments",
  ) => void
  onLogout?: () => void
}

export function Sidebar({ selectedServer, onSelectServer, onViewModeChange, onLogout }: SidebarProps) {
  // Removed channel category state since no channels exist

  // Removed non-working chat channels
  const channels = {
    // Only keep working channels if any exist
  }

  return (
    <div className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* Server Header */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-sidebar-primary flex items-center justify-center">
              <Leaf className="w-6 h-6 text-sidebar-primary-foreground" />
            </div>
            <div>
              <h2 className="font-bold text-sidebar-foreground">{BRAND.name}</h2>
              <p className="text-xs text-sidebar-accent-foreground">Community</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <ChevronDown className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Channels List */}
      <div className="flex-1 overflow-y-auto p-2">
        {/* User Dashboard Button */}
        <button
          onClick={() => onViewModeChange?.("user-dashboard")}
          className="w-full flex items-center gap-2 px-2 py-2 rounded text-sm transition-colors mb-2 hover:bg-sidebar-accent text-sidebar-foreground bg-sidebar-primary/10 border border-sidebar-primary/20"
        >
          <BarChart3 className="w-4 h-4" />
          <span>My Dashboard</span>
        </button>

        {/* Community Dashboard Button */}
        <button
          onClick={() => onViewModeChange?.("dashboard")}
          className="w-full flex items-center gap-2 px-2 py-2 rounded text-sm transition-colors mb-2 hover:bg-sidebar-accent text-sidebar-foreground"
        >
          <Users className="w-4 h-4" />
          <span>Community Overview</span>
        </button>

        {/* Devices Button */}
        <button
          onClick={() => onViewModeChange?.("devices")}
          className="w-full flex items-center gap-2 px-2 py-2 rounded text-sm transition-colors mb-2 hover:bg-sidebar-accent text-sidebar-foreground"
        >
          <Cpu className="w-4 h-4" />
          <span>My Devices</span>
        </button>

        {/* Marketplace Button */}
        <button
          onClick={() => onViewModeChange?.("marketplace")}
          className="w-full flex items-center gap-2 px-2 py-2 rounded text-sm transition-colors mb-2 hover:bg-sidebar-accent text-sidebar-foreground"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Marketplace</span>
        </button>

        {/* Payments Button */}
        <button
          onClick={() => onViewModeChange?.("payments")}
          className="w-full flex items-center gap-2 px-2 py-2 rounded text-sm transition-colors mb-2 hover:bg-sidebar-accent text-sidebar-foreground"
        >
          <CreditCard className="w-4 h-4" />
          <span>Payments & Credits</span>
        </button>

        {/* Rewards Button */}
        <button
          onClick={() => onViewModeChange?.("rewards")}
          className="w-full flex items-center gap-2 px-2 py-2 rounded text-sm transition-colors mb-2 hover:bg-sidebar-accent text-sidebar-foreground"
        >
          <Trophy className="w-4 h-4" />
          <span>Rewards</span>
        </button>

        {/* AI Advisor Button */}
        <button
          onClick={() => onViewModeChange?.("ai-advisor")}
          className="w-full flex items-center gap-2 px-2 py-2 rounded text-sm transition-colors mb-2 hover:bg-sidebar-accent text-sidebar-foreground bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30"
        >
          <Brain className="w-4 h-4" />
          <span>AI Advisor</span>
        </button>

        {/* Demand Response Button */}
        <button
          onClick={() => onViewModeChange?.("demand-response")}
          className="w-full flex items-center gap-2 px-2 py-2 rounded text-sm transition-colors mb-2 hover:bg-sidebar-accent text-sidebar-foreground bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30"
        >
          <Zap className="w-4 h-4" />
          <span>Demand Response</span>
        </button>

        {/* System Controller Button */}
        <button
          onClick={() => onViewModeChange?.("system-controller")}
          className="w-full flex items-center gap-2 px-2 py-2 rounded text-sm transition-colors mb-2 hover:bg-sidebar-accent text-sidebar-foreground bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30"
        >
          <Bell className="w-4 h-4" />
          <span>System Controller</span>
        </button>

        {/* Announcements Button */}
        <button
          onClick={() => onViewModeChange?.("announcements")}
          className="w-full flex items-center gap-2 px-2 py-2 rounded text-sm transition-colors mb-2 hover:bg-sidebar-accent text-sidebar-foreground bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30"
        >
          <Bell className="w-4 h-4" />
          <span>Announcements</span>
        </button>

        {/* Community Feed Button */}
        <button
          onClick={() => onViewModeChange?.("community-feed")}
          className="w-full flex items-center gap-2 px-2 py-2 rounded text-sm transition-colors mb-2 hover:bg-sidebar-accent text-sidebar-foreground bg-gradient-to-r from-orange-500/20 to-pink-500/20 border border-orange-500/30"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Community Feed</span>
        </button>

        {/* Learning Button */}
        <button
          onClick={() => onViewModeChange?.("learning")}
          className="w-full flex items-center gap-2 px-2 py-2 rounded text-sm transition-colors mb-2 hover:bg-sidebar-accent text-sidebar-foreground bg-gradient-to-r from-green-500/20 to-teal-500/20 border border-green-500/30"
        >
          <BookOpen className="w-4 h-4" />
          <span>Learning Center</span>
        </button>

        {/* Events Button */}
        <button
          onClick={() => onViewModeChange?.("events")}
          className="w-full flex items-center gap-2 px-2 py-2 rounded text-sm transition-colors mb-2 hover:bg-sidebar-accent text-sidebar-foreground bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30"
        >
          <Calendar className="w-4 h-4" />
          <span>Events</span>
        </button>

        {/* Community Configuration Button */}
        <button
          onClick={() => onViewModeChange?.("community-config")}
          className="w-full flex items-center gap-2 px-2 py-2 rounded text-sm transition-colors mb-2 hover:bg-sidebar-accent text-sidebar-foreground bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30"
        >
          <Settings className="w-4 h-4" />
          <span>Community Config</span>
        </button>

        {/* Documents Button */}
        <button
          onClick={() => onViewModeChange?.("documents")}
          className="w-full flex items-center gap-2 px-2 py-2 rounded text-sm transition-colors mb-4 hover:bg-sidebar-accent text-sidebar-foreground bg-gradient-to-r from-indigo-500/20 to-blue-500/20 border border-indigo-500/30"
        >
          <Folder className="w-4 h-4" />
          <span>Documents</span>
        </button>

        {/* Chat channels removed - all were non-working */}
      </div>

      {/* Footer */}
      <div className="p-2 border-t border-sidebar-border space-y-1">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
        >
          <Settings className="w-4 h-4 mr-2" />
          Settings
        </Button>
        {onLogout && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onLogout}
            className="w-full justify-start text-red-400 hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        )}
      </div>
    </div>
  )
}
