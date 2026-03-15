"use client"

import { useState } from "react"
import { MapPin, AlertTriangle, Users, Zap } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

// Mock data for tourist clusters and alerts
const touristClusters = [
  { id: 1, x: 25, y: 30, count: 45, area: "Beach Resort" },
  { id: 2, x: 60, y: 20, count: 32, area: "Old Town" },
  { id: 3, x: 40, y: 60, count: 28, area: "Market District" },
  { id: 4, x: 75, y: 45, count: 19, area: "Hotel Zone" },
  { id: 5, x: 15, y: 70, count: 12, area: "Port Area" },
]

const alertMarkers = [
  { id: 1, x: 30, y: 25, type: "panic", severity: "high", touristId: "T001" },
  { id: 2, x: 65, y: 35, type: "geofence", severity: "medium", touristId: "T045" },
  { id: 3, x: 45, y: 55, type: "anomaly", severity: "low", touristId: "T023" },
  { id: 4, x: 20, y: 75, type: "panic", severity: "high", touristId: "T067" },
]

export function InteractiveMap() {
  const [selectedCluster, setSelectedCluster] = useState<number | null>(null)
  const [selectedAlert, setSelectedAlert] = useState<number | null>(null)

  return (
    <TooltipProvider>
      <div className="relative w-full h-96 bg-gradient-to-br from-blue-50 to-green-50 rounded-lg border border-border overflow-hidden">
        {/* Map Background */}
        <div className="absolute inset-0 opacity-20">
          <svg width="100%" height="100%" viewBox="0 0 100 100" className="w-full h-full">
            {/* Streets */}
            <path d="M0,20 L100,20 M0,40 L100,40 M0,60 L100,60 M0,80 L100,80" stroke="#94a3b8" strokeWidth="0.5" />
            <path d="M20,0 L20,100 M40,0 L40,100 M60,0 L60,100 M80,0 L80,100" stroke="#94a3b8" strokeWidth="0.5" />
            {/* Water areas */}
            <circle cx="85" cy="15" r="8" fill="#3b82f6" opacity="0.3" />
            <path d="M0,85 Q20,80 40,85 T80,85 L100,85 L100,100 L0,100 Z" fill="#3b82f6" opacity="0.2" />
          </svg>
        </div>

        {/* Tourist Clusters */}
        {touristClusters.map((cluster) => (
          <Tooltip key={cluster.id}>
            <TooltipTrigger asChild>
              <button
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-200 ${
                  selectedCluster === cluster.id ? "scale-110" : "hover:scale-105"
                }`}
                style={{ left: `${cluster.x}%`, top: `${cluster.y}%` }}
                onClick={() => setSelectedCluster(selectedCluster === cluster.id ? null : cluster.id)}
              >
                <div className="relative">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg">
                    <Users className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <Badge
                    variant="secondary"
                    className="absolute -top-2 -right-2 min-w-6 h-5 text-xs bg-background border border-border"
                  >
                    {cluster.count}
                  </Badge>
                </div>
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <div className="text-center">
                <p className="font-medium">{cluster.area}</p>
                <p className="text-sm text-muted-foreground">{cluster.count} tourists</p>
              </div>
            </TooltipContent>
          </Tooltip>
        ))}

        {/* Alert Markers */}
        {alertMarkers.map((alert) => (
          <Tooltip key={alert.id}>
            <TooltipTrigger asChild>
              <button
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-200 ${
                  selectedAlert === alert.id ? "scale-110" : "hover:scale-105"
                } ${alert.severity === "high" ? "animate-pulse" : ""}`}
                style={{ left: `${alert.x}%`, top: `${alert.y}%` }}
                onClick={() => setSelectedAlert(selectedAlert === alert.id ? null : alert.id)}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center shadow-lg ${
                    alert.severity === "high"
                      ? "bg-destructive"
                      : alert.severity === "medium"
                        ? "bg-secondary"
                        : "bg-muted"
                  }`}
                >
                  {alert.type === "panic" ? (
                    <Zap className="w-3 h-3 text-white" />
                  ) : (
                    <AlertTriangle className="w-3 h-3 text-white" />
                  )}
                </div>
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <div className="text-center">
                <p className="font-medium capitalize">{alert.type} Alert</p>
                <p className="text-sm text-muted-foreground">Tourist: {alert.touristId}</p>
                <Badge
                  variant={
                    alert.severity === "high" ? "destructive" : alert.severity === "medium" ? "secondary" : "outline"
                  }
                  className="mt-1"
                >
                  {alert.severity}
                </Badge>
              </div>
            </TooltipContent>
          </Tooltip>
        ))}

        {/* Map Controls */}
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <Button variant="outline" size="sm" className="bg-background/80 backdrop-blur-sm">
            <MapPin className="w-4 h-4 mr-2" />
            Center Map
          </Button>
        </div>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-background/90 backdrop-blur-sm rounded-lg p-3 border border-border">
          <h4 className="text-sm font-medium mb-2">Legend</h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                <Users className="w-2 h-2 text-primary-foreground" />
              </div>
              <span>Tourist Clusters</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-destructive rounded-full flex items-center justify-center">
                <AlertTriangle className="w-2 h-2 text-white" />
              </div>
              <span>High Priority Alerts</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-secondary rounded-full flex items-center justify-center">
                <AlertTriangle className="w-2 h-2 text-white" />
              </div>
              <span>Medium Priority Alerts</span>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
