"use client"

import { useState } from "react"
import {
  FileText,
  Folder,
  FolderOpen,
  Upload,
  Download,
  Share,
  MoreVertical,
  Search,
  Filter,
  Grid,
  List,
  SortAsc,
  SortDesc,
  Star,
  Eye,
  Edit,
  Trash2,
  Copy,
  Move,
  Archive,
  Lock,
  Unlock,
  Globe,
  Users,
  Clock,
  Tag,
  File,
  FileImage,
  FileVideo,
  FileAudio,
  FileSpreadsheet,
  FileText as FilePdf,
  FileCode,
  FileArchive,
  Plus,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  Settings,
  Bookmark,
  AlertCircle,
  CheckCircle,
  Info,
  Shield,
  Crown,
  User,
  Calendar,
  MapPin,
  Zap,
  Leaf,
  Battery,
  Sun,
  Wind,
  TrendingUp,
  Award,
  MessageSquare,
  Bell,
  Heart,
  ThumbsUp,
  ThumbsDown,
  Reply,
  Send,
  ExternalLink,
  Link,
  QrCode,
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
  BookOpen,
  Calendar as CalendarIcon
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

interface Document {
  id: string
  name: string
  type: "pdf" | "doc" | "docx" | "xls" | "xlsx" | "ppt" | "pptx" | "txt" | "jpg" | "png" | "gif" | "mp4" | "mp3" | "zip" | "folder"
  category: "policies" | "ppas" | "regulations" | "contracts" | "reports" | "certificates" | "permits" | "invoices" | "other"
  size: string
  modified: string
  created: string
  author: {
    id: string
    name: string
    avatar: string
    role: "admin" | "moderator" | "member" | "verified"
  }
  tags: string[]
  isStarred: boolean
  isShared: boolean
  isPublic: boolean
  isLocked: boolean
  isArchived: boolean
  version: string
  description?: string
  thumbnail?: string
  downloadCount: number
  viewCount: number
  shareCount: number
  parentFolder?: string
  children?: Document[]
  permissions: {
    canView: boolean
    canEdit: boolean
    canDelete: boolean
    canShare: boolean
  }
}

interface Folder {
  id: string
  name: string
  description?: string
  color: string
  itemCount: number
  lastModified: string
  isExpanded: boolean
  children: Document[]
}

export function DocumentsView() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [sortBy, setSortBy] = useState<"name" | "modified" | "size" | "type">("name")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc")
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState<"all" | Document["category"]>("all")
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set())
  const [showUpload, setShowUpload] = useState(false)
  const [currentFolder, setCurrentFolder] = useState<string | null>(null)

  // Mock folders structure
  const [folders, setFolders] = useState<Folder[]>([
    {
      id: "folder1",
      name: "Policies & Procedures",
      description: "Company policies and operational procedures",
      color: "blue",
      itemCount: 12,
      lastModified: "2 days ago",
      isExpanded: true,
      children: []
    },
    {
      id: "folder2",
      name: "Power Purchase Agreements",
      description: "PPAs and energy contracts",
      color: "green",
      itemCount: 8,
      lastModified: "1 week ago",
      isExpanded: false,
      children: []
    },
    {
      id: "folder3",
      name: "Regulatory Documents",
      description: "Government regulations and compliance",
      color: "red",
      itemCount: 15,
      lastModified: "3 days ago",
      isExpanded: false,
      children: []
    },
    {
      id: "folder4",
      name: "Contracts & Agreements",
      description: "Legal contracts and service agreements",
      color: "purple",
      itemCount: 6,
      lastModified: "5 days ago",
      isExpanded: false,
      children: []
    }
  ])

  // Mock documents data
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: "doc1",
      name: "Energy Trading Policy 2024",
      type: "pdf",
      category: "policies",
      size: "2.4 MB",
      modified: "2 days ago",
      created: "2024-01-15",
      author: {
        id: "user1",
        name: "Sarah Johnson",
        avatar: "SJ",
        role: "admin"
      },
      tags: ["energy", "trading", "policy", "2024"],
      isStarred: true,
      isShared: false,
      isPublic: false,
      isLocked: false,
      isArchived: false,
      version: "2.1",
      description: "Comprehensive energy trading policy and guidelines",
      downloadCount: 45,
      viewCount: 123,
      shareCount: 8,
      permissions: {
        canView: true,
        canEdit: true,
        canDelete: false,
        canShare: true
      }
    },
    {
      id: "doc2",
      name: "Solar PPA Template",
      type: "docx",
      category: "ppas",
      size: "1.8 MB",
      modified: "1 week ago",
      created: "2024-01-10",
      author: {
        id: "user2",
        name: "Mike Chen",
        avatar: "MC",
        role: "verified"
      },
      tags: ["solar", "ppa", "template", "contract"],
      isStarred: false,
      isShared: true,
      isPublic: true,
      isLocked: false,
      isArchived: false,
      version: "1.3",
      description: "Standard Power Purchase Agreement template for solar projects",
      downloadCount: 89,
      viewCount: 234,
      shareCount: 15,
      permissions: {
        canView: true,
        canEdit: false,
        canDelete: false,
        canShare: true
      }
    },
    {
      id: "doc3",
      name: "Grid Connection Regulations",
      type: "pdf",
      category: "regulations",
      size: "4.2 MB",
      modified: "3 days ago",
      created: "2024-01-08",
      author: {
        id: "user3",
        name: "Lisa Wang",
        avatar: "LW",
        role: "moderator"
      },
      tags: ["grid", "regulations", "connection", "compliance"],
      isStarred: true,
      isShared: false,
      isPublic: false,
      isLocked: true,
      isArchived: false,
      version: "1.0",
      description: "Latest grid connection regulations and requirements",
      downloadCount: 67,
      viewCount: 189,
      shareCount: 12,
      permissions: {
        canView: true,
        canEdit: false,
        canDelete: false,
        canShare: true
      }
    },
    {
      id: "doc4",
      name: "Battery Storage Contract",
      type: "pdf",
      category: "contracts",
      size: "3.1 MB",
      modified: "5 days ago",
      created: "2024-01-05",
      author: {
        id: "user4",
        name: "David Rodriguez",
        avatar: "DR",
        role: "member"
      },
      tags: ["battery", "storage", "contract", "agreement"],
      isStarred: false,
      isShared: false,
      isPublic: false,
      isLocked: false,
      isArchived: false,
      version: "1.2",
      description: "Battery storage service agreement and terms",
      downloadCount: 23,
      viewCount: 78,
      shareCount: 3,
      permissions: {
        canView: true,
        canEdit: true,
        canDelete: true,
        canShare: true
      }
    },
    {
      id: "doc5",
      name: "Energy Audit Report Q4 2023",
      type: "xlsx",
      category: "reports",
      size: "5.7 MB",
      modified: "1 week ago",
      created: "2023-12-20",
      author: {
        id: "user5",
        name: "Anna Thompson",
        avatar: "AT",
        role: "verified"
      },
      tags: ["audit", "report", "q4", "2023", "energy"],
      isStarred: false,
      isShared: true,
      isPublic: false,
      isLocked: false,
      isArchived: false,
      version: "1.0",
      description: "Quarterly energy audit report with detailed analysis",
      downloadCount: 34,
      viewCount: 156,
      shareCount: 7,
      permissions: {
        canView: true,
        canEdit: false,
        canDelete: false,
        canShare: true
      }
    },
    {
      id: "doc6",
      name: "Solar Installation Certificate",
      type: "pdf",
      category: "certificates",
      size: "1.2 MB",
      modified: "2 weeks ago",
      created: "2023-12-15",
      author: {
        id: "user6",
        name: "James Wilson",
        avatar: "JW",
        role: "admin"
      },
      tags: ["solar", "certificate", "installation", "compliance"],
      isStarred: true,
      isShared: false,
      isPublic: false,
      isLocked: true,
      isArchived: false,
      version: "1.0",
      description: "Official solar installation certification document",
      downloadCount: 12,
      viewCount: 45,
      shareCount: 2,
      permissions: {
        canView: true,
        canEdit: false,
        canDelete: false,
        canShare: true
      }
    },
    {
      id: "doc7",
      name: "Environmental Impact Assessment",
      type: "pdf",
      category: "permits",
      size: "8.9 MB",
      modified: "3 weeks ago",
      created: "2023-12-01",
      author: {
        id: "user7",
        name: "Maria Santos",
        avatar: "MS",
        role: "moderator"
      },
      tags: ["environmental", "impact", "assessment", "permit"],
      isStarred: false,
      isShared: false,
      isPublic: false,
      isLocked: false,
      isArchived: false,
      version: "2.0",
      description: "Environmental impact assessment for renewable energy project",
      downloadCount: 56,
      viewCount: 198,
      shareCount: 9,
      permissions: {
        canView: true,
        canEdit: true,
        canDelete: true,
        canShare: true
      }
    },
    {
      id: "doc8",
      name: "Energy Trading Invoice Template",
      type: "xlsx",
      category: "invoices",
      size: "0.8 MB",
      modified: "4 days ago",
      created: "2024-01-12",
      author: {
        id: "user8",
        name: "Tom Brown",
        avatar: "TB",
        role: "member"
      },
      tags: ["invoice", "template", "trading", "billing"],
      isStarred: false,
      isShared: true,
      isPublic: true,
      isLocked: false,
      isArchived: false,
      version: "1.1",
      description: "Standard invoice template for energy trading transactions",
      downloadCount: 78,
      viewCount: 167,
      shareCount: 11,
      permissions: {
        canView: true,
        canEdit: false,
        canDelete: false,
        canShare: true
      }
    }
  ])

  const getFileIcon = (type: string) => {
    switch (type) {
      case "pdf":
        return <FilePdf className="w-5 h-5 text-red-500" />
      case "doc":
      case "docx":
        return <FileText className="w-5 h-5 text-blue-500" />
      case "xls":
      case "xlsx":
        return <FileSpreadsheet className="w-5 h-5 text-green-500" />
      case "ppt":
      case "pptx":
        return <FileText className="w-5 h-5 text-orange-500" />
      case "jpg":
      case "png":
      case "gif":
        return <FileImage className="w-5 h-5 text-purple-500" />
      case "mp4":
        return <FileVideo className="w-5 h-5 text-pink-500" />
      case "mp3":
        return <FileAudio className="w-5 h-5 text-yellow-500" />
      case "zip":
        return <FileArchive className="w-5 h-5 text-gray-500" />
      case "txt":
        return <FileText className="w-5 h-5 text-gray-500" />
      case "folder":
        return <Folder className="w-5 h-5 text-blue-500" />
      default:
        return <File className="w-5 h-5 text-gray-500" />
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "policies":
        return <Shield className="w-4 h-4 text-blue-500" />
      case "ppas":
        return <Zap className="w-4 h-4 text-yellow-500" />
      case "regulations":
        return <FileText className="w-4 h-4 text-red-500" />
      case "contracts":
        return <FileText className="w-4 h-4 text-purple-500" />
      case "reports":
        return <BarChart3 className="w-4 h-4 text-green-500" />
      case "certificates":
        return <Award className="w-4 h-4 text-orange-500" />
      case "permits":
        return <FileText className="w-4 h-4 text-indigo-500" />
      case "invoices":
        return <FileText className="w-4 h-4 text-pink-500" />
      default:
        return <File className="w-4 h-4 text-gray-500" />
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "policies":
        return "bg-blue-500/20 text-blue-700 border-blue-500/30"
      case "ppas":
        return "bg-yellow-500/20 text-yellow-700 border-yellow-500/30"
      case "regulations":
        return "bg-red-500/20 text-red-700 border-red-500/30"
      case "contracts":
        return "bg-purple-500/20 text-purple-700 border-purple-500/30"
      case "reports":
        return "bg-green-500/20 text-green-700 border-green-500/30"
      case "certificates":
        return "bg-orange-500/20 text-orange-700 border-orange-500/30"
      case "permits":
        return "bg-indigo-500/20 text-indigo-700 border-indigo-500/30"
      case "invoices":
        return "bg-pink-500/20 text-pink-700 border-pink-500/30"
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

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesCategory = filterCategory === "all" || doc.category === filterCategory
    return matchesSearch && matchesCategory
  })

  const sortedDocuments = filteredDocuments.sort((a, b) => {
    let comparison = 0
    switch (sortBy) {
      case "name":
        comparison = a.name.localeCompare(b.name)
        break
      case "modified":
        comparison = new Date(a.modified).getTime() - new Date(b.modified).getTime()
        break
      case "size":
        comparison = parseFloat(a.size) - parseFloat(b.size)
        break
      case "type":
        comparison = a.type.localeCompare(b.type)
        break
    }
    return sortOrder === "asc" ? comparison : -comparison
  })

  const handleSelectItem = (itemId: string) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev)
      if (newSet.has(itemId)) {
        newSet.delete(itemId)
      } else {
        newSet.add(itemId)
      }
      return newSet
    })
  }

  const handleStar = (docId: string) => {
    setDocuments(prev => prev.map(doc => 
      doc.id === docId 
        ? { ...doc, isStarred: !doc.isStarred }
        : doc
    ))
  }

  const handleShare = (docId: string) => {
    setDocuments(prev => prev.map(doc => 
      doc.id === docId 
        ? { ...doc, isShared: !doc.isShared, shareCount: doc.shareCount + 1 }
        : doc
    ))
  }

  const handleDownload = (docId: string) => {
    setDocuments(prev => prev.map(doc => 
      doc.id === docId 
        ? { ...doc, downloadCount: doc.downloadCount + 1 }
        : doc
    ))
  }

  const toggleFolder = (folderId: string) => {
    setFolders(prev => prev.map(folder => 
      folder.id === folderId 
        ? { ...folder, isExpanded: !folder.isExpanded }
        : folder
    ))
  }

  return (
    <div className="flex-1 overflow-y-auto bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Documents</h1>
              <p className="text-muted-foreground">Manage your energy documents, policies, contracts, and more</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setShowUpload(true)}>
                <Upload className="w-4 h-4 mr-2" />
                Upload
              </Button>
              <Button variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                New Folder
              </Button>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="p-4 bg-card border border-border mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search documents, tags, or content..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value as any)}
                className="px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="all">All Categories</option>
                <option value="policies">Policies</option>
                <option value="ppas">PPAs</option>
                <option value="regulations">Regulations</option>
                <option value="contracts">Contracts</option>
                <option value="reports">Reports</option>
                <option value="certificates">Certificates</option>
                <option value="permits">Permits</option>
                <option value="invoices">Invoices</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="name">Sort by Name</option>
                <option value="modified">Sort by Modified</option>
                <option value="size">Sort by Size</option>
                <option value="type">Sort by Type</option>
              </select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              >
                {sortOrder === "asc" ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </Card>

        {/* View Toggle */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("grid")}
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
          <div className="text-sm text-muted-foreground">
            {filteredDocuments.length} documents
          </div>
        </div>

        {/* Folders */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-foreground mb-4">Folders</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {folders.map((folder) => (
              <Card key={folder.id} className="p-4 bg-card border border-border hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center gap-3 mb-3">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center",
                    folder.color === "blue" && "bg-blue-500/20",
                    folder.color === "green" && "bg-green-500/20",
                    folder.color === "red" && "bg-red-500/20",
                    folder.color === "purple" && "bg-purple-500/20"
                  )}>
                    <Folder className="w-5 h-5 text-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground truncate">{folder.name}</h3>
                    <p className="text-sm text-muted-foreground">{folder.itemCount} items</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleFolder(folder.id)}
                    className="h-6 w-6 p-0"
                  >
                    {folder.isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{folder.description}</p>
                <div className="text-xs text-muted-foreground">
                  Modified {folder.lastModified}
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Documents */}
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Documents</h2>
          
          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {sortedDocuments.map((doc) => (
                <Card key={doc.id} className="p-4 bg-card border border-border hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {getFileIcon(doc.type)}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-foreground text-sm truncate">{doc.name}</h3>
                        <p className="text-xs text-muted-foreground">{doc.size}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleStar(doc.id)}
                        className={cn(
                          "h-6 w-6 p-0",
                          doc.isStarred ? "text-yellow-500 hover:text-yellow-600" : "text-muted-foreground hover:text-yellow-500"
                        )}
                      >
                        <Star className={cn("w-4 h-4", doc.isStarred && "fill-current")} />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-muted-foreground hover:text-primary">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="mb-3">
                    <Badge className={cn("text-xs mb-2", getCategoryColor(doc.category))}>
                      {getCategoryIcon(doc.category)}
                      <span className="ml-1 capitalize">{doc.category}</span>
                    </Badge>
                    {doc.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2">{doc.description}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{doc.modified}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      <span>{doc.viewCount}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold">
                        {doc.author.avatar}
                      </div>
                      <span className="text-xs font-medium">{doc.author.name}</span>
                      {getRoleIcon(doc.author.role)}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDownload(doc.id)}
                        className="h-6 w-6 p-0 text-muted-foreground hover:text-primary"
                      >
                        <Download className="w-3 h-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleShare(doc.id)}
                        className="h-6 w-6 p-0 text-muted-foreground hover:text-primary"
                      >
                        <Share className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-3">
                    {doc.tags.slice(0, 2).map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        #{tag}
                      </Badge>
                    ))}
                    {doc.tags.length > 2 && (
                      <Badge variant="secondary" className="text-xs">
                        +{doc.tags.length - 2}
                      </Badge>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {sortedDocuments.map((doc) => (
                <Card key={doc.id} className="p-4 bg-card border border-border hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-3">
                      {getFileIcon(doc.type)}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-foreground">{doc.name}</h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{doc.size}</span>
                          <span>•</span>
                          <span>{doc.modified}</span>
                          <span>•</span>
                          <div className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            <span>{doc.viewCount}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Download className="w-4 h-4" />
                            <span>{doc.downloadCount}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge className={cn("text-xs", getCategoryColor(doc.category))}>
                        {getCategoryIcon(doc.category)}
                        <span className="ml-1 capitalize">{doc.category}</span>
                      </Badge>
                      {doc.isStarred && <Star className="w-4 h-4 text-yellow-500 fill-current" />}
                      {doc.isShared && <Share className="w-4 h-4 text-blue-500" />}
                      {doc.isLocked && <Lock className="w-4 h-4 text-red-500" />}
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold">
                          {doc.author.avatar}
                        </div>
                        <span className="text-sm font-medium">{doc.author.name}</span>
                        {getRoleIcon(doc.author.role)}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDownload(doc.id)}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-primary"
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleShare(doc.id)}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-primary"
                      >
                        <Share className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-primary">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
