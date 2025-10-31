"use client"

import { useState, useRef, useEffect } from "react"
import { Send, Plus, Smile, Paperclip } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface MessageInputProps {
  channelId: string
  onSendMessage?: (message: string) => void
}

export function MessageInput({ channelId, onSendMessage }: MessageInputProps) {
  const [message, setMessage] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage?.(message.trim())
      setMessage("")
      setIsTyping(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setMessage(value)
    setIsTyping(value.length > 0)
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // Focus input when component mounts
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }, [channelId])

  return (
    <div className="border-t border-border bg-card p-4">
      {isTyping && (
        <div className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
          <span>Typing</span>
          <span className="flex gap-0.5">
            <span className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce" />
            <span
              className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce"
              style={{ animationDelay: "0.1s" }}
            />
            <span
              className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce"
              style={{ animationDelay: "0.2s" }}
            />
          </span>
        </div>
      )}

      <div className="flex items-end gap-2">
        <Button variant="ghost" size="sm" className="h-10 w-10 p-0 hover:bg-background">
          <Plus className="w-5 h-5" />
        </Button>

        <div className="flex-1 flex items-center gap-2 bg-input rounded-lg px-3 py-2 border border-border focus-within:border-primary transition-colors">
          <Input
            ref={inputRef}
            placeholder={`Message #${channelId}...`}
            value={message}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            className="border-0 bg-transparent focus-visible:ring-0 p-0 text-foreground placeholder:text-muted-foreground"
            maxLength={2000}
          />
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0 hover:bg-background">
            <Paperclip className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0 hover:bg-background">
            <Smile className="w-4 h-4" />
          </Button>
        </div>

        <Button
          onClick={handleSend}
          disabled={!message.trim()}
          className="h-10 w-10 p-0 bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
        >
          <Send className="w-5 h-5" />
        </Button>
      </div>
    </div>
  )
}
