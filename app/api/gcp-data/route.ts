import { NextResponse } from "next/server"
import { exec } from "child_process"
import path from "path"

export async function GET() {
  // Run your Python script and capture output
  return new Promise((resolve) => {
    exec(
      `python backend/run_demo.py`,
      { cwd: process.cwd() },
      (error, stdout, stderr) => {
        if (error) {
          resolve(NextResponse.json({ error: stderr || error.message }, { status: 500 }))
        } else {
          // Parse stdout if your script prints JSON
          try {
            const data = JSON.parse(stdout)
            resolve(NextResponse.json(data))
          } catch {
            resolve(NextResponse.json({ output: stdout }))
          }
        }
      }
    )
  })
}