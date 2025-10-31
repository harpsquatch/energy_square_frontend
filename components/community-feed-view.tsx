"use client"

import { useState } from "react"
import {
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Share,
  Bookmark,
  Flag,
  MoreVertical,
  Plus,
  Search,
  Filter,
  TrendingUp,
  Clock,
  Users,
  Award,
  Zap,
  Leaf,
  Battery,
  Sun,
  Wind,
  Globe,
  AlertTriangle,
  CheckCircle,
  Info,
  Star,
  Heart,
  Reply,
  Edit,
  Trash2,
  Pin,
  Lock,
  Unlock,
  Eye,
  MessageCircle,
  ChevronUp,
  ChevronDown,
  SortAsc,
  SortDesc,
  Calendar,
  Tag,
  User,
  Shield,
  Crown,
  Flame,
  TrendingDown,
  X
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

interface User {
  id: string
  username: string
  displayName: string
  avatar: string
  role: "admin" | "moderator" | "member" | "verified"
  karma: number
  joinDate: string
  isOnline: boolean
}

interface Thread {
  id: string
  title: string
  content: string
  author: User
  timestamp: string
  category: "energy" | "trading" | "technology" | "sustainability" | "general" | "help" | "announcement"
  tags: string[]
  upvotes: number
  downvotes: number
  comments: number
  views: number
  isPinned: boolean
  isLocked: boolean
  isHot: boolean
  isNew: boolean
  flair?: string
  imageUrl?: string
  poll?: {
    question: string
    options: { text: string; votes: number }[]
    totalVotes: number
    expiresAt: string
  }
}

interface Comment {
  id: string
  content: string
  author: User
  timestamp: string
  upvotes: number
  downvotes: number
  replies: Comment[]
  isEdited: boolean
  isPinned: boolean
  parentId?: string
}

export function CommunityFeedView() {
  const [activeTab, setActiveTab] = useState("hot")
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState<"all" | Thread["category"]>("all")
  const [showCreateThread, setShowCreateThread] = useState(false)
  const [selectedThread, setSelectedThread] = useState<Thread | null>(null)
  const [newThread, setNewThread] = useState({
    title: "",
    content: "",
    category: "general" as Thread["category"],
    tags: ""
  })

  // Mock users
  const currentUser: User = {
    id: "user_001",
    username: "energypro",
    displayName: "Energy Pro",
    avatar: "EP",
    role: "verified",
    karma: 15420,
    joinDate: "2023-01-15",
    isOnline: true
  }

  // Mock threads data
  const [threads, setThreads] = useState<Thread[]>([
    {
      id: "1",
      title: "My Solar Setup Generated 50kWh Today! 🌞",
      content: "Just wanted to share my excitement! My 8kW solar array with battery storage generated 50kWh today, and I was able to sell 35kWh back to the grid at peak rates. The smart inverter optimization really made a difference. Anyone else seeing similar results?",
      author: {
        id: "user_002",
        username: "solar_master",
        displayName: "Solar Master",
        avatar: "SM",
        role: "verified",
        karma: 8920,
        joinDate: "2022-08-20",
        isOnline: true
      },
      timestamp: "2 hours ago",
      category: "energy",
      tags: ["solar", "battery", "optimization", "grid-trading"],
      upvotes: 127,
      downvotes: 3,
      comments: 23,
      views: 456,
      isPinned: false,
      isLocked: false,
      isHot: true,
      isNew: false,
      flair: "Solar Expert",
      imageUrl: "/placeholder-solar.jpg"
    },
    {
      id: "2",
      title: "Energy Trading Strategy Discussion",
      content: "I've been experimenting with different energy trading strategies and wanted to get the community's input. What's your approach to timing your energy sales? Do you use any automated tools or rely on market analysis?",
      author: {
        id: "user_003",
        username: "trader_joe",
        displayName: "Trader Joe",
        avatar: "TJ",
        role: "member",
        karma: 3420,
        joinDate: "2023-03-15",
        isOnline: false
      },
      timestamp: "4 hours ago",
      category: "trading",
      tags: ["trading", "strategy", "automation", "market-analysis"],
      upvotes: 89,
      downvotes: 7,
      comments: 45,
      views: 234,
      isPinned: false,
      isLocked: false,
      isHot: false,
      isNew: true,
      flair: "Active Trader"
    },
    {
      id: "3",
      title: "Community Carbon Offset Challenge - Week 3 Results",
      content: "Amazing progress this week! We collectively offset 2.3 tons of CO2, bringing our monthly total to 6.8 tons. The top contributors this week were @wind_farmer and @solar_enthusiast. Keep up the great work!",
      author: {
        id: "user_004",
        username: "eco_moderator",
        displayName: "Eco Moderator",
        avatar: "EM",
        role: "moderator",
        karma: 12500,
        joinDate: "2022-01-10",
        isOnline: true
      },
      timestamp: "6 hours ago",
      category: "sustainability",
      tags: ["carbon-offset", "challenge", "community", "sustainability"],
      upvotes: 156,
      downvotes: 2,
      comments: 67,
      views: 789,
      isPinned: true,
      isLocked: false,
      isHot: true,
      isNew: false,
      flair: "Community Leader"
    },
    {
      id: "4",
      title: "New Smart Home Integration - Need Help",
      content: "I'm trying to integrate my smart home system with the energy trading platform. Has anyone successfully connected Home Assistant to the API? I'm getting authentication errors and could use some guidance.",
      author: {
        id: "user_005",
        username: "tech_newbie",
        displayName: "Tech Newbie",
        avatar: "TN",
        role: "member",
        karma: 890,
        joinDate: "2024-01-05",
        isOnline: true
      },
      timestamp: "8 hours ago",
      category: "help",
      tags: ["smart-home", "api", "integration", "help"],
      upvotes: 34,
      downvotes: 1,
      comments: 12,
      views: 123,
      isPinned: false,
      isLocked: false,
      isHot: false,
      isNew: true
    },
    {
      id: "5",
      title: "Wind Energy Production Forecast - This Week",
      content: "Based on weather patterns and historical data, we're expecting strong wind energy production this week. Peak generation is forecasted for Wednesday and Thursday. This could be a great opportunity for energy trading!",
      author: {
        id: "user_006",
        username: "weather_analyst",
        displayName: "Weather Analyst",
        avatar: "WA",
        role: "verified",
        karma: 6780,
        joinDate: "2022-11-30",
        isOnline: false
      },
      timestamp: "1 day ago",
      category: "energy",
      tags: ["wind", "forecast", "weather", "trading-opportunity"],
      upvotes: 78,
      downvotes: 4,
      comments: 19,
      views: 345,
      isPinned: false,
      isLocked: false,
      isHot: false,
      isNew: false,
      flair: "Weather Expert"
    }
  ])

  // Mock comments data
  const [comments, setComments] = useState<Comment[]>([
    {
      id: "c1",
      content: "That's impressive! What's your battery capacity? I'm considering upgrading my storage system.",
      author: {
        id: "user_007",
        username: "battery_enthusiast",
        displayName: "Battery Enthusiast",
        avatar: "BE",
        role: "member",
        karma: 2340,
        joinDate: "2023-06-15",
        isOnline: true
      },
      timestamp: "1 hour ago",
      upvotes: 12,
      downvotes: 0,
      replies: [],
      isEdited: false,
      isPinned: false
    },
    {
      id: "c2",
      content: "I use a 10kWh Tesla Powerwall with my 6kW solar array. The optimization algorithms really help maximize ROI.",
      author: {
        id: "user_002",
        username: "solar_master",
        displayName: "Solar Master",
        avatar: "SM",
        role: "verified",
        karma: 8920,
        joinDate: "2022-08-20",
        isOnline: true
      },
      timestamp: "45 minutes ago",
      upvotes: 8,
      downvotes: 0,
      replies: [],
      isEdited: false,
      isPinned: false
    }
  ])

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "energy":
        return <Zap className="w-4 h-4 text-yellow-500" />
      case "trading":
        return <TrendingUp className="w-4 h-4 text-green-500" />
      case "technology":
        return <Globe className="w-4 h-4 text-blue-500" />
      case "sustainability":
        return <Leaf className="w-4 h-4 text-green-500" />
      case "general":
        return <MessageSquare className="w-4 h-4 text-gray-500" />
      case "help":
        return <AlertTriangle className="w-4 h-4 text-orange-500" />
      case "announcement":
        return <Info className="w-4 h-4 text-blue-500" />
      default:
        return <MessageSquare className="w-4 h-4 text-gray-500" />
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "energy":
        return "bg-yellow-500/20 text-yellow-700 border-yellow-500/30"
      case "trading":
        return "bg-green-500/20 text-green-700 border-green-500/30"
      case "technology":
        return "bg-blue-500/20 text-blue-700 border-blue-500/30"
      case "sustainability":
        return "bg-green-500/20 text-green-700 border-green-500/30"
      case "general":
        return "bg-gray-500/20 text-gray-700 border-gray-500/30"
      case "help":
        return "bg-orange-500/20 text-orange-700 border-orange-500/30"
      case "announcement":
        return "bg-blue-500/20 text-blue-700 border-blue-500/30"
      default:
        return "bg-gray-500/20 text-gray-700 border-gray-500/30"
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin":
        return <Crown className="w-3 h-3 text-red-500" />
      case "moderator":
        return <Shield className="w-3 h-3 text-blue-500" />
      case "verified":
        return <CheckCircle className="w-3 h-3 text-green-500" />
      default:
        return <User className="w-3 h-3 text-gray-500" />
    }
  }

  const filteredThreads = threads.filter(thread => {
    const matchesSearch = thread.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         thread.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         thread.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesCategory = filterCategory === "all" || thread.category === filterCategory
    return matchesSearch && matchesCategory
  })

  const sortedThreads = filteredThreads.sort((a, b) => {
    switch (activeTab) {
      case "hot":
        return (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes)
      case "new":
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      case "top":
        return b.upvotes - a.upvotes
      case "controversial":
        return Math.abs(b.upvotes - b.downvotes) - Math.abs(a.upvotes - a.downvotes)
      default:
        return 0
    }
  })

  const handleVote = (threadId: string, type: "up" | "down") => {
    setThreads(prev => prev.map(thread => {
      if (thread.id === threadId) {
        return {
          ...thread,
          upvotes: type === "up" ? thread.upvotes + 1 : thread.upvotes,
          downvotes: type === "down" ? thread.downvotes + 1 : thread.downvotes
        }
      }
      return thread
    }))
  }

  const handleCreateThread = () => {
    if (newThread.title && newThread.content) {
      const thread: Thread = {
        id: Date.now().toString(),
        title: newThread.title,
        content: newThread.content,
        author: currentUser,
        timestamp: "Just now",
        category: newThread.category,
        tags: newThread.tags.split(",").map(tag => tag.trim()).filter(tag => tag),
        upvotes: 0,
        downvotes: 0,
        comments: 0,
        views: 0,
        isPinned: false,
        isLocked: false,
        isHot: false,
        isNew: true
      }
      setThreads([thread, ...threads])
      setNewThread({ title: "", content: "", category: "general", tags: "" })
      setShowCreateThread(false)
    }
  }

  const handleComment = (threadId: string, content: string) => {
    const comment: Comment = {
      id: Date.now().toString(),
      content,
      author: currentUser,
      timestamp: "Just now",
      upvotes: 0,
      downvotes: 0,
      replies: [],
      isEdited: false,
      isPinned: false
    }
    setComments(prev => [...prev, comment])
    setThreads(prev => prev.map(thread => 
      thread.id === threadId 
        ? { ...thread, comments: thread.comments + 1 }
        : thread
    ))
  }

  return (
    <div className="flex-1 overflow-y-auto bg-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Community Feed</h1>
              <p className="text-muted-foreground">Share ideas, ask questions, and connect with the energy community</p>
            </div>
            <Button onClick={() => setShowCreateThread(true)} className="bg-primary hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-2" />
              Create Thread
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="p-4 bg-card border border-border mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search threads, tags, or users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value as any)}
                className="px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="all">All Categories</option>
                <option value="energy">Energy</option>
                <option value="trading">Trading</option>
                <option value="technology">Technology</option>
                <option value="sustainability">Sustainability</option>
                <option value="general">General</option>
                <option value="help">Help</option>
                <option value="announcement">Announcement</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Create Thread Modal */}
        {showCreateThread && (
          <Card className="p-6 bg-card border border-border mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-foreground">Create New Thread</h2>
              <Button variant="ghost" size="sm" onClick={() => setShowCreateThread(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Title</label>
                <Input
                  placeholder="Enter thread title..."
                  value={newThread.title}
                  onChange={(e) => setNewThread({ ...newThread, title: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Category</label>
                <select
                  value={newThread.category}
                  onChange={(e) => setNewThread({ ...newThread, category: e.target.value as Thread["category"] })}
                  className="w-full p-2 border border-border rounded-md bg-background"
                >
                  <option value="general">General</option>
                  <option value="energy">Energy</option>
                  <option value="trading">Trading</option>
                  <option value="technology">Technology</option>
                  <option value="sustainability">Sustainability</option>
                  <option value="help">Help</option>
                  <option value="announcement">Announcement</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Content</label>
                <Textarea
                  placeholder="Share your thoughts, questions, or experiences..."
                  value={newThread.content}
                  onChange={(e) => setNewThread({ ...newThread, content: e.target.value })}
                  className="min-h-[120px]"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Tags (comma-separated)</label>
                <Input
                  placeholder="solar, battery, trading, etc."
                  value={newThread.tags}
                  onChange={(e) => setNewThread({ ...newThread, tags: e.target.value })}
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleCreateThread} disabled={!newThread.title || !newThread.content}>
                  Create Thread
                </Button>
                <Button variant="outline" onClick={() => setShowCreateThread(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Feed Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="hot">Hot</TabsTrigger>
            <TabsTrigger value="new">New</TabsTrigger>
            <TabsTrigger value="top">Top</TabsTrigger>
            <TabsTrigger value="controversial">Controversial</TabsTrigger>
            <TabsTrigger value="pinned">Pinned</TabsTrigger>
          </TabsList>

          {/* Hot Tab */}
          <TabsContent value="hot" className="space-y-4">
            {sortedThreads.map((thread) => (
              <Card key={thread.id} className="p-6 bg-card border border-border hover:shadow-md transition-shadow">
                <div className="flex gap-4">
                  {/* Voting */}
                  <div className="flex flex-col items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleVote(thread.id, "up")}
                      className="h-8 w-8 p-0 hover:bg-green-500/20"
                    >
                      <ChevronUp className="w-4 h-4 text-green-500" />
                    </Button>
                    <span className="text-sm font-semibold text-foreground">
                      {thread.upvotes - thread.downvotes}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleVote(thread.id, "down")}
                      className="h-8 w-8 p-0 hover:bg-red-500/20"
                    >
                      <ChevronDown className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge className={cn("text-xs", getCategoryColor(thread.category))}>
                          {getCategoryIcon(thread.category)}
                          <span className="ml-1 capitalize">{thread.category}</span>
                        </Badge>
                        {thread.isPinned && <Pin className="w-4 h-4 text-yellow-500" />}
                        {thread.isLocked && <Lock className="w-4 h-4 text-red-500" />}
                        {thread.isHot && <Flame className="w-4 h-4 text-orange-500" />}
                        {thread.isNew && <Badge variant="default" className="bg-blue-500 text-xs">New</Badge>}
                        {thread.flair && (
                          <Badge variant="secondary" className="text-xs">
                            {thread.flair}
                          </Badge>
                        )}
                      </div>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>

                    <h3 className="text-lg font-semibold text-foreground mb-2 hover:text-primary cursor-pointer">
                      {thread.title}
                    </h3>

                    <p className="text-foreground mb-4 line-clamp-3">{thread.content}</p>

                    {thread.imageUrl && (
                      <div className="mb-4">
                        <img
                          src={thread.imageUrl}
                          alt="Thread image"
                          className="w-full max-w-md h-48 object-cover rounded-lg"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold">
                            {thread.author.avatar}
                          </div>
                          <span className="font-medium">{thread.author.displayName}</span>
                          {getRoleIcon(thread.author.role)}
                          <span>{thread.author.karma} karma</span>
                        </div>
                        <span>•</span>
                        <span>{thread.timestamp}</span>
                        <span>•</span>
                        <div className="flex items-center gap-1">
                          <MessageCircle className="w-4 h-4" />
                          <span>{thread.comments} comments</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Eye className="w-4 h-4" />
                          <span>{thread.views} views</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm">
                          <Share className="w-4 h-4 mr-1" />
                          Share
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Bookmark className="w-4 h-4 mr-1" />
                          Save
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Flag className="w-4 h-4 mr-1" />
                          Report
                        </Button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1 mt-3">
                      {thread.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </TabsContent>

          {/* Other tabs would have similar content but different sorting */}
          <TabsContent value="new" className="space-y-4">
            {sortedThreads.map((thread) => (
              <Card key={thread.id} className="p-6 bg-card border border-border hover:shadow-md transition-shadow">
                {/* Same thread content as above */}
                <div className="flex gap-4">
                  <div className="flex flex-col items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleVote(thread.id, "up")}
                      className="h-8 w-8 p-0 hover:bg-green-500/20"
                    >
                      <ChevronUp className="w-4 h-4 text-green-500" />
                    </Button>
                    <span className="text-sm font-semibold text-foreground">
                      {thread.upvotes - thread.downvotes}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleVote(thread.id, "down")}
                      className="h-8 w-8 p-0 hover:bg-red-500/20"
                    >
                      <ChevronDown className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge className={cn("text-xs", getCategoryColor(thread.category))}>
                          {getCategoryIcon(thread.category)}
                          <span className="ml-1 capitalize">{thread.category}</span>
                        </Badge>
                        {thread.isPinned && <Pin className="w-4 h-4 text-yellow-500" />}
                        {thread.isLocked && <Lock className="w-4 h-4 text-red-500" />}
                        {thread.isHot && <Flame className="w-4 h-4 text-orange-500" />}
                        {thread.isNew && <Badge variant="default" className="bg-blue-500 text-xs">New</Badge>}
                        {thread.flair && (
                          <Badge variant="secondary" className="text-xs">
                            {thread.flair}
                          </Badge>
                        )}
                      </div>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>

                    <h3 className="text-lg font-semibold text-foreground mb-2 hover:text-primary cursor-pointer">
                      {thread.title}
                    </h3>

                    <p className="text-foreground mb-4 line-clamp-3">{thread.content}</p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold">
                            {thread.author.avatar}
                          </div>
                          <span className="font-medium">{thread.author.displayName}</span>
                          {getRoleIcon(thread.author.role)}
                          <span>{thread.author.karma} karma</span>
                        </div>
                        <span>•</span>
                        <span>{thread.timestamp}</span>
                        <span>•</span>
                        <div className="flex items-center gap-1">
                          <MessageCircle className="w-4 h-4" />
                          <span>{thread.comments} comments</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Eye className="w-4 h-4" />
                          <span>{thread.views} views</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm">
                          <Share className="w-4 h-4 mr-1" />
                          Share
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Bookmark className="w-4 h-4 mr-1" />
                          Save
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Flag className="w-4 h-4 mr-1" />
                          Report
                        </Button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1 mt-3">
                      {thread.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </TabsContent>

          {/* Top, Controversial, and Pinned tabs would have similar structure */}
          <TabsContent value="top" className="space-y-4">
            <div className="text-center py-12">
              <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Top Threads</h3>
              <p className="text-muted-foreground">Most upvoted threads of all time</p>
            </div>
          </TabsContent>

          <TabsContent value="controversial" className="space-y-4">
            <div className="text-center py-12">
              <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Controversial Threads</h3>
              <p className="text-muted-foreground">Threads with mixed reactions</p>
            </div>
          </TabsContent>

          <TabsContent value="pinned" className="space-y-4">
            <div className="text-center py-12">
              <Pin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Pinned Threads</h3>
              <p className="text-muted-foreground">Important community announcements and discussions</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
