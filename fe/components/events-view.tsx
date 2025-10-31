"use client"

import { useState } from "react"
import {
  Calendar,
  MapPin,
  Clock,
  Users,
  Star,
  Heart,
  Share,
  Filter,
  Search,
  Plus,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Video,
  Camera,
  Globe,
  Zap,
  Leaf,
  Battery,
  Sun,
  Wind,
  TrendingUp,
  Award,
  MessageSquare,
  Bookmark,
  Tag,
  Settings,
  MoreVertical,
  CheckCircle,
  AlertCircle,
  Info,
  X,
  Edit,
  Trash2,
  Pin,
  Lock,
  Unlock,
  Eye,
  ThumbsUp,
  ThumbsDown,
  Reply,
  Send,
  Download,
  Upload,
  Bell,
  BellOff,
  User,
  Shield,
  Crown,
  Flame,
  TrendingDown,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Lightbulb,
  Wifi,
  Cpu,
  ShoppingCart,
  Trophy,
  Brain,
  BookOpen
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

interface Event {
  id: string
  title: string
  description: string
  date: string
  time: string
  location: string
  address: string
  city: string
  category: "energy" | "trading" | "sustainability" | "technology" | "networking" | "education" | "workshop" | "conference"
  type: "online" | "in-person" | "hybrid"
  organizer: {
    id: string
    name: string
    avatar: string
    role: "admin" | "moderator" | "member" | "verified"
    rating: number
  }
  attendees: number
  maxAttendees?: number
  price: number
  currency: string
  imageUrl?: string
  tags: string[]
  isFeatured: boolean
  isNew: boolean
  isBookmarked: boolean
  isAttending: boolean
  isFull: boolean
  isCancelled: boolean
  isOnline: boolean
  meetingLink?: string
  requirements?: string[]
  agenda?: {
    time: string
    title: string
    description: string
  }[]
  speakers?: {
    name: string
    title: string
    company: string
    avatar: string
  }[]
  rating: number
  reviews: number
  views: number
  shares: number
}

interface EventFilter {
  category: string
  type: string
  dateRange: string
  priceRange: string
  location: string
}

export function EventsView() {
  const [activeTab, setActiveTab] = useState("upcoming")
  const [searchTerm, setSearchTerm] = useState("")
  const [showCreateEvent, setShowCreateEvent] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [filters, setFilters] = useState<EventFilter>({
    category: "all",
    type: "all",
    dateRange: "all",
    priceRange: "all",
    location: "all"
  })

  // Mock events data
  const [events, setEvents] = useState<Event[]>([
    {
      id: "1",
      title: "Solar Energy Workshop: Installation & Maintenance",
      description: "Join us for a comprehensive workshop on solar panel installation, maintenance, and optimization. Learn from industry experts and get hands-on experience with the latest solar technology.",
      date: "2024-02-15",
      time: "10:00 AM - 4:00 PM",
      location: "Green Energy Center",
      address: "123 Renewable Way, San Francisco, CA 94102",
      city: "San Francisco",
      category: "workshop",
      type: "in-person",
      organizer: {
        id: "org1",
        name: "Green Energy Solutions",
        avatar: "GE",
        role: "verified",
        rating: 4.8
      },
      attendees: 45,
      maxAttendees: 50,
      price: 75,
      currency: "USD",
      imageUrl: "/placeholder-event-1.jpg",
      tags: ["solar", "workshop", "hands-on", "maintenance"],
      isFeatured: true,
      isNew: false,
      isBookmarked: false,
      isAttending: false,
      isFull: false,
      isCancelled: false,
      isOnline: false,
      requirements: ["Basic electrical knowledge", "Safety equipment provided"],
      agenda: [
        { time: "10:00 AM", title: "Welcome & Introduction", description: "Overview of solar energy basics" },
        { time: "10:30 AM", title: "Solar Panel Types", description: "Understanding different panel technologies" },
        { time: "11:30 AM", title: "Installation Process", description: "Step-by-step installation guide" },
        { time: "1:00 PM", title: "Lunch Break", description: "Networking and refreshments" },
        { time: "2:00 PM", title: "Hands-on Practice", description: "Practical installation exercises" },
        { time: "3:30 PM", title: "Maintenance & Troubleshooting", description: "Keeping your system running optimally" }
      ],
      speakers: [
        { name: "Sarah Johnson", title: "Senior Solar Engineer", company: "SunPower Corp", avatar: "SJ" },
        { name: "Mike Chen", title: "Installation Specialist", company: "GreenTech Solutions", avatar: "MC" }
      ],
      rating: 4.9,
      reviews: 23,
      views: 456,
      shares: 12
    },
    {
      id: "2",
      title: "Energy Trading Masterclass",
      description: "Master the art of energy trading with our comprehensive online masterclass. Learn advanced strategies, market analysis, and risk management techniques from industry professionals.",
      date: "2024-02-20",
      time: "7:00 PM - 9:00 PM",
      location: "Online Event",
      address: "Virtual Meeting",
      city: "Online",
      category: "education",
      type: "online",
      organizer: {
        id: "org2",
        name: "Energy Trading Academy",
        avatar: "ET",
        role: "verified",
        rating: 4.7
      },
      attendees: 128,
      maxAttendees: 200,
      price: 0,
      currency: "USD",
      imageUrl: "/placeholder-event-2.jpg",
      tags: ["trading", "online", "masterclass", "strategy"],
      isFeatured: false,
      isNew: true,
      isBookmarked: true,
      isAttending: true,
      isFull: false,
      isCancelled: false,
      isOnline: true,
      meetingLink: "https://zoom.us/j/123456789",
      agenda: [
        { time: "7:00 PM", title: "Market Overview", description: "Current energy market trends" },
        { time: "7:30 PM", title: "Trading Strategies", description: "Advanced trading techniques" },
        { time: "8:00 PM", title: "Risk Management", description: "Protecting your investments" },
        { time: "8:30 PM", title: "Q&A Session", description: "Ask the experts" }
      ],
      speakers: [
        { name: "David Rodriguez", title: "Energy Trader", company: "PowerTrade Inc", avatar: "DR" },
        { name: "Lisa Wang", title: "Market Analyst", company: "EnergyInsights", avatar: "LW" }
      ],
      rating: 4.6,
      reviews: 18,
      views: 234,
      shares: 8
    },
    {
      id: "3",
      title: "Sustainable Energy Conference 2024",
      description: "Join industry leaders, researchers, and innovators for the largest sustainable energy conference of the year. Discover the latest trends, technologies, and opportunities in renewable energy.",
      date: "2024-03-10",
      time: "9:00 AM - 6:00 PM",
      location: "Convention Center",
      address: "456 Innovation Blvd, Austin, TX 78701",
      city: "Austin",
      category: "conference",
      type: "hybrid",
      organizer: {
        id: "org3",
        name: "Sustainable Energy Foundation",
        avatar: "SE",
        role: "admin",
        rating: 4.9
      },
      attendees: 450,
      maxAttendees: 500,
      price: 299,
      currency: "USD",
      imageUrl: "/placeholder-event-3.jpg",
      tags: ["conference", "sustainability", "networking", "innovation"],
      isFeatured: true,
      isNew: false,
      isBookmarked: false,
      isAttending: false,
      isFull: false,
      isCancelled: false,
      isOnline: false,
      agenda: [
        { time: "9:00 AM", title: "Opening Keynote", description: "Future of Sustainable Energy" },
        { time: "10:30 AM", title: "Panel Discussion", description: "Industry Leaders Roundtable" },
        { time: "12:00 PM", title: "Lunch & Networking", description: "Connect with peers" },
        { time: "1:30 PM", title: "Breakout Sessions", description: "Choose your focus area" },
        { time: "3:00 PM", title: "Technology Showcase", description: "Latest innovations" },
        { time: "4:30 PM", title: "Closing Remarks", description: "Next steps and action items" }
      ],
      speakers: [
        { name: "Dr. Maria Santos", title: "Chief Scientist", company: "Renewable Research Lab", avatar: "MS" },
        { name: "James Wilson", title: "CEO", company: "CleanTech Ventures", avatar: "JW" },
        { name: "Anna Thompson", title: "Policy Director", company: "Green Energy Coalition", avatar: "AT" }
      ],
      rating: 4.8,
      reviews: 67,
      views: 1234,
      shares: 45
    },
    {
      id: "4",
      title: "Wind Energy Technology Meetup",
      description: "Monthly meetup for wind energy enthusiasts, professionals, and researchers. Share knowledge, discuss latest developments, and network with like-minded individuals.",
      date: "2024-02-25",
      time: "6:00 PM - 8:00 PM",
      location: "Tech Hub",
      address: "789 Innovation St, Seattle, WA 98101",
      city: "Seattle",
      category: "networking",
      type: "in-person",
      organizer: {
        id: "org4",
        name: "Wind Energy Society",
        avatar: "WE",
        role: "moderator",
        rating: 4.5
      },
      attendees: 25,
      maxAttendees: 30,
      price: 0,
      currency: "USD",
      imageUrl: "/placeholder-event-4.jpg",
      tags: ["wind", "networking", "technology", "monthly"],
      isFeatured: false,
      isNew: false,
      isBookmarked: true,
      isAttending: false,
      isFull: false,
      isCancelled: false,
      isOnline: false,
      rating: 4.4,
      reviews: 12,
      views: 89,
      shares: 3
    },
    {
      id: "5",
      title: "Battery Storage Innovation Summit",
      description: "Explore the latest breakthroughs in battery storage technology, from grid-scale systems to residential solutions. Connect with innovators and investors in the energy storage space.",
      date: "2024-03-05",
      time: "8:00 AM - 5:00 PM",
      location: "Innovation Center",
      address: "321 Battery Blvd, San Diego, CA 92101",
      city: "San Diego",
      category: "technology",
      type: "in-person",
      organizer: {
        id: "org5",
        name: "Battery Innovation Lab",
        avatar: "BI",
        role: "verified",
        rating: 4.7
      },
      attendees: 180,
      maxAttendees: 200,
      price: 150,
      currency: "USD",
      imageUrl: "/placeholder-event-5.jpg",
      tags: ["battery", "innovation", "technology", "summit"],
      isFeatured: false,
      isNew: true,
      isBookmarked: false,
      isAttending: false,
      isFull: false,
      isCancelled: false,
      isOnline: false,
      rating: 4.6,
      reviews: 34,
      views: 567,
      shares: 19
    }
  ])

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "energy":
        return <Zap className="w-4 h-4 text-yellow-500" />
      case "trading":
        return <TrendingUp className="w-4 h-4 text-green-500" />
      case "sustainability":
        return <Leaf className="w-4 h-4 text-green-500" />
      case "technology":
        return <Cpu className="w-4 h-4 text-blue-500" />
      case "networking":
        return <Users className="w-4 h-4 text-purple-500" />
      case "education":
        return <BookOpen className="w-4 h-4 text-blue-500" />
      case "workshop":
        return <Settings className="w-4 h-4 text-orange-500" />
      case "conference":
        return <Globe className="w-4 h-4 text-red-500" />
      default:
        return <Calendar className="w-4 h-4 text-gray-500" />
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "energy":
        return "bg-yellow-500/20 text-yellow-700 border-yellow-500/30"
      case "trading":
        return "bg-green-500/20 text-green-700 border-green-500/30"
      case "sustainability":
        return "bg-green-500/20 text-green-700 border-green-500/30"
      case "technology":
        return "bg-blue-500/20 text-blue-700 border-blue-500/30"
      case "networking":
        return "bg-purple-500/20 text-purple-700 border-purple-500/30"
      case "education":
        return "bg-blue-500/20 text-blue-700 border-blue-500/30"
      case "workshop":
        return "bg-orange-500/20 text-orange-700 border-orange-500/30"
      case "conference":
        return "bg-red-500/20 text-red-700 border-red-500/30"
      default:
        return "bg-gray-500/20 text-gray-700 border-gray-500/30"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "online":
        return <Video className="w-4 h-4 text-blue-500" />
      case "in-person":
        return <MapPin className="w-4 h-4 text-green-500" />
      case "hybrid":
        return <Globe className="w-4 h-4 text-purple-500" />
      default:
        return <Calendar className="w-4 h-4 text-gray-500" />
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

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesCategory = filters.category === "all" || event.category === filters.category
    const matchesType = filters.type === "all" || event.type === filters.type
    const matchesLocation = filters.location === "all" || event.city.toLowerCase().includes(filters.location.toLowerCase())
    
    return matchesSearch && matchesCategory && matchesType && matchesLocation
  })

  const handleBookmark = (eventId: string) => {
    setEvents(prev => prev.map(event => 
      event.id === eventId 
        ? { ...event, isBookmarked: !event.isBookmarked }
        : event
    ))
  }

  const handleAttend = (eventId: string) => {
    setEvents(prev => prev.map(event => 
      event.id === eventId 
        ? { ...event, isAttending: !event.isAttending, attendees: event.isAttending ? event.attendees - 1 : event.attendees + 1 }
        : event
    ))
  }

  const handleShare = (eventId: string) => {
    setEvents(prev => prev.map(event => 
      event.id === eventId 
        ? { ...event, shares: event.shares + 1 }
        : event
    ))
  }

  return (
    <div className="flex-1 overflow-y-auto bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Community Events</h1>
              <p className="text-muted-foreground">Discover, join, and create energy community events</p>
            </div>
            <Button onClick={() => setShowCreateEvent(true)} className="bg-primary hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-2" />
              Create Event
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="p-6 bg-card border border-border mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search events, topics, or locations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                className="px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="all">All Categories</option>
                <option value="energy">Energy</option>
                <option value="trading">Trading</option>
                <option value="sustainability">Sustainability</option>
                <option value="technology">Technology</option>
                <option value="networking">Networking</option>
                <option value="education">Education</option>
                <option value="workshop">Workshop</option>
                <option value="conference">Conference</option>
              </select>
              <select
                value={filters.type}
                onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                className="px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="all">All Types</option>
                <option value="online">Online</option>
                <option value="in-person">In-Person</option>
                <option value="hybrid">Hybrid</option>
              </select>
              <select
                value={filters.location}
                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                className="px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="all">All Locations</option>
                <option value="san francisco">San Francisco</option>
                <option value="austin">Austin</option>
                <option value="seattle">Seattle</option>
                <option value="san diego">San Diego</option>
                <option value="online">Online</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Events Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="featured">Featured</TabsTrigger>
            <TabsTrigger value="bookmarked">Bookmarked</TabsTrigger>
            <TabsTrigger value="my-events">My Events</TabsTrigger>
          </TabsList>

          {/* Upcoming Events */}
          <TabsContent value="upcoming" className="space-y-6">
            {filteredEvents.map((event) => (
              <Card key={event.id} className="p-6 bg-card border border-border hover:shadow-lg transition-shadow">
                <div className="flex gap-6">
                  {/* Event Image */}
                  <div className="w-48 h-32 bg-gradient-to-br from-primary/20 to-primary/5 rounded-lg flex items-center justify-center flex-shrink-0">
                    <div className="w-16 h-16 bg-primary/20 rounded-lg flex items-center justify-center">
                      <Calendar className="w-8 h-8 text-primary" />
                    </div>
                  </div>

                  {/* Event Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Badge className={cn("text-xs", getCategoryColor(event.category))}>
                          {getCategoryIcon(event.category)}
                          <span className="ml-1 capitalize">{event.category}</span>
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {getTypeIcon(event.type)}
                          <span className="ml-1 capitalize">{event.type}</span>
                        </Badge>
                        {event.isFeatured && <Badge variant="default" className="bg-yellow-500 text-xs">Featured</Badge>}
                        {event.isNew && <Badge variant="default" className="bg-blue-500 text-xs">New</Badge>}
                        {event.isFull && <Badge variant="destructive" className="text-xs">Full</Badge>}
                        {event.isCancelled && <Badge variant="destructive" className="text-xs">Cancelled</Badge>}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleBookmark(event.id)}
                          className={cn(
                            "h-8 w-8 p-0",
                            event.isBookmarked ? "text-red-500 hover:text-red-600" : "text-muted-foreground hover:text-red-500"
                          )}
                        >
                          <Heart className={cn("w-4 h-4", event.isBookmarked && "fill-current")} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleShare(event.id)}
                          className="h-8 w-8 p-0 text-muted-foreground hover:text-primary"
                        >
                          <Share className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-primary">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <h3 className="text-xl font-semibold text-foreground mb-2 hover:text-primary cursor-pointer">
                      {event.title}
                    </h3>

                    <p className="text-muted-foreground mb-4 line-clamp-2">
                      {event.description}
                    </p>

                    <div className="flex items-center gap-6 text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{event.date}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{event.time}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span>{event.location}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>{event.attendees}{event.maxAttendees && `/${event.maxAttendees}`} attendees</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold">
                            {event.organizer.avatar}
                          </div>
                          <span className="text-sm font-medium">{event.organizer.name}</span>
                          {getRoleIcon(event.organizer.role)}
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500" />
                            <span className="text-sm">{event.organizer.rating}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Eye className="w-4 h-4" />
                          <span className="text-sm">{event.views} views</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Share className="w-4 h-4" />
                          <span className="text-sm">{event.shares} shares</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <div className="text-lg font-semibold text-foreground">
                            {event.price === 0 ? "Free" : `${event.currency} ${event.price}`}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {event.rating} ⭐ ({event.reviews} reviews)
                          </div>
                        </div>
                        <Button
                          onClick={() => handleAttend(event.id)}
                          className={cn(
                            "min-w-[100px]",
                            event.isAttending 
                              ? "bg-green-500 hover:bg-green-600" 
                              : "bg-primary hover:bg-primary/90"
                          )}
                          disabled={event.isFull || event.isCancelled}
                        >
                          {event.isAttending ? "Attending" : "Attend"}
                        </Button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1 mt-4">
                      {event.tags.map(tag => (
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

          {/* Featured Events */}
          <TabsContent value="featured" className="space-y-6">
            {filteredEvents.filter(event => event.isFeatured).map((event) => (
              <Card key={event.id} className="p-6 bg-card border border-border hover:shadow-lg transition-shadow">
                {/* Same event content as above */}
                <div className="flex gap-6">
                  <div className="w-48 h-32 bg-gradient-to-br from-primary/20 to-primary/5 rounded-lg flex items-center justify-center flex-shrink-0">
                    <div className="w-16 h-16 bg-primary/20 rounded-lg flex items-center justify-center">
                      <Calendar className="w-8 h-8 text-primary" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Badge className={cn("text-xs", getCategoryColor(event.category))}>
                          {getCategoryIcon(event.category)}
                          <span className="ml-1 capitalize">{event.category}</span>
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {getTypeIcon(event.type)}
                          <span className="ml-1 capitalize">{event.type}</span>
                        </Badge>
                        <Badge variant="default" className="bg-yellow-500 text-xs">Featured</Badge>
                      </div>
                    </div>
                    <h3 className="text-xl font-semibold text-foreground mb-2">{event.title}</h3>
                    <p className="text-muted-foreground mb-4">{event.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="text-lg font-semibold text-foreground">
                        {event.price === 0 ? "Free" : `${event.currency} ${event.price}`}
                      </div>
                      <Button className="bg-primary hover:bg-primary/90">
                        Learn More
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </TabsContent>

          {/* Bookmarked Events */}
          <TabsContent value="bookmarked" className="space-y-6">
            {filteredEvents.filter(event => event.isBookmarked).length > 0 ? (
              filteredEvents.filter(event => event.isBookmarked).map((event) => (
                <Card key={event.id} className="p-6 bg-card border border-border hover:shadow-lg transition-shadow">
                  {/* Same event content as above */}
                  <div className="flex gap-6">
                    <div className="w-48 h-32 bg-gradient-to-br from-primary/20 to-primary/5 rounded-lg flex items-center justify-center flex-shrink-0">
                      <div className="w-16 h-16 bg-primary/20 rounded-lg flex items-center justify-center">
                        <Calendar className="w-8 h-8 text-primary" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl font-semibold text-foreground mb-2">{event.title}</h3>
                      <p className="text-muted-foreground mb-4">{event.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="text-lg font-semibold text-foreground">
                          {event.price === 0 ? "Free" : `${event.currency} ${event.price}`}
                        </div>
                        <Button className="bg-primary hover:bg-primary/90">
                          View Details
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <div className="text-center py-12">
                <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No Bookmarked Events</h3>
                <p className="text-muted-foreground">Bookmark events you're interested in to see them here</p>
              </div>
            )}
          </TabsContent>

          {/* My Events */}
          <TabsContent value="my-events" className="space-y-6">
            <div className="text-center py-12">
              <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">My Events</h3>
              <p className="text-muted-foreground">Events you're organizing or attending will appear here</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
