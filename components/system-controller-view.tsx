"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useSystemNotices } from "@/hooks/use-api-data"
import { apiClient } from "@/lib/api-client"

export function SystemControllerView() {
  const { data: notices, refresh } = useSystemNotices() as any
  const [type, setType] = useState("info")
  const [severity, setSeverity] = useState("medium")
  const [message, setMessage] = useState("")
  const [affected, setAffected] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const submit = async () => {
    setSubmitting(true)
    try {
      await apiClient.createSystemNotice({ type, severity, message, affected_users: Number(affected) })
      setMessage("")
      setAffected(0)
      await refresh()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex-1 overflow-y-auto bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card className="p-4 border border-border">
          <h2 className="text-lg font-semibold mb-3">Create System Notice</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
            <div>
              <label className="text-xs text-muted-foreground">Type</label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="info">info</SelectItem>
                  <SelectItem value="warning">warning</SelectItem>
                  <SelectItem value="success">success</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Severity</label>
              <Select value={severity} onValueChange={setSeverity}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">low</SelectItem>
                  <SelectItem value="medium">medium</SelectItem>
                  <SelectItem value="high">high</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Affected Users</label>
              <Input type="number" value={affected} onChange={e => setAffected(Number(e.target.value))} />
            </div>
          </div>
          <div className="mb-3">
            <label className="text-xs text-muted-foreground">Message</label>
            <Textarea value={message} onChange={e => setMessage(e.target.value)} rows={3} />
          </div>
          <Button disabled={submitting || !message.trim()} onClick={submit}>
            {submitting ? "Submitting..." : "Publish Notice"}
          </Button>
        </Card>

        <Card className="p-4 border border-border">
          <h2 className="text-lg font-semibold mb-3">Recent Notices</h2>
          <div className="space-y-2">
            {Array.isArray(notices) && notices.length > 0 ? notices.map((n: any, idx: number) => (
              <div key={idx} className="p-3 bg-background border border-border rounded">
                <div className="text-sm font-medium">[{n.type}/{n.severity}] {n.message}</div>
                <div className="text-xs text-muted-foreground">Affected: {n.affected_users} • {n.created_at}</div>
              </div>
            )) : (
              <div className="text-sm text-muted-foreground">No notices available.</div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}


