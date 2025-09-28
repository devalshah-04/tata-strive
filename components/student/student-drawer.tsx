"use client"

import { useEffect, useState } from "react"
import useSWR from "swr"
import { fetcher, postJson } from "@/lib/fetcher"
import jsPDF from "jspdf"
import html2canvas from "html2canvas"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { motion } from "framer-motion"

type JourneyEvent = { date: string; title: string; description: string }
type TestItem = { id: string; name: string; score: number; durationMin: number }
type StudentDetail = {
  id: string
  name: string
  avgScore: number
  attendance: number
  strengths: string[]
  weaknesses: string[]
  selfLearningHrs: number
  tests: TestItem[]
  journey: JourneyEvent[]
}

export function StudentDrawer({
  studentId,
  open,
  onOpenChange,
}: {
  studentId?: string
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const { data } = useSWR<StudentDetail>(studentId ? `/api/students/${studentId}` : null, fetcher)
  const [selectedTest, setSelectedTest] = useState<TestItem | null>(null)
  const [practiceLoading, setPracticeLoading] = useState(false)
  const [practicePreview, setPracticePreview] = useState<null | { title: string; items: any[] }>(null)
  const exportRef = null // placeholder to satisfy TS (using inline export below)

  const handleGeneratePractice = async (topicsHint?: string) => {
    setPracticeLoading(true)
    try {
      const topics = topicsHint || (data?.weaknesses?.length ? data.weaknesses.join(", ") : "Targeted Practice")
      const result = await postJson("/api/ai/generate", {
        type: "practice",
        count: 8,
        difficulty: "medium",
        topics,
      })
      setPracticePreview(result as any)
    } finally {
      setPracticeLoading(false)
    }
  }

  const exportPracticeJSON = () => {
    if (!practicePreview) return
    const blob = new Blob([JSON.stringify(practicePreview, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `practice-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportPracticePDF = async () => {
    if (!practicePreview) return
    // capture the details card area by ID
    const node = document.getElementById("student-practice-preview")
    if (!node) return
    const canvas = await html2canvas(node, { scale: 2 })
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
    pdf.save(`practice-${Date.now()}.pdf`)
  }

  useEffect(() => {
    if (!open) setSelectedTest(null)
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-[95vw]">
        <DialogHeader>
          <DialogTitle>Student Dashboard {data ? `— ${data.name}` : ""}</DialogTitle>
        </DialogHeader>
        <Tabs defaultValue="summary">
          <TabsList className="mb-2">
            <TabsTrigger value="summary">Overview</TabsTrigger>
            <TabsTrigger value="tests">Tests</TabsTrigger>
            <TabsTrigger value="journey">Performance Journey</TabsTrigger>
          </TabsList>

          <TabsContent value="summary" className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle>Overall</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground">Avg Score</div>
                  <div className="text-2xl font-semibold">{data?.avgScore ?? "--"}%</div>
                  <div className="text-sm text-muted-foreground">Attendance</div>
                  <div className="text-2xl font-semibold">{data?.attendance ?? "--"}%</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle>Learning</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground">Self-Learning</div>
                  <div className="text-2xl font-semibold">{data?.selfLearningHrs ?? "--"}h</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle>Strengths & Weaknesses</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-sm">Strengths</div>
                  <div className="flex flex-wrap gap-1">
                    {data?.strengths?.map((t) => (
                      <Badge key={t}>{t}</Badge>
                    ))}
                  </div>
                  <div className="text-sm mt-2">Weaknesses</div>
                  <div className="flex flex-wrap gap-1">
                    {data?.weaknesses?.map((t) => (
                      <Badge variant="destructive" key={t}>
                        {t}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
            <Card id="student-practice-preview">
              <CardHeader className="pb-2">
                <CardTitle>Targeted Practice</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm text-muted-foreground">
                  Generate practice based on weaknesses or recent performance.
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" onClick={() => handleGeneratePractice()}>
                    {practiceLoading ? "Generating..." : "Generate Targeted Practice"}
                  </Button>
                  {practicePreview && (
                    <>
                      <Button variant="outline" onClick={exportPracticePDF}>
                        Export PDF
                      </Button>
                      <Button variant="outline" onClick={exportPracticeJSON}>
                        Export JSON
                      </Button>
                    </>
                  )}
                </div>
                {practicePreview && (
                  <div className="mt-3 border rounded-md p-2 max-h-48 overflow-auto">
                    <div className="font-medium">{practicePreview.title}</div>
                    <ul className="list-disc pl-5 text-sm space-y-1">
                      {practicePreview.items.map((it: any, idx: number) => (
                        <li key={idx}>{it.question || it.content}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tests" className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <Card className="md:col-span-1">
                <CardHeader className="pb-2">
                  <CardTitle>Recent Tests</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {data?.tests?.map((t) => (
                    <motion.button
                      key={t.id}
                      onClick={() => {
                        setSelectedTest(t)
                        handleGeneratePractice(`${t.name} weak areas`)
                      }}
                      className="w-full text-left rounded-md p-2 border hover:bg-accent"
                      whileHover={{ scale: 1.01 }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-medium">{t.name}</div>
                        <div className="text-sm">
                          {t.score}% • {t.durationMin}m
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </CardContent>
              </Card>

              <Card className="md:col-span-3" id="student-practice-preview">
                <CardHeader>
                  <CardTitle>Test Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {selectedTest ? (
                    <>
                      <div className="text-sm text-muted-foreground">Selected Test</div>
                      <div className="text-xl font-semibold">{selectedTest.name}</div>
                      <div>Score: {selectedTest.score}%</div>
                      <div>Duration: {selectedTest.durationMin} minutes</div>
                      <div className="text-sm text-muted-foreground">Breakdown (mock)</div>
                      <ul className="list-disc pl-6 text-sm">
                        <li>Time per MCQ: 42s</li>
                        <li>Time per Numeric: 58s</li>
                        <li>Weak Topics: Probability, Algebra</li>
                        <li>Strong Topics: Geometry</li>
                      </ul>
                      <div className="pt-2 flex items-center gap-2">
                        <Button variant="secondary" onClick={() => handleGeneratePractice()}>
                          {practiceLoading ? "Generating..." : "Generate Targeted Practice"}
                        </Button>
                        {practicePreview && (
                          <>
                            <Button variant="outline" onClick={exportPracticePDF}>
                              Export PDF
                            </Button>
                            <Button variant="outline" onClick={exportPracticeJSON}>
                              Export JSON
                            </Button>
                          </>
                        )}
                      </div>
                      {practicePreview && (
                        <div className="mt-3 border rounded-md p-2 max-h-48 overflow-auto">
                          <div className="font-medium">{practicePreview.title}</div>
                          <ul className="list-disc pl-5 text-sm space-y-1">
                            {practicePreview.items.map((it: any, idx: number) => (
                              <li key={idx}>{it.question || it.content}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-sm text-muted-foreground">Select a test to view details.</div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="journey" className="space-y-3">
            <Card>
              <CardHeader>
                <CardTitle>Learning Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="relative border-s pl-6">
                  {data?.journey?.map((ev) => (
                    <li key={ev.date} className="mb-6">
                      <span className="absolute -start-1.5 mt-1 h-3 w-3 rounded-full bg-primary" aria-hidden="true" />
                      <div className="text-sm text-muted-foreground">{new Date(ev.date).toLocaleDateString()}</div>
                      <div className="font-medium">{ev.title}</div>
                      <div className="text-sm">{ev.description}</div>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
