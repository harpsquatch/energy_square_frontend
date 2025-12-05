"use client"

import React, { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Calendar, 
  Clock, 
  Users, 
  Zap, 
  DollarSign, 
  TrendingDown,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Plus
} from "lucide-react"

interface DREvent {
  event_id: string
  title: string
  start_time: string
  end_time: string
  target_reduction_pct: number
  price_signal_usd_per_kwh: number
  reason: string
  status: "active" | "ended" | "upcoming"
  participant_count: number
}

interface DRMetrics {
  active_event_count: number
  participating_member_count: number
  aggregate_generation_kw: number
  aggregate_consumption_kw: number
  net_balance_kw: number
  potential_shed_kw: number
  actual_reduction_kw: number
  price_signal_usd_per_kwh: number
  active_events: DREvent[]
}

interface MemberStatus {
  member_id: string
  current_reduction_pct: number
  participating_events: DREvent[]
  event_count: number
}

interface DRRecommendation {
  recommendation_id: string
  trigger_type: string
  title: string
  reason: string
  duration_hours: number
  target_reduction_pct: number
  price_signal: number
  severity: "low" | "medium" | "high" | "critical"
  detected_at: string
  metrics: Record<string, number>
  dismissed: boolean
}

export default function DemandResponseView() {
  const [activeTab, setActiveTab] = useState<"overview" | "events" | "create">("overview")
  const [events, setEvents] = useState<DREvent[]>([])
  const [metrics, setMetrics] = useState<DRMetrics | null>(null)
  const [memberStatus, setMemberStatus] = useState<MemberStatus | null>(null)
  const [recommendations, setRecommendations] = useState<DRRecommendation[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [userRole, setUserRole] = useState<string>('member')
  
  // Form states
  const [newEvent, setNewEvent] = useState({
    title: "",
    duration_hours: 2,
    target_reduction_pct: 0.2,
    price_signal: 0.15,
    reason: "Peak demand management"
  })

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"
  const MEMBER_ID = "user_001" // TODO: Get from auth context

  // Get user role on mount
  useEffect(() => {
    const role = localStorage.getItem('role') || 'member'
    setUserRole(role)
  }, [])

  // Fetch all events
  const fetchEvents = async () => {
    try {
      const response = await fetch(`${API_BASE}/demand-response/events`)
      const data = await response.json()
      if (data.status === "success") {
        setEvents(data.events || [])
      }
    } catch (err) {
      console.error("Error fetching events:", err)
    }
  }

  // Fetch DR metrics from dashboard
  const fetchMetrics = async () => {
    try {
      const response = await fetch(`${API_BASE}/community-dashboard/presentation/community-dashboard`)
      const data = await response.json()
      
      // Extract demand_response from the response
      // The structure might be nested, so we need to find it
      const currentData = data
      if (currentData?.demand_response) {
        setMetrics(currentData.demand_response)
      }
    } catch (err) {
      console.error("Error fetching metrics:", err)
    }
  }

  // Fetch member DR status
  const fetchMemberStatus = async () => {
    try {
      const response = await fetch(`${API_BASE}/demand-response/member/${MEMBER_ID}/status`)
      const data = await response.json()
      if (data.status === "success") {
        setMemberStatus(data)
      }
    } catch (err) {
      console.error("Error fetching member status:", err)
    }
  }

  // Fetch DR recommendations
  const fetchRecommendations = async () => {
    try {
      const response = await fetch(`${API_BASE}/demand-response/recommendations`)
      const data = await response.json()
      if (data.status === "success") {
        setRecommendations(data.recommendations || [])
      }
    } catch (err) {
      console.error("Error fetching recommendations:", err)
    }
  }

  useEffect(() => {
    fetchEvents()
    fetchMetrics()
    fetchMemberStatus()
    fetchRecommendations()
    
    // Refresh every 30 seconds
    const interval = setInterval(() => {
      fetchEvents()
      fetchMetrics()
      fetchMemberStatus()
      fetchRecommendations()
    }, 30000)
    
    return () => clearInterval(interval)
  }, [])

  // Create new DR event
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const response = await fetch(`${API_BASE}/demand-response/events/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newEvent)
      })

      const data = await response.json()
      
      if (response.ok && data.status === "success") {
        setSuccess(`Event "${newEvent.title}" created successfully!`)
        setNewEvent({
          title: "",
          duration_hours: 2,
          target_reduction_pct: 0.2,
          price_signal: 0.15,
          reason: "Peak demand management"
        })
        fetchEvents()
        setActiveTab("events")
      } else {
        setError(data.detail || "Failed to create event")
      }
    } catch (err) {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  // Opt in to event
  const handleOptIn = async (eventId: string) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_BASE}/demand-response/opt-in`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member_id: MEMBER_ID,
          event_id: eventId
        })
      })

      const data = await response.json()
      
      if (response.ok && data.status === "success") {
        setSuccess("Successfully opted in to event!")
        fetchEvents()
        fetchMemberStatus()
      } else {
        setError(data.detail || "Failed to opt in")
      }
    } catch (err) {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  // Opt out of event
  const handleOptOut = async (eventId: string) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_BASE}/demand-response/opt-out`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member_id: MEMBER_ID,
          event_id: eventId
        })
      })

      const data = await response.json()
      
      if (response.ok && data.status === "success") {
        setSuccess("Successfully opted out of event!")
        fetchEvents()
        fetchMemberStatus()
      } else {
        setError(data.detail || "Failed to opt out")
      }
    } catch (err) {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const isParticipating = (eventId: string) => {
    return memberStatus?.participating_events.some(e => e.event_id === eventId) || false
  }

  // Use recommendation to auto-fill create form
  const useRecommendation = (rec: DRRecommendation) => {
    setNewEvent({
      title: rec.title,
      duration_hours: rec.duration_hours,
      target_reduction_pct: rec.target_reduction_pct,
      price_signal: rec.price_signal,
      reason: rec.reason
    })
    setActiveTab("create")
    setSuccess(`Using recommendation: ${rec.title}. Review and adjust if needed.`)
  }

  // Dismiss recommendation
  const handleDismissRecommendation = async (recId: string) => {
    try {
      const response = await fetch(`${API_BASE}/demand-response/recommendations/${recId}/dismiss`, {
        method: "POST"
      })
      
      if (response.ok) {
        setRecommendations(recs => recs.filter(r => r.recommendation_id !== recId))
        setSuccess("Recommendation dismissed")
      }
    } catch (err) {
      console.error("Error dismissing recommendation:", err)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-red-100 border-red-500 text-red-900"
      case "high": return "bg-orange-100 border-orange-500 text-orange-900"
      case "medium": return "bg-yellow-100 border-yellow-500 text-yellow-900"
      default: return "bg-blue-100 border-blue-500 text-blue-900"
    }
  }

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "critical": return <Badge variant="destructive">Critical</Badge>
      case "high": return <Badge className="bg-orange-500">High</Badge>
      case "medium": return <Badge className="bg-yellow-500">Medium</Badge>
      default: return <Badge variant="secondary">Low</Badge>
    }
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Demand Response</h1>
            <p className="text-muted-foreground mt-1">
              Participate in peak demand management and earn rewards
            </p>
          </div>
          <Badge variant={metrics && metrics.active_event_count > 0 ? "default" : "secondary"} className="text-lg px-4 py-2">
            {metrics?.active_event_count || 0} Active Event(s)
          </Badge>
        </div>

        {/* Alerts */}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {success && (
          <Alert>
            <CheckCircle2 className="h-4 w-4" />
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        {/* DR Recommendations (Smart Triggers) - Only show to managers */}
        {recommendations.length > 0 && (userRole === 'manager' || userRole === 'admin') && (
          <div className="space-y-3">
            {recommendations.map((rec) => (
              <Alert key={rec.recommendation_id} className={`border-2 ${getSeverityColor(rec.severity)}`}>
                <div className="flex items-start justify-between w-full">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="h-5 w-5" />
                      <h3 className="font-semibold text-lg">{rec.title}</h3>
                      {getSeverityBadge(rec.severity)}
                    </div>
                    <AlertDescription className="mb-3">
                      {rec.reason}
                    </AlertDescription>
                    <div className="flex items-center gap-4 text-sm mb-3">
                      <div>
                        <span className="font-medium">Target Reduction:</span> {(rec.target_reduction_pct * 100).toFixed(0)}%
                      </div>
                      <div>
                        <span className="font-medium">Duration:</span> {rec.duration_hours}h
                      </div>
                      <div>
                        <span className="font-medium">Reward:</span> ${rec.price_signal.toFixed(3)}/kWh
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm"
                        onClick={() => useRecommendation(rec)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Create Event
                      </Button>
                      <Button 
                        size="sm"
                        variant="outline"
                        onClick={() => handleDismissRecommendation(rec.recommendation_id)}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Dismiss
                      </Button>
                    </div>
                  </div>
                </div>
              </Alert>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex space-x-2 border-b border-border">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "overview"
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("events")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "events"
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            All Events
          </button>
          {/* Only show Create Event tab to managers/admins */}
          {(userRole === 'manager' || userRole === 'admin') && (
            <button
              onClick={() => setActiveTab("create")}
              className={`px-4 py-2 font-medium transition-colors ${
                activeTab === "create"
                  ? "border-b-2 border-primary text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Create Event
            </button>
          )}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Current Reduction</p>
                    <p className="text-2xl font-bold text-foreground">
                      {((memberStatus?.current_reduction_pct || 0) * 100).toFixed(0)}%
                    </p>
                  </div>
                  <TrendingDown className="h-8 w-8 text-green-500" />
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Community Shed</p>
                    <p className="text-2xl font-bold text-foreground">
                      {(metrics?.actual_reduction_kw || 0).toFixed(1)} kW
                    </p>
                  </div>
                  <Zap className="h-8 w-8 text-orange-500" />
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Participants</p>
                    <p className="text-2xl font-bold text-foreground">
                      {metrics?.participating_member_count || 0}
                    </p>
                  </div>
                  <Users className="h-8 w-8 text-blue-500" />
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Price Signal</p>
                    <p className="text-2xl font-bold text-foreground">
                      ${(metrics?.price_signal_usd_per_kwh || 0).toFixed(3)}/kWh
                    </p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
              </Card>
            </div>

            {/* Active Events */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Active Events</h2>
              {metrics && metrics.active_events && metrics.active_events.length > 0 ? (
                <div className="space-y-4">
                  {metrics.active_events.map((event) => (
                    <div key={event.event_id} className="p-4 bg-background rounded-lg border border-border">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold">{event.title}</h3>
                            <Badge variant="default">Active</Badge>
                            {isParticipating(event.event_id) && (
                              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                                Participating
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{event.reason}</p>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">Target Reduction</p>
                              <p className="font-semibold">{(event.target_reduction_pct * 100).toFixed(0)}%</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Reward</p>
                              <p className="font-semibold">${event.price_signal_usd_per_kwh.toFixed(3)}/kWh</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Participants</p>
                              <p className="font-semibold">{event.participant_count}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Ends At</p>
                              <p className="font-semibold">
                                {new Date(event.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="ml-4">
                          {isParticipating(event.event_id) ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOptOut(event.event_id)}
                              disabled={loading}
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              Opt Out
                            </Button>
                          ) : (
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => handleOptIn(event.event_id)}
                              disabled={loading}
                            >
                              <CheckCircle2 className="h-4 w-4 mr-2" />
                              Opt In
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <AlertCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No active demand response events</p>
                </div>
              )}
            </Card>

            {/* My Participation */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">My Participation</h2>
              {memberStatus && memberStatus.participating_events.length > 0 ? (
                <div className="space-y-3">
                  {memberStatus.participating_events.map((event) => (
                    <div key={event.event_id} className="flex items-center justify-between p-3 bg-background rounded-lg border border-border">
                      <div>
                        <p className="font-medium">{event.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(event.start_time).toLocaleDateString()} • {(event.target_reduction_pct * 100).toFixed(0)}% reduction
                        </p>
                      </div>
                      <Badge variant={event.status === "active" ? "default" : "secondary"}>
                        {event.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>Not participating in any events</p>
                </div>
              )}
            </Card>
          </div>
        )}

        {/* All Events Tab */}
        {activeTab === "events" && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">All Demand Response Events</h2>
            {events.length > 0 ? (
              <div className="space-y-4">
                {events.map((event) => (
                  <div key={event.event_id} className="p-4 bg-background rounded-lg border border-border">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{event.title}</h3>
                          <Badge variant={
                            event.status === "active" ? "default" :
                            event.status === "upcoming" ? "secondary" : "outline"
                          }>
                            {event.status}
                          </Badge>
                          {isParticipating(event.event_id) && (
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                              Participating
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{event.reason}</p>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Start
                            </p>
                            <p className="font-medium">
                              {new Date(event.start_time).toLocaleString([], { 
                                month: 'short', 
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              End
                            </p>
                            <p className="font-medium">
                              {new Date(event.end_time).toLocaleString([], { 
                                month: 'short', 
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Target</p>
                            <p className="font-semibold text-orange-600">
                              {(event.target_reduction_pct * 100).toFixed(0)}%
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Reward</p>
                            <p className="font-semibold text-green-600">
                              ${event.price_signal_usd_per_kwh.toFixed(3)}/kWh
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Participants</p>
                            <p className="font-semibold">{event.participant_count}</p>
                          </div>
                        </div>
                      </div>
                      {event.status === "active" && (
                        <div className="ml-4">
                          {isParticipating(event.event_id) ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOptOut(event.event_id)}
                              disabled={loading}
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              Opt Out
                            </Button>
                          ) : (
                            <Button
                              variant="default"
                              size="sm"
                              onClick={() => handleOptIn(event.event_id)}
                              disabled={loading}
                            >
                              <CheckCircle2 className="h-4 w-4 mr-2" />
                              Opt In
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Calendar className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <p>No demand response events yet</p>
              </div>
            )}
          </Card>
        )}

        {/* Create Event Tab */}
        {activeTab === "create" && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Create Demand Response Event</h2>
            <form onSubmit={handleCreateEvent} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Event Title *</Label>
                <Input
                  id="title"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  placeholder="e.g., Peak Hour Reduction"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason">Reason</Label>
                <Textarea
                  id="reason"
                  value={newEvent.reason}
                  onChange={(e) => setNewEvent({ ...newEvent, reason: e.target.value })}
                  placeholder="e.g., High grid demand expected during evening peak hours"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (hours) *</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="0.5"
                    max="24"
                    step="0.5"
                    value={newEvent.duration_hours}
                    onChange={(e) => setNewEvent({ ...newEvent, duration_hours: parseFloat(e.target.value) })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reduction">Target Reduction (%) *</Label>
                  <Input
                    id="reduction"
                    type="number"
                    min="5"
                    max="50"
                    step="5"
                    value={newEvent.target_reduction_pct * 100}
                    onChange={(e) => setNewEvent({ ...newEvent, target_reduction_pct: parseFloat(e.target.value) / 100 })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price">Price Signal ($/kWh) *</Label>
                  <Input
                    id="price"
                    type="number"
                    min="0.01"
                    max="1.00"
                    step="0.01"
                    value={newEvent.price_signal}
                    onChange={(e) => setNewEvent({ ...newEvent, price_signal: parseFloat(e.target.value) })}
                    required
                  />
                </div>
              </div>

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Event will start immediately upon creation. Members will be notified and can opt in to participate.
                </AlertDescription>
              </Alert>

              <div className="flex justify-end space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setActiveTab("overview")}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  <Plus className="h-4 w-4 mr-2" />
                  {loading ? "Creating..." : "Create Event"}
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </div>
  )
}

