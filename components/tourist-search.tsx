"use client"

import { useState } from "react"
import { Search, Filter, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function TouristSearch() {
  const [searchTerm, setSearchTerm] = useState("")
  const [safetyScoreFilter, setSafetyScoreFilter] = useState("all")
  const [locationFilter, setLocationFilter] = useState("all")
  const [consentFilter, setConsentFilter] = useState("all")
  const [showAdvanced, setShowAdvanced] = useState(false)

  const activeFilters = [
    safetyScoreFilter !== "all" && { key: "safety", value: safetyScoreFilter, label: `Safety: ${safetyScoreFilter}` },
    locationFilter !== "all" && { key: "location", value: locationFilter, label: `Location: ${locationFilter}` },
    consentFilter !== "all" && { key: "consent", value: consentFilter, label: `Consent: ${consentFilter}` },
    searchTerm && { key: "search", value: searchTerm, label: `Search: ${searchTerm}` },
  ].filter((filter): filter is { key: string; value: string; label: string } => Boolean(filter))

  const clearFilter = (filterKey: string) => {
    switch (filterKey) {
      case "safety":
        setSafetyScoreFilter("all")
        break
      case "location":
        setLocationFilter("all")
        break
      case "consent":
        setConsentFilter("all")
        break
      case "search":
        setSearchTerm("")
        break
    }
  }

  const clearAllFilters = () => {
    setSearchTerm("")
    setSafetyScoreFilter("all")
    setLocationFilter("all")
    setConsentFilter("all")
  }

  return (
    <div className="space-y-4">
      {/* Main Search */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by Tourist ID, Name, Passport Number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={showAdvanced ? "bg-muted" : ""}
        >
          <Filter className="h-4 w-4 mr-2" />
          Advanced Filters
        </Button>
      </div>

      {/* Advanced Filters */}
      {showAdvanced && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
          <Select value={safetyScoreFilter} onValueChange={setSafetyScoreFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Safety Score" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Safety Scores</SelectItem>
              <SelectItem value="high">High (8.0+)</SelectItem>
              <SelectItem value="medium">Medium (5.0-7.9)</SelectItem>
              <SelectItem value="low">Low (Below 5.0)</SelectItem>
            </SelectContent>
          </Select>

          <Select value={locationFilter} onValueChange={setLocationFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Current Location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Locations</SelectItem>
              <SelectItem value="beach">Beach Resort Area</SelectItem>
              <SelectItem value="oldtown">Old Town District</SelectItem>
              <SelectItem value="market">Market Street</SelectItem>
              <SelectItem value="hotel">Hotel District</SelectItem>
              <SelectItem value="port">Port Area</SelectItem>
            </SelectContent>
          </Select>

          <Select value={consentFilter} onValueChange={setConsentFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Consent Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Consent Status</SelectItem>
              <SelectItem value="full">Full Consent</SelectItem>
              <SelectItem value="partial">Partial Consent</SelectItem>
              <SelectItem value="limited">Limited Consent</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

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
          <Button variant="ghost" size="sm" onClick={clearAllFilters} className="text-muted-foreground">
            Clear all
          </Button>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
        <div className="p-3 bg-muted rounded-lg">
          <div className="text-2xl font-bold text-primary">2,847</div>
          <div className="text-xs text-muted-foreground">Total Tourists</div>
        </div>
        <div className="p-3 bg-muted rounded-lg">
          <div className="text-2xl font-bold text-primary">2,456</div>
          <div className="text-xs text-muted-foreground">Active Tracking</div>
        </div>
        <div className="p-3 bg-muted rounded-lg">
          <div className="text-2xl font-bold text-secondary">391</div>
          <div className="text-xs text-muted-foreground">Partial Consent</div>
        </div>
        <div className="p-3 bg-muted rounded-lg">
          <div className="text-2xl font-bold text-primary">8.2</div>
          <div className="text-xs text-muted-foreground">Avg Safety Score</div>
        </div>
      </div>
    </div>
  )
}
