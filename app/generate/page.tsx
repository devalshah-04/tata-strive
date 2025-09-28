import { ResourceModal } from "@/components/ai/resource-modal"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function GeneratePage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-balance">Generate Resources</h1>
        <p className="text-sm text-muted-foreground">
          Use AI to create tailored notes, quizzes, flashcards, mind maps, and practice sets.
        </p>
      </header>
      <div className="flex items-center gap-3">
        <a className="text-sm underline text-(--color-primary)" href="/generate/history">
          View History
        </a>
        <a className="text-sm underline text-(--color-primary)" href="/uploads">
          Upload Materials
        </a>
      </div>
      <ResourceModal />
      <Card>
        <CardHeader>
          <CardTitle>Tips</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Select resource type, set constraints, and import topics from weaknesses to generate targeted content.
        </CardContent>
      </Card>
    </div>
  )
}
