import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({
    courses: [
      {
        id: "math101",
        title: "Mathematics 101",
        students: 42,
        avgScore: 76,
        attendance: 88,
        updatedAt: new Date().toISOString(),
      },
      {
        id: "sci201",
        title: "Science 201",
        students: 38,
        avgScore: 81,
        attendance: 91,
        updatedAt: new Date().toISOString(),
      },
      {
        id: "eng110",
        title: "English 110",
        students: 50,
        avgScore: 73,
        attendance: 86,
        updatedAt: new Date().toISOString(),
      },
    ],
  })
}
