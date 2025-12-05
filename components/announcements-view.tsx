"use client"

import { useState } from "react"
import {
  Bell,
  AlertTriangle,
  CheckCircle,
  Info,
  Star,
  Calendar,
  Users,
  Zap,
  TrendingUp,
  Shield,
  Megaphone,
  Filter,
  Search,
  Pin,
  Archive,
  MoreVertical
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

interface Announcement {
  id: string
  title: string
  content: string
  type: "urgent" | "info" | "success" | "warning" | "maintenance"
  priority: "high" | "medium" | "low"
  author: string
  authorRole: "admin" | "moderator" | "system"
  timestamp: string
  isPinned: boolean
  isRead: boolean
  tags: string[]
  affectedUsers?: number
  expiresAt?: string
}

export function AnnouncementsView() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState<"all" | "urgent" | "info" | "success" | "warning" | "maintenance">("all")
  const [filterPriority, setFilterPriority] = useState<"all" | "high" | "medium" | "low">("all")
  const [activeTab, setActiveTab] = useState("all")

  // Mock announcements data
  const [announcements, setAnnouncements] = useState<Announcement[]>([
    {
      id: "1",
      title: "Grid Maintenance Scheduled - Sunday 2AM-4AM",
      content: "Scheduled maintenance will affect grid connectivity. All users should prepare for potential energy storage during this period. Backup systems will be activated automatically.",
      type: "maintenance",
      priority: "high",
      author: "Grid Operations Team",
      authorRole: "admin",
      timestamp: "2 hours ago",
      isPinned: true,
      isRead: false,
      tags: ["grid", "maintenance", "scheduled"],
      affectedUsers: 1247,
      expiresAt: "2024-01-15T06:00:00Z"
    },
    {
      id: "2",
      title: "Peak Energy Pricing Active - 3x Bonus Credits",
      content: "Due to high demand, energy exports are earning 3x bonus credits. This is an excellent opportunity to maximize your energy trading profits.",
      type: "info",
      priority: "medium",
      author: "Energy Analytics",
      authorRole: "system",
      timestamp: "4 hours ago",
      isPinned: false,
      isRead: true,
      tags: ["pricing", "bonus", "trading"],
      affectedUsers: 892
    },
    {
      id: "3",
      title: "Community Carbon Offset Milestone Reached!",
      content: "Congratulations! Our community has collectively offset 50 tons of CO2 this month, exceeding our target by 25%. Thank you for your continued commitment to sustainability.",
      type: "success",
      priority: "medium",
      author: "Sustainability Team",
      authorRole: "moderator",
      timestamp: "1 day ago",
      isPinned: true,
      isRead: true,
      tags: ["carbon", "milestone", "sustainability"],
      affectedUsers: 2156
    },
    {
      id: "4",
      title: "New Smart Meter Integration Available",
      content: "Upgrade your smart meter to the latest version for improved energy tracking and automated trading features. Contact support for installation assistance.",
      type: "info",
      priority: "low",
      author: "Device Management",
      authorRole: "admin",
      timestamp: "2 days ago",
      isPinned: false,
      isRead: false,
      tags: ["smart-meter", "upgrade", "integration"],
      affectedUsers: 634
    },
    {
      id: "5",
      title: "Weather Alert - High Wind Conditions Expected",
      content: "Strong winds forecasted for the next 48 hours. Wind energy production will be significantly increased. Consider adjusting your energy storage strategy.",
      type: "warning",
      priority: "high",
      author: "Weather Monitoring",
      authorRole: "system",
      timestamp: "3 days ago",
      isPinned: false,
      isRead: true,
      tags: ["weather", "wind", "production"],
      affectedUsers: 1873
    },
    {
      id: "6",
      title: "Energy Trading Platform Update",
      content: "New features include real-time price alerts, automated trading strategies, and enhanced security measures. The update will be deployed tonight at midnight.",
      type: "info",
      priority: "medium",
      author: "Platform Team",
      authorRole: "admin",
      timestamp: "4 days ago",
      isPinned: false,
      isRead: false,
      tags: ["platform", "update", "features"],
      affectedUsers: 2156
    }
  ])

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "urgent":
        return <AlertTriangle className="w-4 h-4 text-red-500" />
      case "info":
        return <Info className="w-4 h-4 text-blue-500" />
      case "success":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "warning":
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />
      case "maintenance":
        return <Shield className="w-4 h-4 text-purple-500" />
      default:
        return <Bell className="w-4 h-4 text-gray-500" />
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "urgent":
        return "border-red-500/50 bg-red-500/10"
      case "info":
        return "border-blue-500/50 bg-blue-500/10"
      case "success":
        return "border-green-500/50 bg-green-500/10"
      case "warning":
        return "border-yellow-500/50 bg-yellow-500/10"
      case "maintenance":
        return "border-purple-500/50 bg-purple-500/10"
      default:
        return "border-gray-500/50 bg-gray-500/10"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-500"
      case "medium":
        return "bg-yellow-500"
      case "low":
        return "bg-green-500"
      default:
        return "bg-gray-500"
    }
  }

  const getAuthorRoleIcon = (role: string) => {
    switch (role) {
      case "admin":
        return <Shield className="w-3 h-3 text-red-500" />
      case "moderator":
        return <Star className="w-3 h-3 text-blue-500" />
      case "system":
        return <Zap className="w-3 h-3 text-purple-500" />
      default:
        return <Users className="w-3 h-3 text-gray-500" />
    }
  }

  const filteredAnnouncements = announcements.filter(announcement => {
    const matchesSearch = announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         announcement.content.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === "all" || announcement.type === filterType
    const matchesPriority = filterPriority === "all" || announcement.priority === filterPriority
    
    return matchesSearch && matchesType && matchesPriority
  })

  const pinnedAnnouncements = filteredAnnouncements.filter(a => a.isPinned)
  const regularAnnouncements = filteredAnnouncements.filter(a => !a.isPinned)
  const unreadCount = announcements.filter(a => !a.isRead).length

  const markAsRead = (id: string) => {
    setAnnouncements(prev => 
      prev.map(announcement => 
        announcement.id === id 
          ? { ...announcement, isRead: true }
          : announcement
      )
    )
  }

  const togglePin = (id: string) => {
    setAnnouncements(prev => 
      prev.map(announcement => 
        announcement.id === id 
          ? { ...announcement, isPinned: !announcement.isPinned }
          : announcement
      )
    )
  }

  return (
    <div className="flex-1 overflow-y-auto bg-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Community Announcements</h1>
              <p className="text-muted-foreground">Stay updated with the latest energy community news and alerts</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-blue-500/20 text-blue-500">
                <Bell className="w-3 h-3 mr-1" />
                {unreadCount} unread
              </Badge>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="p-4 bg-card border border-border mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search announcements..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="all">All Types</option>
                <option value="urgent">Urgent</option>
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="maintenance">Maintenance</option>
              </select>
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value as any)}
                className="px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="all">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Announcements Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">All ({filteredAnnouncements.length})</TabsTrigger>
            <TabsTrigger value="pinned">Pinned ({pinnedAnnouncements.length})</TabsTrigger>
            <TabsTrigger value="unread">Unread ({unreadCount})</TabsTrigger>
            <TabsTrigger value="urgent">Urgent</TabsTrigger>
          </TabsList>

          {/* All Announcements */}
          <TabsContent value="all" className="space-y-4">
            {/* Pinned Announcements */}
            {pinnedAnnouncements.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <Pin className="w-5 h-5 text-yellow-500" />
                  Pinned Announcements
                </h3>
                {pinnedAnnouncements.map((announcement) => (
                  <Card key={announcement.id} className={cn("p-6 border-l-4", getTypeColor(announcement.type))}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        {getTypeIcon(announcement.type)}
                        <div>
                          <h3 className="font-semibold text-foreground flex items-center gap-2">
                            {announcement.title}
                            <Pin className="w-4 h-4 text-yellow-500" />
                          </h3>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{announcement.author}</span>
                            {getAuthorRoleIcon(announcement.authorRole)}
                            <span>•</span>
                            <span>{announcement.timestamp}</span>
                            <div className={cn("w-2 h-2 rounded-full", getPriorityColor(announcement.priority))} />
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => togglePin(announcement.id)}>
                          <Pin className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-foreground mb-4">{announcement.content}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {announcement.tags.map(tag => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      {announcement.affectedUsers && (
                        <span className="text-sm text-muted-foreground">
                          {announcement.affectedUsers} users affected
                        </span>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {/* Regular Announcements */}
            {regularAnnouncements.length > 0 && (
              <div className="space-y-4">
                {pinnedAnnouncements.length > 0 && (
                  <h3 className="text-lg font-semibold text-foreground">Recent Announcements</h3>
                )}
                {regularAnnouncements.map((announcement) => (
                  <Card key={announcement.id} className={cn("p-6 border-l-4", getTypeColor(announcement.type))}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        {getTypeIcon(announcement.type)}
                        <div>
                          <h3 className="font-semibold text-foreground">{announcement.title}</h3>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{announcement.author}</span>
                            {getAuthorRoleIcon(announcement.authorRole)}
                            <span>•</span>
                            <span>{announcement.timestamp}</span>
                            <div className={cn("w-2 h-2 rounded-full", getPriorityColor(announcement.priority))} />
                            {!announcement.isRead && (
                              <Badge variant="default" className="bg-blue-500 text-xs">New</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => togglePin(announcement.id)}>
                          <Pin className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-foreground mb-4">{announcement.content}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {announcement.tags.map(tag => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      {announcement.affectedUsers && (
                        <span className="text-sm text-muted-foreground">
                          {announcement.affectedUsers} users affected
                        </span>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Pinned Tab */}
          <TabsContent value="pinned" className="space-y-4">
            {pinnedAnnouncements.length > 0 ? (
              pinnedAnnouncements.map((announcement) => (
                <Card key={announcement.id} className={cn("p-6 border-l-4", getTypeColor(announcement.type))}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {getTypeIcon(announcement.type)}
                      <div>
                        <h3 className="font-semibold text-foreground flex items-center gap-2">
                          {announcement.title}
                          <Pin className="w-4 h-4 text-yellow-500" />
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{announcement.author}</span>
                          {getAuthorRoleIcon(announcement.authorRole)}
                          <span>•</span>
                          <span>{announcement.timestamp}</span>
                          <div className={cn("w-2 h-2 rounded-full", getPriorityColor(announcement.priority))} />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={() => togglePin(announcement.id)}>
                        <Pin className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-foreground mb-4">{announcement.content}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {announcement.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    {announcement.affectedUsers && (
                      <span className="text-sm text-muted-foreground">
                        {announcement.affectedUsers} users affected
                      </span>
                    )}
                  </div>
                </Card>
              ))
            ) : (
              <div className="text-center py-12">
                <Pin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No Pinned Announcements</h3>
                <p className="text-muted-foreground">Pin important announcements to keep them at the top</p>
              </div>
            )}
          </TabsContent>

          {/* Unread Tab */}
          <TabsContent value="unread" className="space-y-4">
            {announcements.filter(a => !a.isRead).length > 0 ? (
              announcements.filter(a => !a.isRead).map((announcement) => (
                <Card key={announcement.id} className={cn("p-6 border-l-4", getTypeColor(announcement.type))}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {getTypeIcon(announcement.type)}
                      <div>
                        <h3 className="font-semibold text-foreground">{announcement.title}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{announcement.author}</span>
                          {getAuthorRoleIcon(announcement.authorRole)}
                          <span>•</span>
                          <span>{announcement.timestamp}</span>
                          <div className={cn("w-2 h-2 rounded-full", getPriorityColor(announcement.priority))} />
                          <Badge variant="default" className="bg-blue-500 text-xs">Unread</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={() => markAsRead(announcement.id)}>
                        <CheckCircle className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => togglePin(announcement.id)}>
                        <Pin className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-foreground mb-4">{announcement.content}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {announcement.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    {announcement.affectedUsers && (
                      <span className="text-sm text-muted-foreground">
                        {announcement.affectedUsers} users affected
                      </span>
                    )}
                  </div>
                </Card>
              ))
            ) : (
              <div className="text-center py-12">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">All Caught Up!</h3>
                <p className="text-muted-foreground">You have no unread announcements</p>
              </div>
            )}
          </TabsContent>

          {/* Urgent Tab */}
          <TabsContent value="urgent" className="space-y-4">
            {announcements.filter(a => a.type === "urgent" || a.priority === "high").length > 0 ? (
              announcements.filter(a => a.type === "urgent" || a.priority === "high").map((announcement) => (
                <Card key={announcement.id} className={cn("p-6 border-l-4", getTypeColor(announcement.type))}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {getTypeIcon(announcement.type)}
                      <div>
                        <h3 className="font-semibold text-foreground">{announcement.title}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{announcement.author}</span>
                          {getAuthorRoleIcon(announcement.authorRole)}
                          <span>•</span>
                          <span>{announcement.timestamp}</span>
                          <div className={cn("w-2 h-2 rounded-full", getPriorityColor(announcement.priority))} />
                          <Badge variant="destructive" className="text-xs">Urgent</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={() => togglePin(announcement.id)}>
                        <Pin className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-foreground mb-4">{announcement.content}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {announcement.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    {announcement.affectedUsers && (
                      <span className="text-sm text-muted-foreground">
                        {announcement.affectedUsers} users affected
                      </span>
                    )}
                  </div>
                </Card>
              ))
            ) : (
              <div className="text-center py-12">
                <Shield className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No Urgent Announcements</h3>
                <p className="text-muted-foreground">All systems are running smoothly</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
