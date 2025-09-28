import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function HelpPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-balance">Help</h1>
        <p className="text-sm text-muted-foreground">Find guidance and support for the dashboard.</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Contact & Docs</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Refer to internal documentation or reach support when needed.
        </CardContent>
      </Card>
    </div>
  )
}
