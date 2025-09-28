"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { motion } from "framer-motion"
import Link from "next/link"

export type CourseSummary = {
  id: string
  title: string
  students: number
  avgScore: number
  attendance: number
  updatedAt: string
}

export function CourseCard({ course }: { course: CourseSummary }) {
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
      <Link href={`/courses/${course.id}`}>
        <Card className="h-full hover:shadow-md transition-shadow border-l-4 border-(--color-primary)">
          <CardHeader className="space-y-1">
            <CardTitle className="text-pretty">{course.title}</CardTitle>
            <div className="text-xs text-muted-foreground">
              Last updated: {new Date(course.updatedAt).toLocaleDateString()}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2 text-sm">
              <Badge variant="secondary">{course.students} students</Badge>
              <Badge variant="outline">Avg {course.avgScore}%</Badge>
              <Badge variant="outline">Attendance {course.attendance}%</Badge>
            </div>
            <div>
              <div className="text-xs mb-1">Average Score</div>
              <Progress value={course.avgScore} />
            </div>
            <div>
              <div className="text-xs mb-1">Attendance</div>
              <Progress value={course.attendance} />
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  )
}
