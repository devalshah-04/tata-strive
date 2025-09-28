"use client"

import { useRef, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { postJson } from "@/lib/fetcher"
import jsPDF from "jspdf"
import html2canvas from "html2canvas"

type GeneratedResource = {
  type: string
  title: string
  items: Array<{ question?: string; answer?: string; content?: string }>
}

export function ResourceModal({
  courseId,
  weaknessTopics,
}: {
  courseId?: string
  weaknessTopics?: string[]
}) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState<GeneratedResource | null>(null)
  const [form, setForm] = useState({
    type: "quiz",
    count: 5,
    difficulty: "medium",
    topics: "",
    prompt: "",
  })
  const exportRef = useRef<HTMLDivElement | null>(null)

  const importWeaknesses = () => {
    setForm((f) => ({ ...f, topics: (weaknessTopics ?? []).join(", ") }))
  }

  const generate = async () => {
    setLoading(true)
    try {
      const data = await postJson<GeneratedResource>("/api/ai/generate", {
        courseId,
        ...form,
      })
      setPreview(data)
    } finally {
      setLoading(false)
    }
  }

  const exportPDF = async () => {
    if (!preview || !exportRef.current) return
    const element = exportRef.current
    const canvas = await html2canvas(element, { scale: 2 })
    const imgData = canvas.toDataURL("image/png")
    const pdf = new jsPDF({ unit: "pt", format: "a4" })
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height)
    const imgWidth = canvas.width * ratio
    const imgHeight = canvas.height * ratio
    const x = (pageWidth - imgWidth) / 2
    const y = 40
    pdf.addImage(imgData, "PNG", x, y, imgWidth, imgHeight)
    pdf.save(`${preview.type}-${Date.now()}.pdf`)
  }

  const exportJSON = () => {
    if (!preview) return
    const blob = new Blob([JSON.stringify(preview, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${preview.type}-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Generate AI Resources</Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Generate Resources</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Form */}
          <div className="space-y-3">
            <div className="grid gap-1.5">
              <Label>Resource Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="quiz">Quiz</SelectItem>
                  <SelectItem value="notes">Notes</SelectItem>
                  <SelectItem value="flashcards">Flashcards</SelectItem>
                  <SelectItem value="mindmap">Mind Map</SelectItem>
                  <SelectItem value="practice">Practice Set</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="count">Number of Questions/Items</Label>
              <Input
                id="count"
                type="number"
                min={1}
                max={100}
                value={form.count}
                onChange={(e) => setForm((f) => ({ ...f, count: Number(e.target.value) }))}
              />
            </div>
            <div className="grid gap-1.5">
              <Label>Difficulty</Label>
              <Select value={form.difficulty} onValueChange={(v) => setForm((f) => ({ ...f, difficulty: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="topics">Topics (comma-separated)</Label>
              <Textarea
                id="topics"
                rows={4}
                placeholder="Algebra, Probability"
                value={form.topics}
                onChange={(e) => setForm((f) => ({ ...f, topics: e.target.value }))}
              />
              {weaknessTopics?.length ? (
                <Button variant="secondary" size="sm" onClick={importWeaknesses}>
                  Import from Weaknesses
                </Button>
              ) : null}
            </div>
            {(form.type === "notes" || form.type === "flashcards") && (
              <div className="grid gap-1.5">
                <Label htmlFor="prompt">Personalization Prompt</Label>
                <Textarea
                  id="prompt"
                  rows={3}
                  placeholder="E.g., Focus on real-world automotive examples, keep explanations concise."
                  value={form.prompt}
                  onChange={(e) => setForm((f) => ({ ...f, prompt: e.target.value }))}
                />
              </div>
            )}
            <div className="flex gap-2">
              <Button onClick={generate} disabled={loading}>
                {loading ? "Generating..." : "Generate"}
              </Button>
              <Button variant="outline" onClick={() => setPreview(null)}>
                Reset
              </Button>
            </div>
            <div>
              <a className="text-sm underline text-(--color-primary)" href="/generate/history">
                View generated resources history
              </a>
            </div>
          </div>
          {/* Preview */}
          <div className="space-y-2">
            <div className="text-sm text-muted-foreground">Preview</div>
            <div ref={exportRef} className="rounded-md border p-3 h-72 overflow-auto bg-card">
              {!preview ? (
                <div className="text-sm text-muted-foreground">Your generated resources will appear here.</div>
              ) : (
                <div>
                  <div className="font-medium">{preview.title}</div>
                  <ul className="list-disc pl-5 text-sm mt-2 space-y-1">
                    {preview.items.map((it, idx) => (
                      <li key={idx}>
                        {it.question ? <span className="font-medium">Q:</span> : null} {it.question || it.content}
                        {it.answer ? <div className="text-muted-foreground">Ans: {it.answer}</div> : null}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={exportPDF} disabled={!preview}>
                Export PDF
              </Button>
              <Button variant="outline" onClick={exportJSON} disabled={!preview}>
                Export JSON
              </Button>
              <Button variant="ghost" disabled={!preview}>
                Approve
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
