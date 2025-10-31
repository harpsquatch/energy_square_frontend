"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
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
import { RewardsView } from "@/components/rewards-view"
import { AIAdvisorView } from "@/components/ai-advisor-view"
import { CommunityConfigView } from "@/components/community-config-view"
import { SystemControllerView } from "@/components/system-controller-view"
import { config } from "@/lib/config"
import { cn } from "@/lib/utils"

export default function Home() {
  const [selectedServer, setSelectedServer] = useState("main")
  const [viewMode, setViewMode] = useState<
    "dashboard" | "user-dashboard" | "devices" | "marketplace" | "rewards" | "ai-advisor" | "announcements" | "community-feed" | "learning" | "events" | "documents" | "community-config" | "system-controller"
  >("user-dashboard")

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
        ) : (
          <UserDashboardView />
        )}
      </div>

      {/* User Profile Sidebar */}
      <UserProfile />
    </div>
  )
}
