"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function WeaknessesBar({
  data,
  onSelectTopic,
}: {
  data: { topic: string; weakness: number }[]
  onSelectTopic?: (topic: string) => void
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Weaknesses by Topic</CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <ResponsiveContainer>
          <BarChart data={data} margin={{ left: 8, right: 8 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="topic" />
            <YAxis />
            <Tooltip />
            <Bar
              dataKey="weakness"
              fill="hsl(var(--chart-3))"
              onClick={(entry: any) => {
                // Safely extract topic from clicked bar's payload
                const topic = entry?.payload?.topic
                if (topic && onSelectTopic) onSelectTopic(topic)
              }}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
