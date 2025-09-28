"use client"

import type React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Menu, X } from "lucide-react"
import useSWR from "swr"
import { fetcher } from "@/lib/fetcher"

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/generate", label: "Generate Resources" },
  { href: "/journey", label: "Class Journey" },
  { href: "/settings", label: "Settings" },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const { data } = useSWR<{ courses: { id: string; title: string }[] }>("/api/courses", fetcher)

  return (
    <div className="min-h-dvh flex bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-(--color-sidebar)">
        <div className="px-4 py-4 border-b">
          <Link href="/" className="block">
            <div className="font-semibold tracking-tight text-balance">Tata STRIVE</div>
            <div className="text-sm text-muted-foreground">Intelligent Academic Support</div>
          </Link>
        </div>
        <nav className="flex-1 p-2">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "block rounded-md px-3 py-2 text-sm transition-colors",
                      item.meta?.nestedUnder ? "pl-6 text-muted-foreground" : "",
                      active
                        ? "bg-(--color-sidebar-accent) text-(--color-sidebar-accent-foreground)"
                        : "hover:bg-(--color-sidebar-accent)",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="mt-4">
            <div className="px-3 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Courses</div>
            <ul className="space-y-1">
              {(data?.courses ?? []).map((c) => {
                const href = `/courses/${c.id}`
                const active = pathname.startsWith(href)
                return (
                  <li key={c.id}>
                    <Link
                      href={href}
                      className={cn(
                        "block rounded-md px-3 py-2 text-sm transition-colors pl-6 text-muted-foreground",
                        active
                          ? "bg-(--color-sidebar-accent) text-(--color-sidebar-accent-foreground)"
                          : "hover:bg-(--color-sidebar-accent)",
                      )}
                    >
                      {c.title}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        </nav>
        <div className="px-4 py-3 border-t text-xs text-muted-foreground">© {new Date().getFullYear()} Tata STRIVE</div>
      </aside>

      {/* Mobile Topbar */}
      <div className="md:hidden fixed inset-x-0 top-0 z-50 border-b bg-background">
        <div className="flex items-center justify-between px-4 h-14">
          <Link href="/" className="font-semibold">
            Tata STRIVE
          </Link>
          <Button variant="ghost" size="icon" aria-label="Toggle Menu" onClick={() => setOpen((o) => !o)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t"
            >
              <ul className="p-2">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "block rounded-md px-3 py-2 text-sm",
                        pathname === item.href ? "bg-accent text-accent-foreground" : "hover:bg-accent",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="px-3 pb-1 text-[10px] uppercase tracking-wide text-muted-foreground">Courses</div>
              <ul className="p-2 pt-0">
                {(data?.courses ?? []).map((c) => {
                  const href = `/courses/${c.id}`
                  return (
                    <li key={c.id}>
                      <Link
                        href={href}
                        onClick={() => setOpen(false)}
                        className={cn("block rounded-md px-3 py-2 text-sm pl-6 hover:bg-accent")}
                      >
                        {c.title}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>

      {/* Content */}
      <div className="flex-1 md:ml-0">
        <div className="md:pl-0 pt-14 md:pt-0" />
        <main className="p-4 md:p-6">
          <div className="mx-auto w-full md:w-3/4 max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
