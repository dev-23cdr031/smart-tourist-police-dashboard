"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Users, AlertTriangle, CheckCircle, TrendingUp, TrendingDown, Activity } from "lucide-react"

const stats = [
  {
    title: "Total Tourists Monitored",
    value: "2,847",
    change: "+12%",
    trend: "up",
    icon: Users,
    description: "Active tracking devices",
    details: "1,234 in high-risk zones",
  },
  {
    title: "Active Alerts",
    value: "23",
    change: "-8%",
    trend: "down",
    icon: AlertTriangle,
    description: "Requiring attention",
    details: "8 high, 10 medium, 5 low priority",
    color: "destructive",
  },
  {
    title: "Resolved Alerts",
    value: "156",
    change: "+24%",
    trend: "up",
    icon: CheckCircle,
    description: "Today: 12 resolved",
    details: "Avg resolution time: 8.5 min",
    color: "primary",
  },
  {
    title: "Average Safety Score",
    value: "8.2/10",
    change: "+0.3",
    trend: "up",
    icon: Activity,
    description: "Across all monitored areas",
    details: "Beach: 9.1, Old Town: 7.8, Market: 7.9",
    color: "primary",
  },
]

export function StatsOverview() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <Card key={index} className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon
              className={`h-4 w-4 ${
                stat.color === "destructive"
                  ? "text-destructive"
                  : stat.color === "primary"
                    ? "text-primary"
                    : "text-muted-foreground"
              }`}
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold mb-1">{stat.value}</div>
            <div className="flex items-center gap-2 mb-2">
              <div className={`flex items-center text-xs ${stat.trend === "up" ? "text-primary" : "text-destructive"}`}>
                {stat.trend === "up" ? (
                  <TrendingUp className="h-3 w-3 mr-1" />
                ) : (
                  <TrendingDown className="h-3 w-3 mr-1" />
                )}
                {stat.change}
              </div>
              <span className="text-xs text-muted-foreground">from last week</span>
            </div>
            <p className="text-xs text-muted-foreground mb-2">{stat.description}</p>
            {stat.details && <p className="text-xs text-muted-foreground/80">{stat.details}</p>}

            {/* Progress bar for safety score */}
            {stat.title.includes("Safety Score") && (
              <div className="mt-3">
                <Progress value={82} className="h-2" />
              </div>
            )}

            {/* Alert severity breakdown */}
            {stat.title.includes("Active Alerts") && (
              <div className="flex gap-1 mt-3">
                <Badge variant="destructive" className="text-xs px-1 py-0">
                  8
                </Badge>
                <Badge variant="secondary" className="text-xs px-1 py-0">
                  10
                </Badge>
                <Badge variant="outline" className="text-xs px-1 py-0">
                  5
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
