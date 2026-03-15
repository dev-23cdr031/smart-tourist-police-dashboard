"use client"

import { useState } from "react"
import { Search, X, Calendar } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { format } from "date-fns"

export interface AlertsFiltersProps {
  searchTerm?: string;
  severityFilter?: string;
  typeFilter?: string;
  statusFilter?: string;
  dateRange?: { from?: Date; to?: Date };
  onSearchChange?: (value: string) => void;
  onSeverityChange?: (value: string) => void;
  onTypeChange?: (value: string) => void;
  onStatusChange?: (value: string) => void;
  onDateRangeChange?: (value: { from?: Date; to?: Date }) => void;
}

export function AlertsFilters({
  searchTerm = "",
  severityFilter = "all",
  typeFilter = "all",
  statusFilter = "all",
  dateRange = {},
  onSearchChange,
  onSeverityChange,
  onTypeChange,
  onStatusChange,
  onDateRangeChange
}: AlertsFiltersProps = {}) {
  // Use local state if no external handlers are provided
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm)
  const [localSeverityFilter, setLocalSeverityFilter] = useState(severityFilter)
  const [localTypeFilter, setLocalTypeFilter] = useState(typeFilter)
  const [localStatusFilter, setLocalStatusFilter] = useState(statusFilter)
  const [localDateRange, setLocalDateRange] = useState<{ from?: Date; to?: Date }>(dateRange)
  
  // Use either the prop values or local state values
  const currentSearchTerm = onSearchChange ? searchTerm : localSearchTerm
  const currentSeverityFilter = onSeverityChange ? severityFilter : localSeverityFilter
  const currentTypeFilter = onTypeChange ? typeFilter : localTypeFilter
  const currentStatusFilter = onStatusChange ? statusFilter : localStatusFilter
  const currentDateRange = onDateRangeChange ? dateRange : localDateRange
  
  // Handle changes with callbacks or local state
  const handleSearchChange = (value: string) => {
    if (onSearchChange) {
      onSearchChange(value)
    } else {
      setLocalSearchTerm(value)
    }
  }
  
  const handleSeverityChange = (value: string) => {
    if (onSeverityChange) {
      onSeverityChange(value)
    } else {
      setLocalSeverityFilter(value)
    }
  }
  
  const handleTypeChange = (value: string) => {
    if (onTypeChange) {
      onTypeChange(value)
    } else {
      setLocalTypeFilter(value)
    }
  }
  
  const handleStatusChange = (value: string) => {
    if (onStatusChange) {
      onStatusChange(value)
    } else {
      setLocalStatusFilter(value)
    }
  }
  
  const handleDateRangeChange = (value: { from?: Date; to?: Date } | undefined) => {
    const dateRange = value || {}
    if (onDateRangeChange) {
      onDateRangeChange(dateRange)
    } else {
      setLocalDateRange(dateRange)
    }
  }

  const activeFilters = [
    currentSeverityFilter !== "all" && { key: "severity", value: currentSeverityFilter, label: `Severity: ${currentSeverityFilter}` },
    currentTypeFilter !== "all" && { key: "type", value: currentTypeFilter, label: `Type: ${currentTypeFilter}` },
    currentStatusFilter !== "all" && { key: "status", value: currentStatusFilter, label: `Status: ${currentStatusFilter}` },
    currentSearchTerm && { key: "search", value: currentSearchTerm, label: `Search: ${currentSearchTerm}` },
  ].filter((filter): filter is { key: string; value: string; label: string } => Boolean(filter))

  const clearFilter = (filterKey: string) => {
    switch (filterKey) {
      case "severity":
        handleSeverityChange("all")
        break
      case "type":
        handleTypeChange("all")
        break
      case "status":
        handleStatusChange("all")
        break
      case "search":
        handleSearchChange("")
        break
    }
  }

  const clearAllFilters = () => {
    handleSearchChange("")
    handleSeverityChange("all")
    handleTypeChange("all")
    handleStatusChange("all")
    handleDateRangeChange({})
  }

  return (
    <div className="space-y-4">
      {/* Search and Primary Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Search */}
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by Tourist ID, location..."
            value={currentSearchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Severity Filter */}
        <Select value={currentSeverityFilter} onValueChange={handleSeverityChange}>
          <SelectTrigger>
            <SelectValue placeholder="All Severities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severities</SelectItem>
            <SelectItem value="high">High Priority</SelectItem>
            <SelectItem value="medium">Medium Priority</SelectItem>
            <SelectItem value="low">Low Priority</SelectItem>
          </SelectContent>
        </Select>

        {/* Type Filter */}
        <Select value={currentTypeFilter} onValueChange={handleTypeChange}>
          <SelectTrigger>
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="panic">Panic Button</SelectItem>
            <SelectItem value="geofence">Geo-fence Breach</SelectItem>
            <SelectItem value="anomaly">Movement Anomaly</SelectItem>
            <SelectItem value="gathering">Unusual Gathering</SelectItem>
          </SelectContent>
        </Select>

        {/* Status Filter */}
        <Select value={currentStatusFilter} onValueChange={handleStatusChange}>
          <SelectTrigger>
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="investigating">Investigating</SelectItem>
            <SelectItem value="monitoring">Monitoring</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Date Range and Advanced Filters */}
      <div className="flex items-center gap-4">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="justify-start text-left font-normal bg-transparent">
              <Calendar className="mr-2 h-4 w-4" />
              {currentDateRange.from ? (
                currentDateRange.to ? (
                  <>
                    {format(currentDateRange.from, "LLL dd, y")} - {format(currentDateRange.to, "LLL dd, y")}
                  </>
                ) : (
                  format(currentDateRange.from, "LLL dd, y")
                )
              ) : (
                "Pick a date range"
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <CalendarComponent
              initialFocus
              mode="range"
              defaultMonth={currentDateRange.from}
              selected={currentDateRange.from && currentDateRange.to ? { from: currentDateRange.from, to: currentDateRange.to } : undefined}
              onSelect={handleDateRangeChange}
              numberOfMonths={2}
            />
          </PopoverContent>
        </Popover>

        {activeFilters.length > 0 && (
          <Button variant="ghost" onClick={clearAllFilters} className="text-muted-foreground">
            Clear all filters
          </Button>
        )}
      </div>

      {/* Active Filters */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="text-sm text-foreground">Active filters:</span>
          {activeFilters.map((filter) => (
            <Badge key={filter.key} variant="secondary" className="gap-1">
              {filter.label}
              <Button
                variant="ghost"
                size="sm"
                className="h-auto p-0 text-muted-foreground hover:text-foreground"
                onClick={() => clearFilter(filter.key)}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
