"use client"

import { Award, Star, Zap, TrendingUp, Lock, Unlock } from "lucide-react"
import { Card } from "@/components/ui/card"

interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  progress: number
  maxProgress: number
  unlocked: boolean
  reward: number
}

interface Badge {
  id: string
  name: string
  description: string
  icon: string
  color: string
  earnedDate: string
}

interface LeaderboardEntry {
  rank: number
  name: string
  avatar: string
  xp: number
  level: number
  badges: number
  streak: number
}

export function RewardsView() {
  const userXP = 8450
  const userLevel = 12
  const userStreak = 15
  const nextLevelXP = 10000

  const achievements: Achievement[] = [
    {
      id: "1",
      name: "Solar Champion",
      description: "Generate 1000 kWh from solar",
      icon: "☀️",
      progress: 750,
      maxProgress: 1000,
      unlocked: false,
      reward: 500,
    },
    {
      id: "2",
      name: "Energy Trader",
      description: "Complete 10 marketplace trades",
      icon: "💱",
      progress: 10,
      maxProgress: 10,
      unlocked: true,
      reward: 300,
    },
    {
      id: "3",
      name: "Green Guardian",
      description: "Offset 5 tons of CO2",
      icon: "🌍",
      progress: 3.2,
      maxProgress: 5,
      unlocked: false,
      reward: 400,
    },
    {
      id: "4",
      name: "Community Hero",
      description: "Share 500 kWh with community",
      icon: "🤝",
      progress: 250,
      maxProgress: 500,
      unlocked: false,
      reward: 350,
    },
    {
      id: "5",
      name: "Battery Master",
      description: "Store 2000 kWh in battery",
      icon: "🔋",
      progress: 1850,
      maxProgress: 2000,
      unlocked: false,
      reward: 450,
    },
    {
      id: "6",
      name: "Consistency King",
      description: "Maintain 30-day streak",
      icon: "🔥",
      progress: 15,
      maxProgress: 30,
      unlocked: false,
      reward: 600,
    },
  ]

  const badges: Badge[] = [
    {
      id: "1",
      name: "First Steps",
      description: "Completed first energy trade",
      icon: "🎯",
      color: "bg-blue-500/20",
      earnedDate: "2 months ago",
    },
    {
      id: "2",
      name: "Solar Starter",
      description: "Generated 100 kWh from solar",
      icon: "☀️",
      color: "bg-yellow-500/20",
      earnedDate: "1 month ago",
    },
    {
      id: "3",
      name: "Eco Warrior",
      description: "Offset 1 ton of CO2",
      icon: "🌱",
      color: "bg-green-500/20",
      earnedDate: "3 weeks ago",
    },
  ]

  const leaderboard: LeaderboardEntry[] = [
    {
      rank: 1,
      name: "Solar Farm Alpha",
      avatar: "SF",
      xp: 45230,
      level: 28,
      badges: 12,
      streak: 89,
    },
    {
      rank: 2,
      name: "Wind Turbine 1",
      avatar: "WT",
      xp: 38450,
      level: 24,
      badges: 10,
      streak: 67,
    },
    {
      rank: 3,
      name: "Community Solar",
      avatar: "CS",
      xp: 35680,
      level: 22,
      badges: 9,
      streak: 54,
    },
    {
      rank: 4,
      name: "You",
      avatar: "AC",
      xp: 8450,
      level: 12,
      badges: 3,
      streak: 15,
    },
    {
      rank: 5,
      name: "Battery Storage Co",
      avatar: "BS",
      xp: 7920,
      level: 11,
      badges: 2,
      streak: 12,
    },
  ]

  return (
    <div className="flex-1 overflow-y-auto bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Rewards & Achievements</h1>
          <p className="text-muted-foreground">Earn XP, unlock badges, and climb the leaderboard</p>
        </div>

        {/* User Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6 bg-card border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Level</p>
                <p className="text-3xl font-bold text-accent">{userLevel}</p>
              </div>
              <Star className="w-8 h-8 text-accent" />
            </div>
          </Card>

          <Card className="p-6 bg-card border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total XP</p>
                <p className="text-3xl font-bold text-foreground">{userXP.toLocaleString()}</p>
              </div>
              <Zap className="w-8 h-8 text-yellow-500" />
            </div>
          </Card>

          <Card className="p-6 bg-card border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Current Streak</p>
                <p className="text-3xl font-bold text-orange-500">{userStreak} days</p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-500" />
            </div>
          </Card>

          <Card className="p-6 bg-card border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Badges Earned</p>
                <p className="text-3xl font-bold text-purple-500">{badges.length}</p>
              </div>
              <Award className="w-8 h-8 text-purple-500" />
            </div>
          </Card>
        </div>

        {/* XP Progress */}
        <Card className="p-6 bg-card border border-border mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-foreground">Level Progress</h2>
            <span className="text-sm text-muted-foreground">
              {userXP.toLocaleString()} / {nextLevelXP.toLocaleString()} XP
            </span>
          </div>
          <div className="w-full bg-background rounded-full h-3">
            <div
              className="bg-gradient-to-r from-accent to-accent/50 h-3 rounded-full transition-all"
              style={{ width: `${(userXP / nextLevelXP) * 100}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground mt-2">{nextLevelXP - userXP} XP until next level</p>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Achievements */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-semibold text-foreground mb-4">Achievements</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {achievements.map((achievement) => (
                <Card
                  key={achievement.id}
                  className={`p-4 bg-card border transition-all ${
                    achievement.unlocked ? "border-accent" : "border-border opacity-75"
                  }`}
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className="text-3xl">{achievement.icon}</div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">{achievement.name}</h3>
                      <p className="text-xs text-muted-foreground">{achievement.description}</p>
                    </div>
                    {achievement.unlocked ? (
                      <Unlock className="w-5 h-5 text-accent flex-shrink-0" />
                    ) : (
                      <Lock className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    )}
                  </div>

                  <div className="mb-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground">Progress</span>
                      <span className="text-xs font-semibold text-foreground">
                        {achievement.progress} / {achievement.maxProgress}
                      </span>
                    </div>
                    <div className="w-full bg-background rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${achievement.unlocked ? "bg-accent" : "bg-muted"}`}
                        style={{
                          width: `${(achievement.progress / achievement.maxProgress) * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Reward</span>
                    <span className="text-sm font-bold text-accent">+{achievement.reward} XP</span>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Badges */}
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4">Badges</h2>
            <div className="space-y-3">
              {badges.map((badge) => (
                <Card key={badge.id} className="p-4 bg-card border border-border">
                  <div className="flex items-start gap-3">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-xl ${badge.color}`}>
                      {badge.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground text-sm">{badge.name}</h3>
                      <p className="text-xs text-muted-foreground mb-1">{badge.description}</p>
                      <p className="text-xs text-muted-foreground">Earned {badge.earnedDate}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Leaderboard */}
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-foreground mb-4">Global Leaderboard</h2>
          <Card className="bg-card border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-background/50">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Rank</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Level</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">XP</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Badges</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground">Streak</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((entry) => (
                    <tr
                      key={entry.rank}
                      className={`border-b border-border transition-colors ${
                        entry.name === "You" ? "bg-accent/10" : "hover:bg-background/50"
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {entry.rank === 1 && <span className="text-lg">🥇</span>}
                          {entry.rank === 2 && <span className="text-lg">🥈</span>}
                          {entry.rank === 3 && <span className="text-lg">🥉</span>}
                          {entry.rank > 3 && (
                            <span className="text-sm font-bold text-muted-foreground">#{entry.rank}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold">
                            {entry.avatar}
                          </div>
                          <span className="font-medium text-foreground">{entry.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-accent">Lvl {entry.level}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-foreground">{entry.xp.toLocaleString()}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-purple-500 font-medium">{entry.badges}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-orange-500 font-medium">{entry.streak}d</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
