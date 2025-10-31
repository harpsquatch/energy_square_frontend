"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Brain, Plus, Settings, Send, TrendingUp, AlertCircle, Zap } from "lucide-react"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

export function AIAdvisorView() {
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string }>>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [showChat, setShowChat] = useState(false)
  const [activeTab, setActiveTab] = useState<"chat" | "forecast">("chat")

  const dayAheadData = [
    { hour: "00:00", generation: 0, consumption: 12, price: 0.18 },
    { hour: "04:00", generation: 2, consumption: 8, price: 0.15 },
    { hour: "08:00", generation: 18, consumption: 22, price: 0.22 },
    { hour: "12:00", generation: 42, consumption: 28, price: 0.28 },
    { hour: "16:00", generation: 35, consumption: 35, price: 0.32 },
    { hour: "20:00", generation: 8, consumption: 45, price: 0.35 },
    { hour: "23:00", generation: 0, consumption: 15, price: 0.2 },
  ]

  const weekAheadData = [
    { day: "Mon", generation: 180, consumption: 165, price: 0.26 },
    { day: "Tue", generation: 195, consumption: 172, price: 0.24 },
    { day: "Wed", generation: 165, consumption: 168, price: 0.28 },
    { day: "Thu", generation: 210, consumption: 175, price: 0.22 },
    { day: "Fri", generation: 225, consumption: 180, price: 0.25 },
    { day: "Sat", generation: 240, consumption: 155, price: 0.3 },
    { day: "Sun", generation: 200, consumption: 145, price: 0.27 },
  ]

  const impactedParameters = [
    {
      name: "Energy Price",
      current: "$0.28/kWh",
      forecast: "$0.32/kWh (peak hours)",
      impact: "↑ 14% increase expected",
      recommendation: "Sell energy during peak hours (4-8 PM)",
      color: "text-orange-500",
    },
    {
      name: "Demand Response",
      current: "No active events",
      forecast: "High demand event likely",
      impact: "Grid stress predicted 6-9 PM",
      recommendation: "Prepare to reduce load or sell stored energy",
      color: "text-red-500",
    },
    {
      name: "Device Scheduling",
      current: "Normal operation",
      forecast: "Optimal charging window 10 AM - 2 PM",
      impact: "Peak solar generation expected",
      recommendation: "Schedule battery charging for maximum efficiency",
      color: "text-green-500",
    },
    {
      name: "Grid Stability",
      current: "98% stable",
      forecast: "95% stability (evening peak)",
      impact: "Frequency may drop to 59.8 Hz",
      recommendation: "Participate in demand response for rewards",
      color: "text-yellow-500",
    },
    {
      name: "Carbon Intensity",
      current: "45 gCO2/kWh",
      forecast: "62 gCO2/kWh (evening)",
      impact: "↑ 38% increase during peak",
      recommendation: "Maximize renewable usage during low-carbon hours",
      color: "text-blue-500",
    },
    {
      name: "Trading Opportunity",
      current: "Moderate",
      forecast: "High opportunity Thu-Sat",
      impact: "Price spread: $0.08/kWh",
      recommendation: "Buy low (Mon-Tue), sell high (Sat)",
      color: "text-emerald-500",
    },
  ]

  const handleSendMessage = async () => {
    if (!input.trim()) return

    const userMessage = input
    setInput("")
    setMessages((prev) => [...prev, { role: "user", content: userMessage }])
    setLoading(true)
    setShowChat(true)

    // Simulate AI response with realistic energy advice
    setTimeout(() => {
      let response = ""
      const lowerInput = userMessage.toLowerCase()

      if (lowerInput.includes("consumption") || lowerInput.includes("usage")) {
        response =
          "Based on your energy patterns, I notice your peak consumption is between 6-9 PM. I recommend shifting non-essential loads to off-peak hours (10 PM - 6 AM) to save 15-20% on energy costs. Your solar panels are performing optimally at 94% efficiency."
      } else if (lowerInput.includes("trading") || lowerInput.includes("sell")) {
        response =
          "Current market conditions are favorable for selling energy. The price is at $0.28/kWh, which is 12% above your 30-day average. I recommend selling 50 kWh from your battery storage now. Predicted price drop to $0.24/kWh in 2 hours."
      } else if (lowerInput.includes("battery") || lowerInput.includes("storage")) {
        response =
          "Your battery is at 78% capacity. Based on weather forecasts, I predict 6 hours of strong sunlight tomorrow. I recommend charging to 100% today and discharging to 20% during peak hours tomorrow to maximize revenue."
      } else if (lowerInput.includes("forecast") || lowerInput.includes("predict")) {
        response =
          "Tomorrow's forecast: 85% sunny, 12 mph winds. Predicted generation: 45 kWh (solar) + 8 kWh (wind). Expected consumption: 38 kWh. Surplus: 15 kWh available for trading or storage. Peak prices expected 4-8 PM."
      } else if (lowerInput.includes("carbon") || lowerInput.includes("emissions")) {
        response =
          "Your renewable energy usage has offset 2.4 tons of CO2 this month! That's equivalent to planting 40 trees. Keep up the great work. Your community has collectively offset 156 tons of CO2."
      } else if (lowerInput.includes("device") || lowerInput.includes("solar")) {
        response =
          "Your solar panels are performing well with 94% efficiency. Wind turbine efficiency is at 87%. I recommend scheduling maintenance for your inverter next week to maintain optimal performance."
      } else {
        response =
          "I can help you with energy optimization, consumption forecasting, trading recommendations, device health monitoring, and carbon impact analysis. What specific area would you like to explore?"
      }

      setMessages((prev) => [...prev, { role: "assistant", content: response }])
      setLoading(false)
    }, 1000)
  }

  if (!showChat && messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col bg-background items-center justify-center p-4">
        {/* Decorative background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-64 h-64 border border-green-500/10 rounded-full" />
          <div className="absolute bottom-32 right-20 w-96 h-96 border border-green-500/10 rounded-full" />
          <div className="absolute top-1/3 right-1/4 w-48 h-48 border border-green-500/5 rounded-full" />
        </div>

        {/* Main content */}
        <div className="relative z-10 max-w-2xl w-full text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl font-bold text-white">What do you want to optimize?</h1>
            <p className="text-lg text-muted-foreground">Start with a single prompt. AI-powered energy insights.</p>
          </div>

          {/* Large input field */}
          <div className="relative">
            <div className="flex items-center gap-3 bg-muted/30 border border-border rounded-2xl px-6 py-4 hover:border-green-500/50 transition-colors focus-within:border-green-500 focus-within:ring-1 focus-within:ring-green-500/20">
              <Input
                placeholder="Ask about energy optimization, trading, forecasts, devices..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                disabled={loading}
                className="border-0 bg-transparent text-lg placeholder:text-muted-foreground/60 focus:outline-none focus:ring-0"
              />
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-muted rounded-lg transition-colors text-muted-foreground hover:text-foreground">
                  <Plus className="w-5 h-5" />
                </button>
                <button className="p-2 hover:bg-muted rounded-lg transition-colors text-muted-foreground hover:text-foreground">
                  <Settings className="w-5 h-5" />
                </button>
                <Button
                  onClick={handleSendMessage}
                  disabled={loading || !input.trim()}
                  size="sm"
                  className="bg-green-600 hover:bg-green-700 text-white rounded-lg"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Quick suggestions */}
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Try asking about:</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {[
                "Energy consumption patterns",
                "Trading opportunities",
                "Battery optimization",
                "Carbon impact",
                "Device health",
                "Tomorrow's forecast",
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => {
                    setInput(suggestion)
                  }}
                  className="px-4 py-2 rounded-full border border-border hover:border-green-500/50 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* Header with tabs */}
      <div className="border-b border-border p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Brain className="w-6 h-6 text-green-500" />
            <div>
              <h1 className="text-xl font-bold">AI Energy Advisor</h1>
              <p className="text-sm text-muted-foreground">Intelligent recommendations powered by machine learning</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("chat")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "chat" ? "bg-green-600 text-white" : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            Chat
          </button>
          <button
            onClick={() => setActiveTab("forecast")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "forecast"
                ? "bg-green-600 text-white"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            Forecasts & Impact
          </button>
        </div>
      </div>

      {activeTab === "forecast" ? (
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Day Ahead Forecast */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              <h2 className="text-lg font-semibold">Day Ahead Forecast (24 Hours)</h2>
            </div>
            <div className="bg-card rounded-lg p-4 border border-border">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dayAheadData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="hour" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(0,0,0,0.8)",
                      border: "1px solid rgba(255,255,255,0.2)",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="generation" stroke="#22c55e" strokeWidth={2} name="Generation (kWh)" />
                  <Line
                    type="monotone"
                    dataKey="consumption"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    name="Consumption (kWh)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Week Ahead Forecast */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-500" />
              <h2 className="text-lg font-semibold">Week Ahead Forecast (7 Days)</h2>
            </div>
            <div className="bg-card rounded-lg p-4 border border-border">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={weekAheadData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="day" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "rgba(0,0,0,0.8)",
                      border: "1px solid rgba(255,255,255,0.2)",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="generation" fill="#22c55e" name="Generation (kWh)" />
                  <Bar dataKey="consumption" fill="#f59e0b" name="Consumption (kWh)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Impacted Parameters */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <h2 className="text-lg font-semibold">Parameters Impacted by Forecast</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {impactedParameters.map((param, idx) => (
                <div key={idx} className="bg-card rounded-lg p-4 border border-border space-y-3">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold">{param.name}</h3>
                    <Zap className={`w-4 h-4 ${param.color}`} />
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>
                      <p className="text-muted-foreground">Current</p>
                      <p className="text-foreground font-medium">{param.current}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Forecast</p>
                      <p className="text-foreground font-medium">{param.forecast}</p>
                    </div>
                    <div>
                      <p className={`text-sm font-medium ${param.color}`}>{param.impact}</p>
                    </div>
                    <div className="pt-2 border-t border-border">
                      <p className="text-muted-foreground text-xs">Recommendation</p>
                      <p className="text-foreground text-sm">{param.recommendation}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Chat area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-md px-4 py-3 rounded-lg ${
                    msg.role === "user"
                      ? "bg-green-600 text-white rounded-br-none"
                      : "bg-muted text-foreground rounded-bl-none"
                  }`}
                >
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-muted text-foreground px-4 py-3 rounded-lg rounded-bl-none">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-foreground rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-foreground rounded-full animate-bounce delay-100" />
                    <div className="w-2 h-2 bg-foreground rounded-full animate-bounce delay-200" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input area */}
          <div className="border-t border-border p-4">
            <div className="flex gap-2">
              <Input
                placeholder="Ask a follow-up question..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                disabled={loading}
                className="flex-1"
              />
              <Button onClick={handleSendMessage} disabled={loading} className="bg-green-600 hover:bg-green-700">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
