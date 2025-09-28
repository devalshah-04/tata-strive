"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, ResponsiveContainer } from "recharts"

export function PassRate({ data }: { data: { label: string; rate: number }[] }) {
  const last = data[data.length - 1]?.rate ?? 0
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>Pass Rates</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-semibold">{last}%</div>
        <div className="text-xs text-muted-foreground mb-2">Most recent</div>
        <div className="h-16">
          <ResponsiveContainer>
            <BarChart data={data}>
              <Bar dataKey="rate" fill="hsl(var(--chart-4))" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
