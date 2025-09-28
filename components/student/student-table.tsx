"use client"

import useSWR from "swr"
import { useMemo, useState } from "react"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { fetcher } from "@/lib/fetcher"
import { Button } from "@/components/ui/button"
import { ArrowUpDown } from "lucide-react"

type Student = {
  id: string
  name: string
  avgScore: number
  attendance: number
  selfLearningHrs: number
}

export function StudentTable({
  courseId,
  onSelect,
  limit,
  onShowMore,
}: {
  courseId: string
  onSelect: (studentId: string) => void
  limit?: number
  onShowMore?: () => void
}) {
  const { data, isLoading } = useSWR<{ students: Student[] }>(`/api/courses/${courseId}/students`, fetcher)
  const [query, setQuery] = useState("")
  const [sortKey, setSortKey] = useState<keyof Student>("name")
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc")

  const filtered = useMemo(() => {
    const list = data?.students ?? []
    const q = query.toLowerCase()
    const out = list.filter((s) => s.name.toLowerCase().includes(q))
    out.sort((a, b) => {
      const va = a[sortKey]
      const vb = b[sortKey]
      if (typeof va === "string" && typeof vb === "string") {
        return sortDir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va)
      }
      return sortDir === "asc" ? (va as number) - (vb as number) : (vb as number) - (va as number)
    })
    return out
  }, [data, query, sortKey, sortDir])

  const shown = useMemo(() => {
    const list = filtered
    return typeof limit === "number" ? list.slice(0, limit) : list
  }, [filtered, limit])

  const toggleSort = (key: keyof Student) => {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    else {
      setSortKey(key)
      setSortDir("asc")
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Input
          placeholder="Search students..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-xs"
          aria-label="Search students"
        />
      </div>
      <div className="rounded-lg border shadow-sm">
        <Table>
          <TableHeader className="bg-accent/40">
            <TableRow>
              <TableHead>
                <Button variant="ghost" size="sm" onClick={() => toggleSort("name")}>
                  Name <ArrowUpDown className="ml-1 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="text-right">
                <Button variant="ghost" size="sm" onClick={() => toggleSort("avgScore")}>
                  Avg Score <ArrowUpDown className="ml-1 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="text-right">
                <Button variant="ghost" size="sm" onClick={() => toggleSort("attendance")}>
                  Attendance <ArrowUpDown className="ml-1 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="text-right">
                <Button variant="ghost" size="sm" onClick={() => toggleSort("selfLearningHrs")}>
                  Self-Learning Hrs <ArrowUpDown className="ml-1 h-4 w-4" />
                </Button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={4}>Loading...</TableCell>
              </TableRow>
            )}
            {shown.map((s) => (
              <TableRow
                key={s.id}
                className="cursor-pointer hover:bg-accent/50 odd:bg-muted/30"
                onClick={() => onSelect(s.id)}
              >
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell className="text-right">
                  <span className="inline-block rounded-full px-2 py-0.5 text-xs bg-muted text-foreground/80">
                    {s.avgScore}%
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <span className="inline-block rounded-full px-2 py-0.5 text-xs bg-muted text-foreground/80">
                    {s.attendance}%
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <span className="inline-block rounded-full px-2 py-0.5 text-xs bg-muted text-foreground/80">
                    {s.selfLearningHrs}h
                  </span>
                </TableCell>
              </TableRow>
            ))}
            {!isLoading && shown.length === 0 && (
              <TableRow>
                <TableCell colSpan={4}>No students found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {typeof limit === "number" && filtered.length > limit && (
        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={onShowMore} aria-label="Show more students">
            Show more
          </Button>
        </div>
      )}
    </div>
  )
}
