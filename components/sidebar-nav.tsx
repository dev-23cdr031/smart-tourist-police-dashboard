"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, AlertTriangle, Users, FileText, Shield } from "lucide-react"

const navigation = [
  {
    name: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Active Alerts",
    href: "/alerts",
    icon: AlertTriangle,
  },
  {
    name: "Tourist Info",
    href: "/tourists",
    icon: Users,
  },
  {
    name: "Reports",
    href: "/reports",
    icon: FileText,
  },
]

export function SidebarNav() {
  const pathname = usePathname()

  return (
    <div className="flex h-full w-64 flex-col bg-sidebar border-r border-sidebar-border">
      {/* Logo/Header */}
      <div className="flex h-16 items-center gap-2 px-6 border-b border-sidebar-border">
        <Shield className="h-8 w-8 text-sidebar-primary" />
        <div className="flex flex-col">
          <h1 className="text-lg font-bold text-sidebar-foreground">SafeTour</h1>
          <p className="text-xs text-sidebar-foreground/70">Monitoring Dashboard</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-sidebar-primary flex items-center justify-center">
            <span className="text-xs font-medium text-sidebar-primary-foreground">AD</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground">Admin User</p>
            <p className="text-xs text-sidebar-foreground/70 truncate">Tourism Dept.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
