"use client"

import { CardContent } from "@/components/ui/card"

import { CardTitle } from "@/components/ui/card"

import { CardHeader } from "@/components/ui/card"

import { Card } from "@/components/ui/card"

import { useParams } from "next/navigation"
import useSWR from "swr"
import { fetcher } from "@/lib/fetcher"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { WeaknessesBar } from "@/components/charts/weaknesses-bar"
import { PassRate } from "@/components/charts/pass-rate"
import { StudentTable } from "@/components/student/student-table"
import { StudentDrawer } from "@/components/student/student-drawer"
import { ResourceModal } from "@/components/ai/resource-modal"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"


type CourseDetails = {
  id: string
  title: string
  weaknesses: { topic: string; weakness: number }[]
  passRates: { label: string; rate: number }[]
  recentTests: { id: string; name: string; date: string }[]
  weaknessTopics: string[]
  feedback?: string
  recommendations?: string[]
}

type TopicDetails = {
  topic: string
  totalStudents: number
  subtopics: { name: string; count: number }[]
  students: { id: string; name: string }[]
}

export default function CourseDashboardPage() {
  const params = useParams()
  const courseId = String(params.courseId)
  const { data } = useSWR<CourseDetails>(`/api/courses/${courseId}`, fetcher)
  const { data: gcpData, error: gcpError } = useSWR(`/api/courses/${courseId}/gcp`, fetcher)
  const [studentId, setStudentId] = useState<string | undefined>(undefined)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null)
  const [showAllStudents, setShowAllStudents] = useState(false)
  const { data: topicDetails } = useSWR<TopicDetails>(
    selectedTopic ? `/api/courses/${courseId}/weakness/${encodeURIComponent(selectedTopic)}` : null,
    fetcher,
  )

  const openStudent = (id: string) => {
    setStudentId(id)
    setDrawerOpen(true)
  }

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-balance">{data?.title ?? "Course"}</h1>
          <p className="text-sm text-muted-foreground">Course Dashboard</p>
        </div>
        <div className="flex gap-2">
          <ResourceModal courseId={courseId} weaknessTopics={data?.weaknessTopics} />
          {/* <Button variant="outline">Upload Materials</Button> */}
        </div>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>GCP Data</CardTitle>
        </CardHeader>
        <CardContent>
          {gcpError && <div className="text-red-500">Error loading GCP data</div>}
          {!gcpData && <div>Loading GCP data...</div>}
          {gcpData && (
            <pre className="text-xs bg-muted p-2 rounded">{JSON.stringify(gcpData, null, 2)}</pre>
          )}
        </CardContent>
      </Card>
      <Tabs defaultValue="overview">
        <TabsList className="mb-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="journey">Performance Journey</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-3">
          <Card>
            <CardHeader>
              <CardTitle>Student List</CardTitle>
            </CardHeader>
            <CardContent>
              <StudentTable
                courseId={courseId}
                onSelect={openStudent}
                limit={10}
                onShowMore={() => setShowAllStudents(true)}
              />
            </CardContent>
          </Card>

          <WeaknessesBar data={data?.weaknesses ?? []} onSelectTopic={(t) => setSelectedTopic(t)} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <PassRate data={data?.passRates ?? []} />
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Recent Tests</CardTitle>
              </CardHeader>
              <CardContent className="text-sm">
                <ul className="list-disc pl-5 space-y-1">
                  {data?.recentTests?.map((t) => (
                    <li key={t.id}>
                      {t.name} — {new Date(t.date).toLocaleDateString()}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Separator className="my-2" />
          <StudentDrawer studentId={studentId} open={drawerOpen} onOpenChange={setDrawerOpen} />
        </TabsContent>

        <TabsContent value="journey" className="space-y-3">
          <Card>
            <CardHeader>
              <CardTitle>Class Performance Over Time</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Coming soon: detailed timeline combining assessments, attendance and interventions.
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={showAllStudents} onOpenChange={setShowAllStudents}>
        <DialogContent className="w-[98vw] max-w-[98vw] h-[90vh]">
          <DialogHeader>
            <DialogTitle>All Students</DialogTitle>
          </DialogHeader>
          <div className="h-[80vh] overflow-auto">
            <StudentTable
              courseId={courseId}
              onSelect={(id) => {
                setShowAllStudents(false)
                openStudent(id)
              }}
            />
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedTopic} onOpenChange={(o) => !o && setSelectedTopic(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{topicDetails?.topic ?? selectedTopic ?? "Topic"} — Details</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-sm">
              Total students with weakness: <span className="font-medium">{topicDetails?.totalStudents ?? "-"}</span>
            </div>

            <div>
              <h4 className="text-sm font-semibold mb-2">Critical Subtopics</h4>
              <ul className="list-disc pl-5 text-sm space-y-1">
                {topicDetails?.subtopics?.map((s) => (
                  <li key={s.name}>
                    {s.name} — {s.count} students
                  </li>
                )) || null}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold mb-2">Students</h4>
              <ul className="text-sm divide-y">
                {topicDetails?.students?.map((stu) => (
                  <li key={stu.id} className="py-2 flex items-center justify-between">
                    <span>{stu.name}</span>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setSelectedTopic(null)
                        openStudent(stu.id)
                      }}
                    >
                      View Student
                    </Button>
                  </li>
                )) || null}
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
