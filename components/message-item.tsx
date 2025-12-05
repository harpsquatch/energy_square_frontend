"use client"

import { Trash2, SmilePlus } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Message {
  id: string
  author: string
  avatar: string
  timestamp: string
  content: string
  type: "user" | "system"
  reactions?: Record<string, number>
}

interface MessageItemProps {
  message: Message
  onAddReaction: (messageId: string, emoji: string) => void
  onDelete: (messageId: string) => void
}

export function MessageItem({ message, onAddReaction, onDelete }: MessageItemProps) {
  const commonReactions = ["👍", "❤️", "😂", "😮", "😢", "🔥"]

  return (
    <div className="flex gap-3 group hover:bg-card/50 p-2 rounded transition-colors">
      {/* Avatar */}
      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 text-sm font-semibold">
        {message.avatar}
      </div>

      {/* Message Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-foreground">{message.author}</span>
          <span className="text-xs text-muted-foreground">{message.timestamp}</span>
        </div>
        <p className="text-foreground text-sm mt-1 break-words">{message.content}</p>

        {message.reactions && Object.keys(message.reactions).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {Object.entries(message.reactions).map(([emoji, count]) => (
              <button
                key={emoji}
                onClick={() => onAddReaction(message.id, emoji)}
                className="flex items-center gap-1 px-2 py-1 rounded bg-card hover:bg-card/80 text-xs border border-border transition-colors"
              >
                <span>{emoji}</span>
                <span className="text-muted-foreground">{count}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
        <div className="flex gap-1 bg-card rounded-lg p-1 border border-border">
          {commonReactions.map((emoji) => (
            <button
              key={emoji}
              onClick={() => onAddReaction(message.id, emoji)}
              className="text-muted-foreground hover:text-foreground text-xs px-1.5 py-0.5 rounded hover:bg-background transition-colors"
            >
              {emoji}
            </button>
          ))}
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground">
            <SmilePlus className="w-3 h-3" />
          </Button>
        </div>
        <button
          onClick={() => onDelete(message.id)}
          className="text-muted-foreground hover:text-destructive text-xs px-2 py-1 rounded hover:bg-destructive/10 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
