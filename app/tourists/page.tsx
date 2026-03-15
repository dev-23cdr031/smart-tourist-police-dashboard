import { SidebarNav } from "@/components/sidebar-nav"
import { TopNav } from "@/components/top-nav"
import { TouristSearch } from "@/components/tourist-search"
import { TouristGrid } from "@/components/tourist-grid"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Search } from "lucide-react"

export default function TouristsPage() {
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
                  <Users className="h-8 w-8 text-primary" />
                  Tourist Information
                </h1>
                <p className="text-muted-foreground">
                  Search and manage tourist profiles, tracking consent, and safety information
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                2,847 tourists monitored
              </div>
            </div>

            {/* Search */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Search Tourists
                </CardTitle>
                <CardDescription>
                  Search by Tourist ID, name, passport number, or location to view detailed profiles
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TouristSearch />
              </CardContent>
            </Card>

            {/* Tourist Grid */}
            <TouristGrid />
          </div>
        </main>
      </div>
    </div>
  )
}
