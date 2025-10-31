"use client"

import { useEffect, useRef, useState } from "react"
import { MessageItem } from "@/components/message-item"

interface MessageListProps {
  channelId: string
  onSendMessage?: (message: string) => void
  newMessage?: Message
}

interface Message {
  id: string
  author: string
  avatar: string
  timestamp: string
  content: string
  type: "user" | "system"
  reactions?: Record<string, number>
}

export function MessageList({ channelId, onSendMessage, newMessage }: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      author: "Solar Bot",
      avatar: "☀️",
      timestamp: "10:30 AM",
      content: "Solar generation peak reached: 4.2 kW across the community",
      type: "system",
      reactions: { "👍": 3, "⚡": 2 },
    },
    {
      id: "2",
      author: "Alex Chen",
      avatar: "AC",
      timestamp: "10:35 AM",
      content: "Great! My battery is charging at optimal rates. Expecting full charge by noon.",
      type: "user",
      reactions: { "👍": 1 },
    },
    {
      id: "3",
      author: "Energy Analytics",
      avatar: "📊",
      timestamp: "10:40 AM",
      content: "Community carbon offset: 2.3 tons CO2 saved this week",
      type: "system",
      reactions: { "🎉": 5 },
    },
    {
      id: "4",
      author: "Jordan Smith",
      avatar: "JS",
      timestamp: "10:45 AM",
      content: "Anyone interested in trading excess energy credits? I have 50 kWh available.",
      type: "user",
      reactions: { "👍": 2, "💬": 1 },
    },
  ])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, channelId])

  const addReaction = (messageId: string, emoji: string) => {
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.id === messageId) {
          const reactions = { ...msg.reactions }
          reactions[emoji] = (reactions[emoji] || 0) + 1
          return { ...msg, reactions }
        }
        return msg
      }),
    )
  }

  const deleteMessage = (messageId: string) => {
    setMessages((prev) => prev.filter((msg) => msg.id !== messageId))
  }

  // Handle new messages from parent component
  useEffect(() => {
    if (newMessage) {
      setMessages((prev) => [...prev, newMessage])
    }
  }, [newMessage])

  // Handle message sending from parent component
  useEffect(() => {
    if (onSendMessage) {
      // The parent component will handle adding messages
      // This effect is here for future real-time message handling
    }
  }, [onSendMessage])

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-background">
      {messages.map((message) => (
        <MessageItem key={message.id} message={message} onAddReaction={addReaction} onDelete={deleteMessage} />
      ))}
    </div>
  )
}
