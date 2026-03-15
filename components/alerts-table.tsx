"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Eye,
  CheckCircle,
  FileText,
  MoreHorizontal,
  MapPin,
  Clock,
  User,
  AlertTriangle,
  ArrowUpDown,
} from "lucide-react"

// Mock alerts data
const alertsData = [
  {
    id: "ALT-001",
    touristId: "T001",
    touristName: "John Smith",
    type: "panic",
    severity: "high",
    location: "Beach Resort Area",
    coordinates: "25.2048° N, 55.2708° E",
    timestamp: "2024-01-15 14:23:45",
    status: "active",
    description: "Panic button activated by tourist",
    responseTime: "2 min",
    assignedOfficer:"Officer Martinez",
  },
  {
    id: "ALT-002",
    touristId: "T045",
    touristName: "Sarah Johnson",
    type: "geofence",
    severity: "medium",
    location: "Old Town District",
    coordinates: "25.2084° N, 55.2719° E",
    timestamp: "2024-01-15 14:08:12",
    status: "investigating",
    description: "Tourist left designated safe zone",
    responseTime: "15 min",
    assignedOfficer: "Officer Chen",
  },
  {
    id: "ALT-003",
    touristId: "T023",
    touristName: "Mike Wilson",
    type: "anomaly",
    severity: "low",
    location: "Market Street",
    coordinates: "25.2065° N, 55.2731° E",
    timestamp: "2024-01-15 13:51:33",
    status: "monitoring",
    description: "Unusual movement pattern detected",
    responseTime: "32 min",
    assignedOfficer: "Officer Davis",
  },
  {
    id: "ALT-004",
    touristId: "T067",
    touristName: "Emma Brown",
    type: "panic",
    severity: "high",
    location: "Hotel District",
    coordinates: "25.2091° N, 55.2742° E",
    timestamp: "2024-01-15 13:15:22",
    status: "resolved",
    description: "False alarm - accidental activation",
    responseTime: "1 hr",
    assignedOfficer: "Officer Rodriguez",
  },
  {
    id: "ALT-005",
    touristId: "T089",
    touristName: "David Lee",
    type: "gathering",
    severity: "medium",
    location: "Port Area",
    coordinates: "25.2012° N, 55.2695° E",
    timestamp: "2024-01-15 12:45:18",
    status: "resolved",
    description: "Large crowd formation detected",
    responseTime: "1.5 hr",
    assignedOfficer: "Officer Thompson",
  },
]

export interface AlertsTableProps {
  searchTerm?: string;
  severityFilter?: string;
  typeFilter?: string;
  statusFilter?: string;
  dateRange?: { from?: Date; to?: Date };
}

