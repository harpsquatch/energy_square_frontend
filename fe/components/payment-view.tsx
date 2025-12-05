"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { 
  DollarSign, 
  Zap, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  History, 
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle
} from "lucide-react"
import { apiClient } from "@/lib/api-client"

export function PaymentView() {
  const [memberId, setMemberId] = useState<string>("")
  const [balance, setBalance] = useState<number>(0)
  const [cashBalance, setCashBalance] = useState<number>(0)
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  
  // Form states
  const [buyAmount, setBuyAmount] = useState("")
  const [withdrawAmount, setWithdrawAmount] = useState("")
  const [showBuyForm, setShowBuyForm] = useState(false)
  const [showWithdrawForm, setShowWithdrawForm] = useState(false)

  // Get member ID from localStorage
  useEffect(() => {
    const storedMemberId = localStorage.getItem("member_id")
    if (storedMemberId) {
      setMemberId(storedMemberId)
    }

    // Listen for storage changes (login/logout)
    const handleStorageChange = () => {
      const newMemberId = localStorage.getItem("member_id")
      if (newMemberId !== memberId) {
        setMemberId(newMemberId || "")
      }
    }

    window.addEventListener('storage', handleStorageChange)
    // Also poll for same-tab updates
    const interval = setInterval(() => {
      const newMemberId = localStorage.getItem("member_id")
      if (newMemberId !== memberId) {
        setMemberId(newMemberId || "")
      }
    }, 1000)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      clearInterval(interval)
    }
  }, [memberId])

  // Fetch credit balance and transaction history
  const fetchCredits = async () => {
    if (!memberId) return

    try {
      const response = await apiClient.getEnergyCredits(memberId) as any
      if (response.status === "success") {
        setBalance(response.balance || 0)
        setTransactions(response.transactions || [])
      }
    } catch (err) {
      console.error("Error fetching credits:", err)
    }
  }

  // Fetch user profile for cash balance
  const fetchUserProfile = async () => {
    if (!memberId) return

    try {
      const response = await apiClient.getUserProfile(memberId) as any
      if (response.status === "success") {
        setCashBalance(response.wallet?.cash_balance || 0)
      }
    } catch (err) {
      console.error("Error fetching user profile:", err)
    }
  }

  // Load data on mount and when memberId changes
  useEffect(() => {
    if (memberId) {
      fetchCredits()
      fetchUserProfile()
    }
  }, [memberId])

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!memberId) return

    const interval = setInterval(() => {
      fetchCredits()
      fetchUserProfile()
    }, 30000)

    return () => clearInterval(interval)
  }, [memberId])

  const handleBuyCredits = async () => {
    const amount = parseFloat(buyAmount)
    if (isNaN(amount) || amount <= 0) {
      setError("Please enter a valid amount greater than 0")
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const response = await apiClient.buyEnergyCredits(memberId, amount) as any
      if (response.status === "success") {
        setSuccess(`Successfully purchased ${amount.toFixed(2)} credits!`)
        setBuyAmount("")
        setShowBuyForm(false)
        // Refresh data
        await fetchCredits()
        await fetchUserProfile()
        setTimeout(() => setSuccess(null), 5000)
      }
    } catch (err: any) {
      setError(err.message || "Failed to buy credits")
      setTimeout(() => setError(null), 5000)
    } finally {
      setLoading(false)
    }
  }

  const handleWithdrawCredits = async () => {
    const amount = parseFloat(withdrawAmount)
    if (isNaN(amount) || amount <= 0) {
      setError("Please enter a valid amount greater than 0")
      return
    }

    if (balance < amount) {
      setError("Insufficient credits for withdrawal")
      setTimeout(() => setError(null), 5000)
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const response = await apiClient.withdrawEnergyCredits(memberId, amount) as any
      if (response.status === "success") {
        setSuccess(`Successfully withdrew ${amount.toFixed(2)} credits as cash!`)
        setWithdrawAmount("")
        setShowWithdrawForm(false)
        // Refresh data
        await fetchCredits()
        await fetchUserProfile()
        setTimeout(() => setSuccess(null), 5000)
      }
    } catch (err: any) {
      setError(err.message || "Failed to withdraw credits")
      setTimeout(() => setError(null), 5000)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch {
      return dateString
    }
  }

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "purchase":
        return <ArrowDownCircle className="w-5 h-5 text-green-500" />
      case "withdrawal":
        return <ArrowUpCircle className="w-5 h-5 text-blue-500" />
      case "credit":
        return <CheckCircle2 className="w-5 h-5 text-green-500" />
      case "debit":
        return <XCircle className="w-5 h-5 text-red-500" />
      default:
        return <History className="w-5 h-5 text-gray-500" />
    }
  }

  const getTransactionLabel = (type: string) => {
    switch (type) {
      case "purchase":
        return "Purchased Credits"
      case "withdrawal":
        return "Withdrawn to Cash"
      case "credit":
        return "Received from Trade"
      case "debit":
        return "Paid for Trade"
      default:
        return "Transaction"
    }
  }

  if (!memberId) {
    return (
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto">
          <Card className="p-8 text-center">
            <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Please Log In</h2>
            <p className="text-muted-foreground">You need to be logged in to access payment features.</p>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 bg-background">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-bold text-foreground">Payment & Credits</h1>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                fetchCredits()
                fetchUserProfile()
              }}
              disabled={loading}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
          <p className="text-muted-foreground">Manage your energy credits and cash balance</p>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <Card className="p-4 mb-6 bg-green-500/10 border-green-500/20">
            <div className="flex items-center gap-2 text-green-500">
              <CheckCircle2 className="w-5 h-5" />
              <p>{success}</p>
            </div>
          </Card>
        )}

        {error && (
          <Card className="p-4 mb-6 bg-red-500/10 border-red-500/20">
            <div className="flex items-center gap-2 text-red-500">
              <XCircle className="w-5 h-5" />
              <p>{error}</p>
            </div>
          </Card>
        )}

        {/* Balance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Energy Credits Card */}
          <Card className="p-6 bg-card border border-border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Energy Credits</p>
                <p className="text-4xl font-bold text-green-500">{balance.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground mt-1">Available for trading</p>
              </div>
              <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center">
                <Zap className="w-8 h-8 text-green-500" />
              </div>
            </div>
            <Button
              className="w-full"
              onClick={() => {
                setShowBuyForm(!showBuyForm)
                setShowWithdrawForm(false)
              }}
              variant="outline"
            >
              <ArrowDownCircle className="w-4 h-4 mr-2" />
              Buy Credits
            </Button>
            {showBuyForm && (
              <div className="mt-4 pt-4 border-t border-border">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="buy-amount">Amount ($)</Label>
                    <Input
                      id="buy-amount"
                      type="number"
                      placeholder="Enter amount"
                      value={buyAmount}
                      onChange={(e) => setBuyAmount(e.target.value)}
                      min="0"
                      step="0.01"
                      className="mt-1"
                    />
                    <p className="text-xs text-muted-foreground mt-1">$1 = 1 credit (1:1 conversion)</p>
                  </div>
                  <Button
                    onClick={handleBuyCredits}
                    disabled={loading || !buyAmount}
                    className="w-full"
                  >
                    {loading ? "Processing..." : "Purchase Credits"}
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {/* Cash Balance Card */}
          <Card className="p-6 bg-card border border-border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Cash Balance</p>
                <p className="text-4xl font-bold text-blue-500">${cashBalance.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground mt-1">Total withdrawn from credits</p>
              </div>
              <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center">
                <DollarSign className="w-8 h-8 text-blue-500" />
              </div>
            </div>
            <Button
              className="w-full"
              onClick={() => {
                setShowWithdrawForm(!showWithdrawForm)
                setShowBuyForm(false)
              }}
              variant="outline"
              disabled={balance <= 0}
            >
              <ArrowUpCircle className="w-4 h-4 mr-2" />
              Withdraw Credits
            </Button>
            {showWithdrawForm && (
              <div className="mt-4 pt-4 border-t border-border">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="withdraw-amount">Amount</Label>
                    <Input
                      id="withdraw-amount"
                      type="number"
                      placeholder="Enter amount"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      min="0"
                      step="0.01"
                      max={balance}
                      className="mt-1"
                    />
                    <p className="text-xs text-muted-foreground mt-1">1 credit = $1 (1:1 conversion)</p>
                    <p className="text-xs text-muted-foreground">Available: {balance.toFixed(2)} credits</p>
                  </div>
                  <Button
                    onClick={handleWithdrawCredits}
                    disabled={loading || !withdrawAmount || parseFloat(withdrawAmount) > balance}
                    className="w-full"
                  >
                    {loading ? "Processing..." : "Withdraw to Cash"}
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Transaction History */}
        <Card className="p-6 bg-card border border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground">Transaction History</h2>
            <History className="w-5 h-5 text-muted-foreground" />
          </div>
          
          {transactions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <History className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No transactions yet</p>
              <p className="text-sm mt-1">Your transaction history will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-background rounded-lg border border-border hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1">
                    {getTransactionIcon(tx.type)}
                    <div className="flex-1">
                      <p className="font-medium text-foreground">
                        {getTransactionLabel(tx.type)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {tx.description || tx.transaction_id}
                      </p>
                      {tx.counterparty && tx.counterparty !== "system" && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {tx.type === "credit" ? "From" : "To"}: {tx.counterparty}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDate(tx.timestamp)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    {tx.type === "purchase" || tx.type === "credit" ? (
                      <p className="text-lg font-bold text-green-500">
                        +{tx.credit_amount?.toFixed(2) || tx.amount?.toFixed(2) || "0.00"}
                      </p>
                    ) : (
                      <p className="text-lg font-bold text-red-500">
                        -{tx.amount?.toFixed(2) || "0.00"}
                      </p>
                    )}
                    {tx.cash_amount && (
                      <p className="text-xs text-muted-foreground">
                        ${tx.cash_amount.toFixed(2)} cash
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Info Section */}
        <Card className="p-6 bg-card border border-border mt-6">
          <h3 className="text-lg font-bold mb-4">How It Works</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-background rounded-lg">
              <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center mb-3">
                <ArrowDownCircle className="w-5 h-5 text-green-500" />
              </div>
              <h4 className="font-semibold mb-2">Buy Credits</h4>
              <p className="text-sm text-muted-foreground">
                Purchase energy credits with cash at a 1:1 rate ($1 = 1 credit). Credits are used for P2P energy trading.
              </p>
            </div>
            <div className="p-4 bg-background rounded-lg">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center mb-3">
                <Zap className="w-5 h-5 text-blue-500" />
              </div>
              <h4 className="font-semibold mb-2">Trade Energy</h4>
              <p className="text-sm text-muted-foreground">
                Use credits to buy energy from other community members. Sellers receive credits after each trade.
              </p>
            </div>
            <div className="p-4 bg-background rounded-lg">
              <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center mb-3">
                <ArrowUpCircle className="w-5 h-5 text-purple-500" />
              </div>
              <h4 className="font-semibold mb-2">Withdraw Cash</h4>
              <p className="text-sm text-muted-foreground">
                Convert your earned credits back to cash at any time. Withdrawal is instant at a 1:1 rate.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}


