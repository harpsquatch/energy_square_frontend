"use client"

import { useState } from "react"
import {
  Play,
  ChevronDown,
  ChevronUp,
  Upload,
  Send,
  Phone,
  BookOpen,
  Video,
  HelpCircle,
  Search,
  Filter,
  Clock,
  Users,
  Star,
  Download,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Info,
  Lightbulb,
  Zap,
  Leaf,
  Battery,
  Sun,
  Wind,
  Globe,
  Settings,
  BarChart3,
  TrendingUp,
  Shield,
  Award,
  MessageSquare,
  FileText,
  Headphones,
  Mail,
  Calendar
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

interface Tutorial {
  id: string
  title: string
  description: string
  category: "basics" | "reporting" | "advanced" | "integrations" | "trading" | "energy"
  duration: string
  difficulty: "beginner" | "intermediate" | "advanced"
  thumbnail: string
  videoUrl: string
  views: number
  rating: number
  isNew: boolean
  isFeatured: boolean
  tags: string[]
}

interface FAQ {
  id: string
  question: string
  answer: string
  category: string
  isExpanded: boolean
}

export function LearningView() {
  const [activeCategory, setActiveCategory] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [expandedFAQs, setExpandedFAQs] = useState<Set<string>>(new Set())
  const [contactMessage, setContactMessage] = useState("")
  const [activeTab, setActiveTab] = useState("tutorials")

  // Mock tutorials data
  const tutorials: Tutorial[] = [
    {
      id: "1",
      title: "Getting Started with Energy Trading",
      description: "Learn the basics of energy trading and how to set up your first trade",
      category: "basics",
      duration: "12:30",
      difficulty: "beginner",
      thumbnail: "/placeholder-tutorial-1.jpg",
      videoUrl: "#",
      views: 1247,
      rating: 4.8,
      isNew: true,
      isFeatured: true,
      tags: ["trading", "basics", "getting-started"]
    },
    {
      id: "2",
      title: "Solar Panel Installation Guide",
      description: "Complete walkthrough of solar panel installation and setup",
      category: "energy",
      duration: "25:45",
      difficulty: "intermediate",
      thumbnail: "/placeholder-tutorial-2.jpg",
      videoUrl: "#",
      views: 892,
      rating: 4.9,
      isNew: false,
      isFeatured: true,
      tags: ["solar", "installation", "renewable"]
    },
    {
      id: "3",
      title: "Advanced Trading Strategies",
      description: "Master advanced trading techniques and market analysis",
      category: "advanced",
      duration: "18:20",
      difficulty: "advanced",
      thumbnail: "/placeholder-tutorial-3.jpg",
      videoUrl: "#",
      views: 634,
      rating: 4.7,
      isNew: false,
      isFeatured: false,
      tags: ["trading", "strategies", "advanced"]
    },
    {
      id: "4",
      title: "Smart Home Integration",
      description: "Connect your smart home devices with the energy platform",
      category: "integrations",
      duration: "15:10",
      difficulty: "intermediate",
      thumbnail: "/placeholder-tutorial-4.jpg",
      videoUrl: "#",
      views: 445,
      rating: 4.6,
      isNew: true,
      isFeatured: false,
      tags: ["smart-home", "integration", "automation"]
    },
    {
      id: "5",
      title: "Battery Storage Management",
      description: "Optimize your battery storage system for maximum efficiency",
      category: "energy",
      duration: "22:15",
      difficulty: "intermediate",
      thumbnail: "/placeholder-tutorial-5.jpg",
      videoUrl: "#",
      views: 567,
      rating: 4.8,
      isNew: false,
      isFeatured: true,
      tags: ["battery", "storage", "optimization"]
    },
    {
      id: "6",
      title: "Energy Reporting Dashboard",
      description: "Navigate and use the energy reporting dashboard effectively",
      category: "reporting",
      duration: "14:30",
      difficulty: "beginner",
      thumbnail: "/placeholder-tutorial-6.jpg",
      videoUrl: "#",
      views: 789,
      rating: 4.5,
      isNew: false,
      isFeatured: false,
      tags: ["dashboard", "reporting", "analytics"]
    },
    {
      id: "7",
      title: "Wind Energy Optimization",
      description: "Maximize wind energy production and trading opportunities",
      category: "energy",
      duration: "20:45",
      difficulty: "advanced",
      thumbnail: "/placeholder-tutorial-7.jpg",
      videoUrl: "#",
      views: 234,
      rating: 4.9,
      isNew: true,
      isFeatured: false,
      tags: ["wind", "optimization", "renewable"]
    },
    {
      id: "8",
      title: "API Integration Guide",
      description: "Integrate third-party applications with our energy platform",
      category: "integrations",
      duration: "16:20",
      difficulty: "advanced",
      thumbnail: "/placeholder-tutorial-8.jpg",
      videoUrl: "#",
      views: 345,
      rating: 4.4,
      isNew: false,
      isFeatured: false,
      tags: ["api", "integration", "development"]
    },
    {
      id: "9",
      title: "Carbon Offset Tracking",
      description: "Monitor and report your carbon offset contributions",
      category: "reporting",
      duration: "11:15",
      difficulty: "beginner",
      thumbnail: "/placeholder-tutorial-9.jpg",
      videoUrl: "#",
      views: 456,
      rating: 4.7,
      isNew: false,
      isFeatured: false,
      tags: ["carbon", "sustainability", "tracking"]
    }
  ]

  // Mock FAQs data
  const faqs: FAQ[] = [
    {
      id: "faq1",
      question: "How do I connect my solar panels to the energy trading platform?",
      answer: "To connect your solar panels, first ensure your inverter is compatible with our platform. Then, follow the device setup wizard in your dashboard. You'll need to enter your inverter's IP address and configure the communication protocol. Our support team can help with specific inverter models.",
      category: "setup"
    },
    {
      id: "faq2",
      question: "How do I reset my password?",
      answer: "Click on 'Forgot Password' on the login page, enter your email address, and check your inbox for reset instructions. If you don't receive the email, check your spam folder or contact support.",
      category: "account"
    },
    {
      id: "faq3",
      question: "What should I do if I encounter an error message?",
      answer: "First, try refreshing the page. If the error persists, take a screenshot and contact our support team with the error details. Include your browser version and the steps that led to the error.",
      category: "troubleshooting"
    },
    {
      id: "faq4",
      question: "How can I contact customer support?",
      answer: "You can contact us through the support form on this page, email us at support@energysquare.com, or call our 24/7 support line at +1-800-ENERGY-1. We typically respond within 2 hours.",
      category: "support"
    },
    {
      id: "faq5",
      question: "Where can I find the user manual?",
      answer: "The complete user manual is available in the 'Resources' section of your dashboard. You can also download it as a PDF or access the interactive version online.",
      category: "documentation"
    },
    {
      id: "faq6",
      question: "How do I update my billing information?",
      answer: "Go to Settings > Billing in your dashboard. You can update your payment method, billing address, and subscription plan. Changes take effect immediately for new transactions.",
      category: "account"
    },
    {
      id: "faq7",
      question: "How do I set up automated energy trading?",
      answer: "Navigate to Trading > Automation in your dashboard. Set your trading parameters, price thresholds, and trading hours. You can also use our AI-powered trading suggestions for optimal results.",
      category: "trading"
    },
    {
      id: "faq8",
      question: "What happens if my internet connection is lost during trading?",
      answer: "Our platform has built-in failover mechanisms. If your connection is lost, your active trades will continue based on your last known settings. We recommend setting up backup internet or mobile hotspot for critical trading periods.",
      category: "trading"
    }
  ]

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "basics":
        return <BookOpen className="w-4 h-4 text-blue-500" />
      case "reporting":
        return <BarChart3 className="w-4 h-4 text-green-500" />
      case "advanced":
        return <Zap className="w-4 h-4 text-purple-500" />
      case "integrations":
        return <Globe className="w-4 h-4 text-orange-500" />
      case "trading":
        return <TrendingUp className="w-4 h-4 text-yellow-500" />
      case "energy":
        return <Sun className="w-4 h-4 text-yellow-500" />
      default:
        return <Video className="w-4 h-4 text-gray-500" />
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "basics":
        return "bg-blue-500/20 text-blue-700 border-blue-500/30"
      case "reporting":
        return "bg-green-500/20 text-green-700 border-green-500/30"
      case "advanced":
        return "bg-purple-500/20 text-purple-700 border-purple-500/30"
      case "integrations":
        return "bg-orange-500/20 text-orange-700 border-orange-500/30"
      case "trading":
        return "bg-yellow-500/20 text-yellow-700 border-yellow-500/30"
      case "energy":
        return "bg-yellow-500/20 text-yellow-700 border-yellow-500/30"
      default:
        return "bg-gray-500/20 text-gray-700 border-gray-500/30"
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-500/20 text-green-700 border-green-500/30"
      case "intermediate":
        return "bg-yellow-500/20 text-yellow-700 border-yellow-500/30"
      case "advanced":
        return "bg-red-500/20 text-red-700 border-red-500/30"
      default:
        return "bg-gray-500/20 text-gray-700 border-gray-500/30"
    }
  }

  const filteredTutorials = tutorials.filter(tutorial => {
    const matchesSearch = tutorial.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tutorial.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tutorial.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesCategory = activeCategory === "all" || tutorial.category === activeCategory
    return matchesSearch && matchesCategory
  })

  const toggleFAQ = (faqId: string) => {
    setExpandedFAQs(prev => {
      const newSet = new Set(prev)
      if (newSet.has(faqId)) {
        newSet.delete(faqId)
      } else {
        newSet.add(faqId)
      }
      return newSet
    })
  }

  const handleContactSubmit = () => {
    if (contactMessage.trim()) {
      // Handle contact form submission
      console.log("Contact message:", contactMessage)
      setContactMessage("")
      // Show success message
    }
  }

  return (
    <div className="flex-1 overflow-y-auto bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-4 text-center">
            How can we help you?
          </h1>
          <p className="text-lg text-muted-foreground text-center max-w-3xl mx-auto">
            Whether you're facing any technical issue, have a question, or want to give feedback—our team is here to support you.
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Tutorials and FAQs */}
          <div className="lg:col-span-2 space-y-8">
            {/* Video Tutorials Section */}
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-foreground mb-2">Video Tutorials</h2>
                <p className="text-muted-foreground">Explore our video tutorials and guides</p>
              </div>

              {/* Category Tabs */}
              <div className="flex flex-wrap gap-2 mb-6">
                <Button
                  variant={activeCategory === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveCategory("all")}
                  className="rounded-full"
                >
                  All
                </Button>
                <Button
                  variant={activeCategory === "basics" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveCategory("basics")}
                  className="rounded-full"
                >
                  Basics
                </Button>
                <Button
                  variant={activeCategory === "reporting" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveCategory("reporting")}
                  className="rounded-full"
                >
                  Reporting
                </Button>
                <Button
                  variant={activeCategory === "advanced" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveCategory("advanced")}
                  className="rounded-full"
                >
                  Advanced Features
                </Button>
                <Button
                  variant={activeCategory === "integrations" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveCategory("integrations")}
                  className="rounded-full"
                >
                  Integrations
                </Button>
                <Button
                  variant={activeCategory === "trading" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveCategory("trading")}
                  className="rounded-full"
                >
                  Trading
                </Button>
                <Button
                  variant={activeCategory === "energy" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveCategory("energy")}
                  className="rounded-full"
                >
                  Energy
                </Button>
              </div>

              {/* Search */}
              <div className="mb-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search tutorials..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Tutorial Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredTutorials.map((tutorial) => (
                  <Card key={tutorial.id} className="p-6 bg-card border border-border hover:shadow-lg transition-shadow cursor-pointer group">
                    <div className="relative mb-4">
                      <div className="w-full h-32 bg-gradient-to-br from-primary/20 to-primary/5 rounded-lg flex items-center justify-center mb-4">
                        <div className="w-16 h-16 bg-primary/20 rounded-lg flex items-center justify-center">
                          <Play className="w-8 h-8 text-primary" />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={cn("text-xs", getCategoryColor(tutorial.category))}>
                          {getCategoryIcon(tutorial.category)}
                          <span className="ml-1 capitalize">{tutorial.category}</span>
                        </Badge>
                        <Badge className={cn("text-xs", getDifficultyColor(tutorial.difficulty))}>
                          {tutorial.difficulty}
                        </Badge>
                        {tutorial.isNew && <Badge variant="default" className="bg-blue-500 text-xs">New</Badge>}
                        {tutorial.isFeatured && <Badge variant="secondary" className="text-xs">Featured</Badge>}
                      </div>
                    </div>

                    <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                      {tutorial.title}
                    </h3>
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                      {tutorial.description}
                    </p>

                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{tutorial.duration}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          <span>{tutorial.views}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span>{tutorial.rating}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1 mb-4">
                      {tutorial.tags.slice(0, 3).map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          #{tag}
                        </Badge>
                      ))}
                    </div>

                    <Button className="w-full" variant="outline">
                      <Play className="w-4 h-4 mr-2" />
                      Watch Tutorial
                    </Button>
                  </Card>
                ))}
              </div>
            </div>

            {/* FAQs Section */}
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-6">FAQs</h2>
              <div className="space-y-4">
                {faqs.map((faq) => (
                  <Card key={faq.id} className="bg-card border border-border">
                    <button
                      onClick={() => toggleFAQ(faq.id)}
                      className="w-full p-4 text-left flex items-center justify-between hover:bg-background/50 transition-colors"
                    >
                      <span className="font-medium text-foreground">{faq.question}</span>
                      {expandedFAQs.has(faq.id) ? (
                        <ChevronUp className="w-5 h-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-muted-foreground" />
                      )}
                    </button>
                    {expandedFAQs.has(faq.id) && (
                      <div className="px-4 pb-4">
                        <p className="text-muted-foreground">{faq.answer}</p>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Contact Form */}
          <div className="space-y-6">
            {/* Contact Form */}
            <Card className="p-6 bg-card border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Contact Us</h3>
              <div className="space-y-4">
                <Textarea
                  placeholder="Type your message here..."
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  className="min-h-[120px] resize-none"
                />
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload file
                  </Button>
                  <Button onClick={handleContactSubmit} className="flex-1">
                    <Send className="w-4 h-4 mr-2" />
                    Send message
                  </Button>
                </div>
              </div>
            </Card>

            {/* Phone Support */}
            <Card className="p-6 bg-card border border-border">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Phone className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Phone support</h3>
                <p className="text-muted-foreground mb-4">
                  Speak directly with our support team over the phone. We're available 24/7 to assist you with any issues.
                </p>
                <Button className="w-full">
                  <Phone className="w-4 h-4 mr-2" />
                  Call +1-800-ENERGY-1
                </Button>
              </div>
            </Card>

            {/* Additional Support Options */}
            <Card className="p-6 bg-card border border-border">
              <h3 className="text-lg font-semibold text-foreground mb-4">Other Support Options</h3>
              <div className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <Mail className="w-4 h-4 mr-2" />
                  Email Support
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Live Chat
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="w-4 h-4 mr-2" />
                  Documentation
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Calendar className="w-4 h-4 mr-2" />
                  Schedule Call
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}



