export interface Volunteer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  type: 'shopkeeper' | 'taxi_driver' | 'hotel_staff' | 'local_guide' | 'security_guard' | 'medical_professional' | 'other';
  location: {
    lat: number;
    lng: number;
    address: string;
    landmark?: string;
  };
  availability: {
    status: 'available' | 'busy' | 'offline' | 'responding';
    workingHours: {
      start: string; // HH:MM format
      end: string;
    };
    workingDays: number[]; // 0-6 (Sunday-Saturday)
    lastUpdate: Date;
  };
  capabilities: Array<{
    type: 'first_aid' | 'language_translation' | 'local_knowledge' | 'transportation' | 'emergency_shelter' | 'communication_relay';
    level: 'basic' | 'intermediate' | 'advanced' | 'professional';
    certified: boolean;
    certificationExpiry?: Date;
  }>;
  verification: {
    status: 'pending' | 'verified' | 'rejected' | 'suspended';
    verifiedBy?: string;
    verificationDate?: Date;
    documents: Array<{
      type: 'id_proof' | 'business_license' | 'medical_certificate' | 'police_clearance';
      url: string;
      verified: boolean;
    }>;
    backgroundCheck: boolean;
  };
  performance: {
    responseCount: number;
    averageResponseTime: number; // minutes
    successRate: number; // 0-1
    rating: number; // 1-5
    reviews: Array<{
      id: string;
      rating: number;
      comment: string;
      date: Date;
      reviewerId: string;
    }>;
    lastResponse: Date;
  };
  equipment: string[];
  languages: string[];
  specialNotes?: string;
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  joinedDate: Date;
  lastActive: Date;
}

export interface VolunteerRequest {
  id: string;
  type: 'emergency_assistance' | 'translation_help' | 'local_guidance' | 'transportation' | 'medical_aid' | 'shelter' | 'general_help';
  priority: 'low' | 'medium' | 'high' | 'critical';
  touristId: string;
  touristName: string;
  touristPhone: string;
  location: {
    lat: number;
    lng: number;
    address?: string;
    accuracy: number;
  };
  description: string;
  requiredCapabilities: string[];
  preferredLanguages?: string[];
  estimatedDuration: number; // minutes
  maxDistance: number; // km from tourist location
  createdAt: Date;
  status: 'pending' | 'assigned' | 'accepted' | 'in_progress' | 'completed' | 'cancelled' | 'expired';
  assignedVolunteers: Array<{
    volunteerId: string;
    assignedAt: Date;
    respondedAt?: Date;
    response: 'pending' | 'accepted' | 'declined';
    eta?: number; // minutes
  }>;
  acceptedBy?: {
    volunteerId: string;
    acceptedAt: Date;
    eta: number;
  };
  completedAt?: Date;
  feedback?: {
    touristRating: number;
    touristComment: string;
    volunteerRating: number;
    volunteerComment: string;
  };
}

export interface VolunteerAlert {
  id: string;
  volunteerId: string;
  requestId: string;
  type: 'new_request' | 'urgent_request' | 'request_update' | 'system_notification';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
  expiresAt: Date;
  status: 'sent' | 'delivered' | 'read' | 'expired';
  actionRequired: boolean;
  actionUrl?: string;
}

export class VolunteerNetworkSystem {
  private volunteers: Map<string, Volunteer> = new Map();
  private requests: Map<string, VolunteerRequest> = new Map();
  private alerts: VolunteerAlert[] = [];
  private requestCallbacks: Array<(request: VolunteerRequest) => void> = [];
  private volunteerCallbacks: Array<(volunteers: Volunteer[]) => void> = [];
  private alertCallbacks: Array<(alert: VolunteerAlert) => void> = [];

  constructor() {
    this.loadMockData();
    this.startPeriodicUpdates();
  }

  private loadMockData() {
    // Load mock volunteers and zones
    const mockVolunteers: Volunteer[] = [
      {
        id: 'vol-001',
        name: 'Ramesh Kumar',
        phone: '+91-9876543220',
        email: 'ramesh.kumar@email.com',
        type: 'shopkeeper',
        location: {
          lat: 28.6139,
          lng: 77.2090,
          address: 'Shop No. 15, India Gate Market',
          landmark: 'Near India Gate'
        },
        availability: {
          status: 'available',
          workingHours: { start: '09:00', end: '21:00' },
          workingDays: [1, 2, 3, 4, 5, 6],
          lastUpdate: new Date()
        },
        capabilities: [
          { type: 'local_knowledge', level: 'advanced', certified: false },
          { type: 'language_translation', level: 'intermediate', certified: false }
        ],
        verification: {
          status: 'verified',
          verifiedBy: 'admin-001',
          verificationDate: new Date('2024-01-15'),
          documents: [],
          backgroundCheck: true
        },
        performance: {
          responseCount: 45,
          averageResponseTime: 8,
          successRate: 0.92,
          rating: 4.6,
          reviews: [],
          lastResponse: new Date('2024-01-25')
        },
        equipment: ['First Aid Kit', 'Mobile Phone', 'Flashlight'],
        languages: ['Hindi', 'English', 'Punjabi'],
        emergencyContact: {
          name: 'Sunita Kumar',
          phone: '+91-9876543221',
          relationship: 'Wife'
        },
        joinedDate: new Date('2023-12-01'),
        lastActive: new Date()
      }
    ];

    mockVolunteers.forEach(volunteer => {
      this.volunteers.set(volunteer.id, volunteer);
    });
  }

