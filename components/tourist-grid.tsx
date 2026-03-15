"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { MapPin, Phone, Shield, Eye, Clock, User, CheckCircle, XCircle, AlertTriangle } from "lucide-react"

// Mock tourist data
const touristsData = [
  {
    id: "T001",
    name: "John Smith",
    digitalId: "DID-2024-001",
    passport: "US123456789",
    nationality: "United States",
    safetyScore: 9.2,
    location: "Beach Resort Area",
    coordinates: "25.2048° N, 55.2708° E",
    lastSeen: "2 minutes ago",
    emergencyContacts: [
      { name: "Jane Smith", relation: "Spouse", phone: "+1-555-0123" },
      { name: "Robert Smith", relation: "Father", phone: "+1-555-0124" },
    ],
    consent: {
      tracking: true,
      sharing: true,
      emergency: true,
    },
    checkInTime: "2024-01-15 08:30:00",
    hotel: "Grand Beach Resort",
    roomNumber: "A-205",
    groupSize: 2,
    alerts: 0,
    avatar: "/thoughtful-man.png",
  },
  {
    id: "T045",
    name: "Sarah Johnson",
    digitalId: "DID-2024-045",
    passport: "CA987654321",
    nationality: "Canada",
    safetyScore: 7.8,
    location: "Old Town District",
    coordinates: "25.2084° N, 55.2719° E",
    lastSeen: "15 minutes ago",
    emergencyContacts: [{ name: "Mike Johnson", relation: "Husband", phone: "+1-416-555-0156" }],
    consent: {
      tracking: true,
      sharing: false,
      emergency: true,
    },
    checkInTime: "2024-01-14 14:20:00",
    hotel: "Heritage Inn",
    roomNumber: "B-112",
    groupSize: 1,
    alerts: 1,
    avatar: "/diverse-woman-portrait.png",
  },
  {
    id: "T023",
    name: "Mike Wilson",
    digitalId: "DID-2024-023",
    passport: "GB456789123",
    nationality: "United Kingdom",
    safetyScore: 8.5,
    location: "Market Street",
    coordinates: "25.2065° N, 55.2731° E",
    lastSeen: "32 minutes ago",
    emergencyContacts: [
      { name: "Emma Wilson", relation: "Wife", phone: "+44-20-7946-0958" },
      { name: "Tom Wilson", relation: "Brother", phone: "+44-20-7946-0959" },
    ],
    consent: {
      tracking: true,
      sharing: true,
      emergency: true,
    },
    checkInTime: "2024-01-13 16:45:00",
    hotel: "City Center Hotel",
    roomNumber: "C-308",
    groupSize: 4,
    alerts: 0,
    avatar: "/man-with-stylish-glasses.png",
  },
  {
    id: "T067",
    name: "Emma Brown",
    digitalId: "DID-2024-067",
    passport: "AU789123456",
    nationality: "Australia",
    safetyScore: 6.3,
    location: "Hotel District",
    coordinates: "25.2091° N, 55.2742° E",
    lastSeen: "1 hour ago",
    emergencyContacts: [{ name: "David Brown", relation: "Father", phone: "+61-2-9876-5432" }],
    consent: {
      tracking: false,
      sharing: false,
      emergency: true,
    },
    checkInTime: "2024-01-15 10:15:00",
    hotel: "Luxury Suites",
    roomNumber: "D-501",
    groupSize: 1,
    alerts: 2,
    avatar: "/woman-blonde.jpg",
  },
]

