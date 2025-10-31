"use client"

import { Crown, Shield, User } from "lucide-react"
import { Button } from "@/components/ui/button"

interface MemberListProps {
  channelId: string
}

interface Member {
  id: string
  name: string
  avatar: string
  status: "online" | "away" | "offline"
  role: "admin" | "moderator" | "member"
  energyGenerated?: number
}

export function MemberList({ channelId }: MemberListProps) {
  const members: Member[] = [
    {
      id: "1",
      name: "Alex Chen",
      avatar: "AC",
      status: "online",
      role: "admin",
      energyGenerated: 2450,
    },
    {
      id: "2",
      name: "Jordan Smith",
      avatar: "JS",
      status: "online",
      role: "moderator",
      energyGenerated: 1850,
    },
    {
      id: "3",
      name: "Sam Wilson",
      avatar: "SW",
      status: "away",
      role: "member",
      energyGenerated: 950,
    },
    {
      id: "4",
      name: "Casey Lee",
      avatar: "CL",
      status: "online",
      role: "member",
      energyGenerated: 1200,
    },
    {
      id: "5",
      name: "Morgan Davis",
      avatar: "MD",
      status: "offline",
      role: "member",
      energyGenerated: 750,
    },
  ]

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin":
        return <Crown className="w-3 h-3 text-accent" />
      case "moderator":
        return <Shield className="w-3 h-3 text-accent" />
      default:
        return <User className="w-3 h-3 text-muted-foreground" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "bg-green-500"
      case "away":
        return "bg-yellow-500"
      default:
        return "bg-gray-500"
    }
  }

  return (
    <div className="w-64 border-l border-border bg-card flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h3 className="font-semibold text-foreground">Members ({members.length})</h3>
      </div>

      {/* Members List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {members.map((member) => (
          <div
            key={member.id}
            className="flex items-center gap-2 p-2 rounded hover:bg-background transition-colors cursor-pointer group"
          >
            {/* Avatar with Status */}
            <div className="relative flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold">
                {member.avatar}
              </div>
              <div
                className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-card ${getStatusColor(member.status)}`}
              />
            </div>

            {/* Member Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1">
                <span className="text-sm font-medium text-foreground truncate">{member.name}</span>
                {getRoleIcon(member.role)}
              </div>
              {member.energyGenerated && <p className="text-xs text-muted-foreground">{member.energyGenerated} kWh</p>}
            </div>

            {/* Actions - Hidden for now */}
            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={(e) => e.preventDefault()}
              >
                ⋯
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
