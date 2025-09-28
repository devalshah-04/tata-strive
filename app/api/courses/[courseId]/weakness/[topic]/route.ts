import { NextResponse } from "next/server"

export async function GET(_req: Request, { params }: { params: { courseId: string; topic: string } }) {
  const { courseId, topic } = params

  // Mock data for preview. Integrate with your backend DB later.
  const subtopics = [
    { name: "Conceptual Basics", count: 7 },
    { name: "Applied Problems", count: 5 },
    { name: "Edge Cases", count: 3 },
  ]
  const students = Array.from({ length: 10 }).map((_, i) => ({
    id: `${courseId}-${topic}-${i + 1}`,
    name: `Student ${i + 1}`,
  }))

  return NextResponse.json({
    topic: decodeURIComponent(topic),
    totalStudents: students.length,
    subtopics,
    students,
  })
}
