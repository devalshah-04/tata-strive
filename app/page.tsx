'use client';

import { SWRConfig } from 'swr'
import useSWR from 'swr'
import { fetcher } from "@/lib/fetcher"
import { CourseCard, type CourseSummary } from "@/components/course-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function Page() {
  const { data, error } = useSWR<{ courses: CourseSummary[] }>("/api/courses", fetcher)

  if (error) {
    return (
      <div className="p-4">
        <p className="text-red-500">Failed to load courses</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="p-4">
        <p>Loading courses...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-balance">Facilitator Dashboard</h1>
          <p className="text-sm text-muted-foreground">Welcome back. Here are your courses.</p>
        </div>
      </header>

      <section id="courses" aria-label="Courses">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-2 gap-6">
          {data?.courses?.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </div>
        {!data?.courses?.length && (
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>No Courses</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Courses assigned to you will appear here.
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  )
}
