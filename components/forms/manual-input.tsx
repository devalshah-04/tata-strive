"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { postJson } from "@/lib/fetcher"

export function ManualInputForm({ contextId, scope }: { contextId: string; scope: "class" | "student" }) {
  const [name, setName] = useState("")
  const [value, setValue] = useState("")
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const submit = async () => {
    setSaving(true)
    setMessage(null)
    try {
      await postJson("/api/journey", { contextId, scope, name, value })
      setMessage("Saved")
      setName("")
      setValue("")
    } catch (e: any) {
      setMessage("Failed to save")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manual Input</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor={`metric-${scope}`}>Metric Name</Label>
          <Input
            id={`metric-${scope}`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New Test Score"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={`value-${scope}`}>Value</Label>
          <Input id={`value-${scope}`} value={value} onChange={(e) => setValue(e.target.value)} placeholder="78" />
        </div>
        <div className="flex items-end">
          <Button onClick={submit} disabled={saving || !name || !value}>
            {saving ? "Saving..." : "Add"}
          </Button>
        </div>
        {message ? <div className="md:col-span-3 text-sm text-muted-foreground">{message}</div> : null}
      </CardContent>
    </Card>
  )
}
