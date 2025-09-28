"use client"

import { Line, LineChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

export function ScoreTrend({ data }: { data: { date: string; avg: number }[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Average Score Trend</CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <ChartContainer
          config={{
            avg: { label: "Average %", color: "hsl(var(--chart-1))" },
          }}
          className="h-full"
        >
          <ResponsiveContainer>
            <LineChart data={data} margin={{ left: 8, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 100]} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line type="monotone" dataKey="avg" stroke="var(--color-avg)" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
