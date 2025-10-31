"use client"
import { Search, Bell, Users, Settings, MoreVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MessageList } from "@/components/message-list"
import { MessageInput } from "@/components/message-input"
import { MemberList } from "@/components/member-list"
import { useState } from "react"

interface ChannelViewProps {
  channelId: string
  onSelectChannel: (channel: string) => void
}

export function ChannelView({ channelId, onSelectChannel }: ChannelViewProps) {
  const [showMembers, setShowMembers] = useState(false)
  const [currentMessage, setCurrentMessage] = useState<any>(null)

  const handleSendMessage = (message: string) => {
    // Create new message object
    const newMessage = {
      id: Date.now().toString(),
      author: "You",
      avatar: "U",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      content: message,
      type: "user" as const,
      reactions: {}
    }
    setCurrentMessage(newMessage)
  }

  const channelNames: Record<string, string> = {
    announcements: "Announcements",
    monitoring: "Energy Monitoring",
    storage: "Storage Management",
    trading: "Energy Trading",
    offers: "Offers",
    general: "General",
    learning: "Learning Hub",
    events: "Community Events",
  }

  return (
    <div className="flex flex-col h-full flex-1">
      {/* Channel Header */}
      <div className="border-b border-border bg-card p-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">#{channelNames[channelId] || "Channel"}</h1>
          <p className="text-sm text-muted-foreground">Real-time energy coordination and community updates</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="hover:bg-background">
            <Search className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="hover:bg-background">
            <Bell className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowMembers(!showMembers)}
            className={`hover:bg-background ${showMembers ? "bg-background" : ""}`}
          >
            <Users className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="hover:bg-background">
            <Settings className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="hover:bg-background">
            <MoreVertical className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Messages Area */}
        <div className="flex flex-col flex-1">
          <MessageList channelId={channelId} onSendMessage={handleSendMessage} newMessage={currentMessage} />
          <MessageInput channelId={channelId} onSendMessage={handleSendMessage} />
        </div>

        {showMembers && <MemberList channelId={channelId} />}
      </div>
    </div>
  )
}