  private startPeriodicUpdates() {
    setInterval(() => {
      this.updateVolunteerAvailabilityStatus();
    }, 300000);
  }

  private updateVolunteerAvailabilityStatus() {
    const now = new Date();
    for (const volunteer of this.volunteers.values()) {
      const inactiveTime = now.getTime() - volunteer.lastActive.getTime();
      if (inactiveTime > 3600000) { // 1 hour
        volunteer.availability.status = 'offline';
      }
    }
  }

  public async createVolunteerRequest(requestData: Omit<VolunteerRequest, 'id' | 'createdAt' | 'status' | 'assignedVolunteers'>): Promise<string> {
    const requestId = `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const request: VolunteerRequest = {
      id: requestId,
      createdAt: new Date(),
      status: 'pending',
      assignedVolunteers: [],
      ...requestData
    };

    this.requests.set(requestId, request);

    // Find and assign suitable volunteers
    const suitableVolunteers = this.findSuitableVolunteers(request);
    if (suitableVolunteers.length > 0) {
      await this.assignVolunteers(requestId, suitableVolunteers.slice(0, 3).map(v => v.id));
    }

    this.requestCallbacks.forEach(callback => callback(request));
    return requestId;
  }

  private findSuitableVolunteers(request: VolunteerRequest): Volunteer[] {
    return Array.from(this.volunteers.values())
      .filter(v => v.availability.status === 'available' && v.verification.status === 'verified')
      .filter(v => {
        const distance = this.calculateDistance(
          request.location.lat, request.location.lng,
          v.location.lat, v.location.lng
        );
        return distance <= request.maxDistance;
      })
      .sort((a, b) => {
        const distanceA = this.calculateDistance(request.location.lat, request.location.lng, a.location.lat, a.location.lng);
        const distanceB = this.calculateDistance(request.location.lat, request.location.lng, b.location.lat, b.location.lng);
        return distanceA - distanceB;
      });
  }

  private async assignVolunteers(requestId: string, volunteerIds: string[]): Promise<boolean> {
    const request = this.requests.get(requestId);
    if (!request) return false;

    for (const volunteerId of volunteerIds) {
      request.assignedVolunteers.push({
        volunteerId,
        assignedAt: new Date(),
        response: 'pending'
      });

      const volunteer = this.volunteers.get(volunteerId);
      if (volunteer) {
        volunteer.availability.status = 'busy';
      }
    }

    request.status = 'assigned';
    return true;
  }

  public async respondToRequest(requestId: string, volunteerId: string, response: 'accepted' | 'declined', eta?: number): Promise<boolean> {
    const request = this.requests.get(requestId);
    const volunteer = this.volunteers.get(volunteerId);
    
    if (!request || !volunteer) return false;

    const assignment = request.assignedVolunteers.find(a => a.volunteerId === volunteerId);
    if (!assignment) return false;

    assignment.response = response;
    assignment.respondedAt = new Date();
    
    if (response === 'accepted') {
      request.status = 'accepted';
      request.acceptedBy = {
        volunteerId,
        acceptedAt: new Date(),
        eta: eta || 15
      };
      volunteer.availability.status = 'responding';
    } else {
      volunteer.availability.status = 'available';
    }

    return true;
  }

  public completeRequest(requestId: string, feedback?: VolunteerRequest['feedback']): boolean {
    const request = this.requests.get(requestId);
    if (!request || !request.acceptedBy) return false;

    request.status = 'completed';
    request.completedAt = new Date();
    request.feedback = feedback;

    const volunteer = this.volunteers.get(request.acceptedBy.volunteerId);
    if (volunteer) {
      volunteer.performance.responseCount++;
      volunteer.availability.status = 'available';
    }

    return true;
  }

  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  public getVolunteers(): Volunteer[] {
    return Array.from(this.volunteers.values());
  }

  public getRequests(): VolunteerRequest[] {
    return Array.from(this.requests.values());
  }

  public getAvailableVolunteers(): Volunteer[] {
    return Array.from(this.volunteers.values()).filter(v => v.availability.status === 'available');
  }

  public getVolunteerStats() {
    const volunteers = this.getVolunteers();
    const available = volunteers.filter(v => v.availability.status === 'available').length;
    const busy = volunteers.filter(v => v.availability.status === 'busy').length;
    const responding = volunteers.filter(v => v.availability.status === 'responding').length;
    const offline = volunteers.filter(v => v.availability.status === 'offline').length;

    return {
      total: volunteers.length,
      available,
      busy,
      responding,
      offline,
      verified: volunteers.filter(v => v.verification.status === 'verified').length,
      pending: volunteers.filter(v => v.verification.status === 'pending').length
    };
  }

  public onRequest(callback: (request: VolunteerRequest) => void) {
    this.requestCallbacks.push(callback);
  }

  public onVolunteerUpdate(callback: (volunteers: Volunteer[]) => void) {
    this.volunteerCallbacks.push(callback);
  }

  private notifyVolunteerUpdate() {
    const volunteers = this.getVolunteers();
    this.volunteerCallbacks.forEach(callback => callback(volunteers));
  }
}

export const volunteerNetwork = new VolunteerNetworkSystem();