export function AlertsTable({
  searchTerm = "",
  severityFilter = "all",
  typeFilter = "all",
  statusFilter = "all",
  dateRange = {}
}: AlertsTableProps = {}) {
  const [selectedAlerts, setSelectedAlerts] = useState<string[]>([])
  const [sortField, setSortField] = useState<string>("timestamp")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc")
  const [selectedAlert, setSelectedAlert] = useState<(typeof alertsData)[0] | null>(null)
  const [showDetails, setShowDetails] = useState(false)

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedAlerts(filteredAlerts.map((alert) => alert.id))
    } else {
      setSelectedAlerts([])
    }
  }

  const handleSelectAlert = (alertId: string, checked: boolean) => {
    if (checked) {
      setSelectedAlerts([...selectedAlerts, alertId])
    } else {
      setSelectedAlerts(selectedAlerts.filter((id) => id !== alertId))
    }
  }

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }
  
  // Filter alerts based on provided filters
  const filteredAlerts = alertsData.filter(alert => {
    // Apply search filter
    if (searchTerm && !alert.touristId.toLowerCase().includes(searchTerm.toLowerCase()) && 
        !alert.touristName.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !alert.location.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    
    // Apply severity filter
    if (severityFilter !== "all" && alert.severity !== severityFilter) {
      return false;
    }
    
    // Apply type filter
    if (typeFilter !== "all" && alert.type !== typeFilter) {
      return false;
    }
    
    // Apply status filter
    if (statusFilter !== "all" && alert.status !== statusFilter) {
      return false;
    }
    
    // Apply date range filter
    if (dateRange.from) {
      const alertDate = new Date(alert.timestamp);
      if (alertDate < dateRange.from) {
        return false;
      }
      
      if (dateRange.to && alertDate > dateRange.to) {
        return false;
      }
    }
    
    return true;
  });

  // Sort the filtered alerts based on current sort field and direction
  const sortedAlerts = [...filteredAlerts].sort((a, b) => {
    if (sortField === "timestamp") {
      const dateA = new Date(a.timestamp).getTime();
      const dateB = new Date(b.timestamp).getTime();
      return sortDirection === "asc" ? dateA - dateB : dateB - dateA;
    } else if (sortField === "severity") {
      const severityOrder = { high: 3, medium: 2, low: 1 };
      const valueA = severityOrder[a.severity as keyof typeof severityOrder] || 0;
      const valueB = severityOrder[b.severity as keyof typeof severityOrder] || 0;
      return sortDirection === "asc" ? valueA - valueB : valueB - valueA;
    } else if (sortField === "touristId") {
      return sortDirection === "asc" 
        ? a.touristId.localeCompare(b.touristId) 
        : b.touristId.localeCompare(a.touristId);
    }
    return 0;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "destructive"
      case "medium":
        return "secondary"
      case "low":
        return "outline"
      default:
        return "outline"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "destructive"
      case "investigating":
        return "secondary"
      case "monitoring":
        return "outline"
      case "resolved":
        return "outline"
      default:
        return "outline"
    }
  }

  const handleAction = (action: string, alertId: string) => {
    console.log(`${action} action for alert ${alertId}`)
    // Here you would implement the actual action logic
  }

  return (
    <>
      <div className="space-y-4">
        {/* Bulk Actions */}
        {selectedAlerts.length > 0 && (
          <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
            <span className="text-sm font-medium">{selectedAlerts.length} alert(s) selected</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline">
                <CheckCircle className="h-4 w-4 mr-2" />
                Acknowledge All
              </Button>
              <Button size="sm" variant="outline">
                <FileText className="h-4 w-4 mr-2" />
                Generate Reports
              </Button>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox 
                    checked={filteredAlerts.length > 0 && selectedAlerts.length === filteredAlerts.length} 
                    onCheckedChange={handleSelectAll} 
                  />
                </TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => handleSort("touristId")} className="h-auto p-0 font-medium">
                    Tourist ID
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>Alert Type</TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => handleSort("severity")} className="h-auto p-0 font-medium">
                    Severity
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>Location</TableHead>
                <TableHead>
                  <Button variant="ghost" onClick={() => handleSort("timestamp")} className="h-auto p-0 font-medium">
                    Timestamp
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedAlerts.map((alert) => (
                <TableRow key={alert.id} className="hover:bg-muted/50">
                  <TableCell>
                    <Checkbox
                      checked={selectedAlerts.includes(alert.id)}
                      onCheckedChange={(checked) => handleSelectAlert(alert.id, checked as boolean)}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-medium">{alert.touristId}</div>
                      <div className="text-sm text-muted-foreground">{alert.touristName}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {alert.type.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getSeverityColor(alert.severity)} className="capitalize">
                      {alert.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-medium">{alert.location}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {alert.coordinates}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-sm">{alert.timestamp.split(" ")[1]}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {alert.responseTime} ago
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusColor(alert.status)} className="capitalize">
                      {alert.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelectedAlert(alert)
                          setShowDetails(true)
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="sm" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleAction("acknowledge", alert.id)}>
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Acknowledge
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleAction("resolve", alert.id)}>
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Mark Resolved
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleAction("efir", alert.id)}>
                            <FileText className="mr-2 h-4 w-4" />
                            Generate E-FIR
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleAction("assign", alert.id)}>
                            <User className="mr-2 h-4 w-4" />
                            Assign Officer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Alert Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Alert Details - {selectedAlert?.id}
            </DialogTitle>
            <DialogDescription>Detailed information about the selected alert</DialogDescription>
          </DialogHeader>

          {selectedAlert && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Tourist Information</label>
                  <div className="mt-1">
                    <p className="font-medium">{selectedAlert.touristName}</p>
                    <p className="text-sm text-muted-foreground">ID: {selectedAlert.touristId}</p>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">Alert Type & Severity</label>
                  <div className="mt-1 flex gap-2">
                    <Badge variant="outline" className="capitalize">
                      {selectedAlert.type.replace("_", " ")}
                    </Badge>
                    <Badge variant={getSeverityColor(selectedAlert.severity)} className="capitalize">
                      {selectedAlert.severity}
                    </Badge>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">Location</label>
                  <div className="mt-1">
                    <p className="font-medium">{selectedAlert.location}</p>
                    <p className="text-sm text-muted-foreground">{selectedAlert.coordinates}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status & Timeline</label>
                  <div className="mt-1">
                    <Badge variant={getStatusColor(selectedAlert.status)} className="capitalize mb-2">
                      {selectedAlert.status}
                    </Badge>
                    <p className="text-sm">Reported: {selectedAlert.timestamp}</p>
                    <p className="text-sm text-muted-foreground">Response time: {selectedAlert.responseTime}</p>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">Assigned Officer</label>
                  <p className="mt-1 font-medium">{selectedAlert.assignedOfficer}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">Description</label>
                  <p className="mt-1 text-sm">{selectedAlert.description}</p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetails(false)}>
              Close
            </Button>
            <Button onClick={() => handleAction("acknowledge", selectedAlert?.id || "")}>
              <CheckCircle className="mr-2 h-4 w-4" />
              Acknowledge
            </Button>
            <Button onClick={() => handleAction("efir", selectedAlert?.id || "")}>
              <FileText className="mr-2 h-4 w-4" />
              Generate E-FIR
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
