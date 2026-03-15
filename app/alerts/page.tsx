"use client"

import { useState } from "react"
import { SidebarNav } from "@/components/sidebar-nav"
import { TopNav } from "@/components/top-nav"
import { AlertsTable } from "@/components/alerts-table"
import { AlertsFilters } from "@/components/alerts-filters"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle, Filter } from "lucide-react"

export default function AlertsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [severityFilter, setSeverityFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({})

  // Create a custom AlertsFilters component that passes state up to this parent
  const CustomAlertsFilters = () => {
    return (
      <AlertsFilters 
        searchTerm={searchTerm}
        severityFilter={severityFilter}
        typeFilter={typeFilter}
        statusFilter={statusFilter}
        dateRange={dateRange}
        onSearchChange={setSearchTerm}
        onSeverityChange={setSeverityFilter}
        onTypeChange={setTypeFilter}
        onStatusChange={setStatusFilter}
        onDateRangeChange={setDateRange}
      />
    )
  }

  return (
    <div className="flex h-screen bg-background">
      <SidebarNav />

      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNav />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
                  <AlertTriangle className="h-8 w-8 text-destructive" />
                  Active Alerts
                </h1>
                <p className="text-muted-foreground">
                  Monitor and manage tourist safety alerts with filtering and actions
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-2 h-2 bg-destructive rounded-full animate-pulse"></div>
                23 active alerts
              </div>
            </div>

            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Filters & Search
                </CardTitle>
                <CardDescription>
                  Filter alerts by severity, type, status, and search by tourist ID or location
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AlertsFilters 
                  searchTerm={searchTerm}
                  severityFilter={severityFilter}
                  typeFilter={typeFilter}
                  statusFilter={statusFilter}
                  dateRange={dateRange}
                  onSearchChange={setSearchTerm}
                  onSeverityChange={setSeverityFilter}
                  onTypeChange={setTypeFilter}
                  onStatusChange={setStatusFilter}
                  onDateRangeChange={setDateRange}
                />
              </CardContent>
            </Card>

            {/* Alerts Table */}
            <Card>
              <CardHeader>
                <CardTitle>Alert Management</CardTitle>
                <CardDescription>
                  Click on any alert to view details or use action buttons to manage alerts
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AlertsTable 
                  searchTerm={searchTerm}
                  severityFilter={severityFilter}
                  typeFilter={typeFilter}
                  statusFilter={statusFilter}
                  dateRange={dateRange}
                />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
