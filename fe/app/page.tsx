"use client"

import { useState, useEffect } from "react"
import { Sidebar } from "@/components/sidebar"
import { LoginView } from "@/components/login-view"
// Removed ChannelView import since chat channels are removed
import { AnnouncementsView } from "@/components/announcements-view"
import { CommunityFeedView } from "@/components/community-feed-view"
import { LearningView } from "@/components/learning-view"
import { EventsView } from "@/components/events-view"
import { DocumentsView } from "@/components/documents-view"
import { UserProfile } from "@/components/user-profile"
import { DashboardView } from "@/components/dashboard-view"
import { UserDashboardView } from "@/components/user-dashboard-view"
import { DeviceManagementView } from "@/components/device-management-view"
import { MarketplaceView } from "@/components/marketplace-view"
import { PaymentView } from "@/components/payment-view"
import { RewardsView } from "@/components/rewards-view"
import { AIAdvisorView } from "@/components/ai-advisor-view"
import { CommunityConfigView } from "@/components/community-config-view"
import { SystemControllerView } from "@/components/system-controller-view"
import DemandResponseView from "@/components/demand-response-view"
import { config } from "@/lib/config"
import { cn } from "@/lib/utils"

interface AuthState {
  isAuthenticated: boolean
  accessToken: string | null
  userId: string | null
  fullName: string | null
  role: string | null
  memberId: string | null
}

export default function Home() {
  const [selectedServer, setSelectedServer] = useState("main")
  const [viewMode, setViewMode] = useState<
    "dashboard" | "user-dashboard" | "devices" | "marketplace" | "rewards" | "ai-advisor" | "announcements" | "community-feed" | "learning" | "events" | "documents" | "community-config" | "system-controller" | "demand-response" | "payments"
  >("user-dashboard")
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    accessToken: null,
    userId: null,
    fullName: null,
    role: null,
    memberId: null,
  })

  // Check for existing auth on mount
  useEffect(() => {
    const token = localStorage.getItem('auth_token')
    const userId = localStorage.getItem('user_id')
    const fullName = localStorage.getItem('full_name')
    const role = localStorage.getItem('role')
    const memberId = localStorage.getItem('member_id')

    if (token && userId) {
      setAuthState({
        isAuthenticated: true,
        accessToken: token,
        userId,
        fullName,
        role,
        memberId,
      })
      
      // Set default view based on role
      // Managers see community dashboard by default, members see their personal dashboard
      if (role === 'manager' || role === 'admin') {
        setViewMode('dashboard')
      } else {
        setViewMode('user-dashboard')
      }
    }
  }, [])

  const handleLoginSuccess = (userData: {
    accessToken: string
    userId: string
    fullName: string
    role: string
    memberId?: string
  }) => {
    setAuthState({
      isAuthenticated: true,
      accessToken: userData.accessToken,
      userId: userData.userId,
      fullName: userData.fullName,
      role: userData.role,
      memberId: userData.memberId || null,
    })
    
    // Set default view based on role after login
    // Managers see community dashboard by default, members see their personal dashboard
    if (userData.role === 'manager' || userData.role === 'admin') {
      setViewMode('dashboard')
    } else {
      setViewMode('user-dashboard')
    }
  }

  const handleLogout = () => {
    // Clear localStorage
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_id')
    localStorage.removeItem('full_name')
    localStorage.removeItem('role')
    localStorage.removeItem('member_id')

    // Reset auth state
    setAuthState({
      isAuthenticated: false,
      accessToken: null,
      userId: null,
      fullName: null,
      role: null,
      memberId: null,
    })
  }

  // Show login if not authenticated
  if (!authState.isAuthenticated) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />
  }

  return (
    <div className={cn(
      "flex h-screen bg-background text-foreground",
      "transition-colors duration-300"
    )}>
      {/* Server Sidebar */}
      <Sidebar 
        selectedServer={selectedServer} 
        onSelectServer={setSelectedServer} 
        onViewModeChange={setViewMode}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {viewMode === "dashboard" ? (
          <DashboardView />
        ) : viewMode === "user-dashboard" ? (
          <UserDashboardView />
        ) : viewMode === "devices" ? (
          <DeviceManagementView />
        ) : viewMode === "marketplace" ? (
          <MarketplaceView />
        ) : viewMode === "payments" ? (
          <PaymentView />
        ) : viewMode === "rewards" ? (
          <RewardsView />
        ) : viewMode === "ai-advisor" ? (
          <AIAdvisorView />
        ) : viewMode === "announcements" ? (
          <AnnouncementsView />
        ) : viewMode === "community-feed" ? (
          <CommunityFeedView />
        ) : viewMode === "learning" ? (
          <LearningView />
        ) : viewMode === "events" ? (
          <EventsView />
        ) : viewMode === "documents" ? (
          <DocumentsView />
        ) : viewMode === "community-config" ? (
          <CommunityConfigView />
        ) : viewMode === "system-controller" ? (
          <SystemControllerView />
        ) : viewMode === "demand-response" ? (
          <DemandResponseView />
        ) : (
          <UserDashboardView />
        )}
      </div>

      {/* User Profile Sidebar */}
      <UserProfile />
    </div>
  )
}