export function TouristGrid() {
  const [selectedTourist, setSelectedTourist] = useState<(typeof touristsData)[0] | null>(null)
  const [showDetails, setShowDetails] = useState(false)

  const getSafetyScoreColor = (score: number) => {
    if (score >= 8) return "text-primary"
    if (score >= 6) return "text-secondary"
    return "text-destructive"
  }

  const getSafetyScoreVariant = (score: number) => {
    if (score >= 8) return "default"
    if (score >= 6) return "secondary"
    return "destructive"
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {touristsData.map((tourist) => (
          <Card key={tourist.id} className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={tourist.avatar || "/placeholder.svg"}
                    alt={tourist.name}
                    className="w-10 h-10 rounded-full bg-muted"
                  />
                  <div>
                    <CardTitle className="text-lg">{tourist.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{tourist.id}</p>
                  </div>
                </div>
                <Badge variant={getSafetyScoreVariant(tourist.safetyScore)}>{tourist.safetyScore}/10</Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Location & Last Seen */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{tourist.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>Last seen: {tourist.lastSeen}</span>
                </div>
              </div>

              {/* Safety Score Progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Safety Score</span>
                  <span className={getSafetyScoreColor(tourist.safetyScore)}>{tourist.safetyScore}/10</span>
                </div>
                <Progress value={tourist.safetyScore * 10} className="h-2" />
              </div>

              {/* Consent Status */}
              <div className="space-y-2">
                <p className="text-sm font-medium">Consent Status</p>
                <div className="flex gap-2">
                  <Badge variant={tourist.consent.tracking ? "default" : "outline"} className="text-xs">
                    {tourist.consent.tracking ? (
                      <CheckCircle className="h-3 w-3 mr-1" />
                    ) : (
                      <XCircle className="h-3 w-3 mr-1" />
                    )}
                    Tracking
                  </Badge>
                  <Badge variant={tourist.consent.sharing ? "default" : "outline"} className="text-xs">
                    {tourist.consent.sharing ? (
                      <CheckCircle className="h-3 w-3 mr-1" />
                    ) : (
                      <XCircle className="h-3 w-3 mr-1" />
                    )}
                    Sharing
                  </Badge>
                </div>
              </div>

              {/* Alerts */}
              {tourist.alerts > 0 && (
                <div className="flex items-center gap-2 p-2 bg-destructive/10 rounded-lg">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  <span className="text-sm text-destructive font-medium">
                    {tourist.alerts} active alert{tourist.alerts > 1 ? "s" : ""}
                  </span>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => {
                    setSelectedTourist(tourist)
                    setShowDetails(true)
                  }}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View Details
                </Button>
                <Button size="sm" variant="outline">
                  <MapPin className="h-4 w-4 mr-2" />
                  Locate
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tourist Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Tourist Profile - {selectedTourist?.name}
            </DialogTitle>
            <DialogDescription>Complete tourist information and safety details</DialogDescription>
          </DialogHeader>

          {selectedTourist && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 py-4">
              {/* Personal Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Personal Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={selectedTourist.avatar || "/placeholder.svg"}
                      alt={selectedTourist.name}
                      className="w-16 h-16 rounded-full bg-muted"
                    />
                    <div>
                      <h3 className="text-xl font-bold">{selectedTourist.name}</h3>
                      <p className="text-muted-foreground">{selectedTourist.nationality}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <label className="font-medium text-muted-foreground">Tourist ID</label>
                      <p>{selectedTourist.id}</p>
                    </div>
                    <div>
                      <label className="font-medium text-muted-foreground">Digital ID</label>
                      <p>{selectedTourist.digitalId}</p>
                    </div>
                    <div>
                      <label className="font-medium text-muted-foreground">Passport</label>
                      <p>{selectedTourist.passport}</p>
                    </div>
                    <div>
                      <label className="font-medium text-muted-foreground">Group Size</label>
                      <p>
                        {selectedTourist.groupSize} person{selectedTourist.groupSize > 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Location & Safety */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Location & Safety</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Safety Score</span>
                      <Badge variant={getSafetyScoreVariant(selectedTourist.safetyScore)} className="text-lg px-3">
                        {selectedTourist.safetyScore}/10
                      </Badge>
                    </div>
                    <Progress value={selectedTourist.safetyScore * 10} className="h-3" />
                  </div>

                  <div className="grid grid-cols-1 gap-3 text-sm">
                    <div>
                      <label className="font-medium text-muted-foreground">Current Location</label>
                      <p className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {selectedTourist.location}
                      </p>
                      <p className="text-muted-foreground text-xs">{selectedTourist.coordinates}</p>
                    </div>
                    <div>
                      <label className="font-medium text-muted-foreground">Last Seen</label>
                      <p className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        {selectedTourist.lastSeen}
                      </p>
                    </div>
                    <div>
                      <label className="font-medium text-muted-foreground">Accommodation</label>
                      <p>{selectedTourist.hotel}</p>
                      <p className="text-muted-foreground text-xs">Room: {selectedTourist.roomNumber}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Emergency Contacts */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Emergency Contacts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {selectedTourist.emergencyContacts.map((contact, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{contact.name}</p>
                          <p className="text-sm text-muted-foreground">{contact.relation}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{contact.phone}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Consent & Privacy */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Consent & Privacy</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Shield className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">Location Tracking</p>
                          <p className="text-sm text-muted-foreground">Real-time location monitoring</p>
                        </div>
                      </div>
                      {selectedTourist.consent.tracking ? (
                        <CheckCircle className="h-5 w-5 text-primary" />
                      ) : (
                        <XCircle className="h-5 w-5 text-destructive" />
                      )}
                    </div>

                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Shield className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">Data Sharing</p>
                          <p className="text-sm text-muted-foreground">Share data with authorities</p>
                        </div>
                      </div>
                      {selectedTourist.consent.sharing ? (
                        <CheckCircle className="h-5 w-5 text-primary" />
                      ) : (
                        <XCircle className="h-5 w-5 text-destructive" />
                      )}
                    </div>

                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Shield className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">Emergency Contact</p>
                          <p className="text-sm text-muted-foreground">Contact in emergencies</p>
                        </div>
                      </div>
                      {selectedTourist.consent.emergency ? (
                        <CheckCircle className="h-5 w-5 text-primary" />
                      ) : (
                        <XCircle className="h-5 w-5 text-destructive" />
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
