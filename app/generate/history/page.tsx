"use client"

import useSWR from "swr"
import { fetcher } from "@/lib/fetcher"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

type HistoryItem = {
  id: string
  type: string
  topics: string
  createdAt: string
  title: string
}

export default function HistoryPage() {
  const { data } = useSWR<{ items: HistoryItem[] }>("/api/ai/history", fetcher)

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-balance">Generated Resources History</h1>
        <p className="text-sm text-muted-foreground">Previously generated notes, quizzes, and more.</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Recent</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {(data?.items ?? []).map((it) => (
            <div key={it.id} className="flex items-center justify-between border rounded-md p-3">
              <div className="space-y-0.5">
                <div className="font-medium">{it.title}</div>
                <div className="text-xs text-muted-foreground">
                  {it.type} • {it.topics} • {new Date(it.createdAt).toLocaleString()}
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" asChild>
                  <a href={`/generate?type=${encodeURIComponent(it.type)}&topics=${encodeURIComponent(it.topics)}`}>
                    Reopen
                  </a>
                </Button>
                <Button variant="secondary">Export</Button>
              </div>
            </div>
          ))}
          {!data?.items?.length && <div className="text-sm text-muted-foreground">No history yet.</div>}
        </CardContent>
      </Card>
    </div>
  )
}
