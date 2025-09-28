import useSWR from "swr"
import { fetcher } from "@/lib/fetcher"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Line, LineChart, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

export default function JourneyPage() {
  const { data } = useSWR<{ timeline: { date: string; avgScore: number; attendance: number }[] }>(
    "/api/journey",
    fetcher,
  )
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-balance">Class Journey</h1>
        <p className="text-sm text-muted-foreground">Visualize performance over time and add custom milestones.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Performance Over Time</CardTitle>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer>
            <LineChart data={data?.timeline ?? []} margin={{ left: 8, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="avgScore" stroke="hsl(var(--chart-1))" dot={false} name="Avg Score" />
              <Line type="monotone" dataKey="attendance" stroke="hsl(var(--chart-2))" dot={false} name="Attendance" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
