// import { io, Socket } from 'socket.io-client'; // Commented out for initial setup

// Mock Socket.IO for initial setup
interface MockSocket {
  on: (event: string, callback: (...args: any[]) => void) => void;
  emit: (event: string, data?: any) => void;
  disconnect: () => void;
}

const mockIo = (serverUrl: string, options?: any): MockSocket => {
  console.log(`Mock Socket.IO connecting to ${serverUrl}`);
  return {
    on: (event: string, callback: (...args: any[]) => void) => {
      console.log(`Mock socket listening for event: ${event}`);
      if (event === 'connect') {
        setTimeout(() => callback(), 100);
      }
    },
    emit: (event: string, data?: any) => {
      console.log(`Mock socket emitting event: ${event}`, data);
    },
    disconnect: () => {
      console.log('Mock socket disconnected');
    }
  };
};

export interface PatrolUnit {
  id: string;
  callSign: string;
  location: {
    lat: number;
    lng: number;
    heading: number;
    speed: number;
    accuracy: number;
  };
  status: 'available' | 'busy' | 'responding' | 'offline';
  officers: Array<{
    id: string;
    name: string;
    rank: string;
    badge: string;
  }>;
  equipment: string[];
  lastUpdate: Date;
  assignedCase?: string;
  eta?: number; // minutes
  route?: Array<{
    lat: number;
    lng: number;
    instruction: string;
  }>;
}

export interface DistressCase {
  id: string;
  touristId: string;
  location: {
    lat: number;
    lng: number;
    accuracy: number;
  };
  severity: 'low' | 'medium' | 'high' | 'critical';
  type: 'medical' | 'theft' | 'harassment' | 'lost' | 'accident' | 'other';
  description: string;
  timestamp: Date;
  assignedPatrol?: string;
  status: 'open' | 'assigned' | 'responding' | 'resolved' | 'closed';
  estimatedResponseTime?: number;
}

export interface RouteOptimization {
  patrolId: string;
  caseId: string;
  route: Array<{
    lat: number;
    lng: number;
    instruction: string;
    duration: number;
    distance: number;
  }>;
  totalDistance: number;
  totalTime: number;
  trafficFactor: number;
}

export class PatrolTrackingSystem {
  private socket: MockSocket | null = null;
  private patrolUnits: Map<string, PatrolUnit> = new Map();
  private activeCases: Map<string, DistressCase> = new Map();
  private routeCache: Map<string, RouteOptimization> = new Map();
  private updateCallbacks: Array<(units: PatrolUnit[]) => void> = [];
  private caseCallbacks: Array<(cases: DistressCase[]) => void> = [];

  constructor(serverUrl: string = 'ws://localhost:3001') {
    this.initializeConnection(serverUrl);
    this.loadMockData();
  }

  private initializeConnection(serverUrl: string) {
    try {
      this.socket = mockIo(serverUrl, {
        transports: ['websocket'],
        autoConnect: true
      });

      this.socket.on('connect', () => {
        console.log('Connected to patrol tracking server');
        this.socket?.emit('join-dashboard');
      });

      this.socket.on('patrol-update', (data: PatrolUnit) => {
        this.updatePatrolUnit(data);
      });

      this.socket.on('new-case', (data: DistressCase) => {
        this.addDistressCase(data);
      });

      this.socket.on('case-update', (data: DistressCase) => {
        this.updateDistressCase(data);
      });

      this.socket.on('disconnect', () => {
        console.log('Disconnected from patrol tracking server');
      });

      this.socket.on('error', (error: any) => {
        console.error('Patrol tracking connection error:', error);
      });

    } catch (error) {
      console.error('Failed to initialize patrol tracking connection:', error);
    }
  }

  private loadMockData() {
    // Mock patrol units for demonstration
    const mockPatrols: PatrolUnit[] = [
      {
        id: 'patrol-001',
        callSign: 'Alpha-1',
        location: {
          lat: 28.6139,
          lng: 77.2090,
          heading: 45,
          speed: 0,
          accuracy: 5
        },
        status: 'available',
        officers: [
          { id: 'off-001', name: 'Rajesh Kumar', rank: 'Inspector', badge: 'DL001' },
          { id: 'off-002', name: 'Priya Sharma', rank: 'Constable', badge: 'DL002' }
        ],
        equipment: ['Radio', 'First Aid Kit', 'GPS Tracker', 'Body Camera'],
        lastUpdate: new Date()
      },
      {
        id: 'patrol-002',
        callSign: 'Bravo-2',
        location: {
          lat: 28.6129,
          lng: 77.2295,
          heading: 180,
          speed: 25,
          accuracy: 3
        },
        status: 'responding',
        officers: [
          { id: 'off-003', name: 'Amit Singh', rank: 'Sub-Inspector', badge: 'DL003' }
        ],
        equipment: ['Radio', 'First Aid Kit', 'GPS Tracker'],
        lastUpdate: new Date(),
        assignedCase: 'case-001',
        eta: 8
      },
      {
        id: 'patrol-003',
        callSign: 'Charlie-3',
        location: {
          lat: 28.6289,
          lng: 77.2065,
          heading: 270,
          speed: 15,
          accuracy: 4
        },
        status: 'busy',
        officers: [
          { id: 'off-004', name: 'Sunita Devi', rank: 'Inspector', badge: 'DL004' },
          { id: 'off-005', name: 'Vikram Yadav', rank: 'Constable', badge: 'DL005' }
        ],
        equipment: ['Radio', 'First Aid Kit', 'GPS Tracker', 'Body Camera', 'Breathalyzer'],
        lastUpdate: new Date()
      }
    ];

    mockPatrols.forEach(patrol => {
      this.patrolUnits.set(patrol.id, patrol);
    });

    // Mock distress cases
    const mockCases: DistressCase[] = [
      {
        id: 'case-001',
        touristId: 'tourist-123',
        location: {
          lat: 28.6149,
          lng: 77.2265,
          accuracy: 10
        },
        severity: 'high',
        type: 'harassment',
        description: 'Tourist reports being followed by unknown individuals',
        timestamp: new Date(Date.now() - 300000), // 5 minutes ago
        assignedPatrol: 'patrol-002',
        status: 'responding',
        estimatedResponseTime: 8
      },
      {
        id: 'case-002',
        touristId: 'tourist-456',
        location: {
          lat: 28.6200,
          lng: 77.2100,
          accuracy: 15
        },
        severity: 'medium',
        type: 'lost',
        description: 'Tourist unable to find way back to hotel',
        timestamp: new Date(Date.now() - 600000), // 10 minutes ago
        status: 'open'
      }
    ];

    mockCases.forEach(case_ => {
      this.activeCases.set(case_.id, case_);
    });
  }

  public getPatrolUnits(): PatrolUnit[] {
    return Array.from(this.patrolUnits.values());
  }

  public getActiveCases(): DistressCase[] {
    return Array.from(this.activeCases.values());
  }

  public getPatrolById(id: string): PatrolUnit | undefined {
    return this.patrolUnits.get(id);
  }

  public getCaseById(id: string): DistressCase | undefined {
    return this.activeCases.get(id);
  }

  public async assignNearestPatrol(caseId: string): Promise<string | null> {
    const case_ = this.activeCases.get(caseId);
    if (!case_) return null;

    const availablePatrols = Array.from(this.patrolUnits.values())
      .filter(patrol => patrol.status === 'available');

    if (availablePatrols.length === 0) {
      console.warn('No available patrol units for case:', caseId);
      return null;
    }

    // Find nearest patrol
    let nearestPatrol: PatrolUnit | null = null;
    let shortestDistance = Infinity;

    for (const patrol of availablePatrols) {
      const distance = this.calculateDistance(
        case_.location.lat, case_.location.lng,
        patrol.location.lat, patrol.location.lng
      );

      if (distance < shortestDistance) {
        shortestDistance = distance;
        nearestPatrol = patrol;
      }
    }

    if (!nearestPatrol) return null;

    // Assign patrol to case
    nearestPatrol.status = 'responding';
    nearestPatrol.assignedCase = caseId;
    
    case_.assignedPatrol = nearestPatrol.id;
    case_.status = 'assigned';

    // Calculate route and ETA
    const route = await this.calculateRoute(nearestPatrol.location, case_.location);
    if (route) {
      nearestPatrol.route = route.route;
      nearestPatrol.eta = Math.ceil(route.totalTime);
      case_.estimatedResponseTime = Math.ceil(route.totalTime);
    }

    // Update data
    this.patrolUnits.set(nearestPatrol.id, nearestPatrol);
    this.activeCases.set(caseId, case_);

    // Notify via socket
    this.socket?.emit('assign-patrol', {
      patrolId: nearestPatrol.id,
      caseId: caseId,
      route: route
    });

    // Trigger callbacks
    this.notifyPatrolUpdate();
    this.notifyCaseUpdate();

    return nearestPatrol.id;
  }

  public async calculateRoute(
    from: { lat: number; lng: number },
    to: { lat: number; lng: number }
  ): Promise<RouteOptimization | null> {
    try {
      // In a real implementation, you would use a routing service like Google Maps, HERE, or OpenRouteService
      // For now, we'll simulate a route calculation
      
      const distance = this.calculateDistance(from.lat, from.lng, to.lat, to.lng);
      const estimatedTime = this.estimateTime(distance);
      
      // Generate a simple route with waypoints
      const route = this.generateSimpleRoute(from, to);
      
      const optimization: RouteOptimization = {
        patrolId: '',
        caseId: '',
        route: route,
        totalDistance: distance,
        totalTime: estimatedTime,
        trafficFactor: this.getTrafficFactor()
      };

      return optimization;
    } catch (error) {
      console.error('Route calculation failed:', error);
      return null;
    }
  }

  private generateSimpleRoute(
    from: { lat: number; lng: number },
    to: { lat: number; lng: number }
  ) {
    const waypoints = [];
    const steps = 5;
    
    for (let i = 0; i <= steps; i++) {
      const fraction = i / steps;
      const lat = from.lat + (to.lat - from.lat) * fraction;
      const lng = from.lng + (to.lng - from.lng) * fraction;
      
      let instruction = 'Continue straight';
      if (i === 0) instruction = 'Start from current location';
      if (i === steps) instruction = 'Arrive at destination';
      
      waypoints.push({
        lat,
        lng,
        instruction,
        duration: 2, // 2 minutes per segment
        distance: 0.5 // 0.5 km per segment
      });
    }
    
    return waypoints;
  }

  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private estimateTime(distance: number): number {
    const averageSpeed = 30; // km/h in city traffic
    const trafficFactor = this.getTrafficFactor();
    return (distance / averageSpeed) * 60 * trafficFactor; // minutes
  }

  private getTrafficFactor(): number {
    const hour = new Date().getHours();
    
    // Rush hour traffic factors
    if ((hour >= 8 && hour <= 10) || (hour >= 17 && hour <= 19)) {
      return 1.8; // Heavy traffic
    } else if ((hour >= 11 && hour <= 16) || (hour >= 20 && hour <= 22)) {
      return 1.3; // Moderate traffic
    } else {
      return 1.0; // Light traffic
    }
  }

  private updatePatrolUnit(patrol: PatrolUnit) {
    patrol.lastUpdate = new Date();
    this.patrolUnits.set(patrol.id, patrol);
    this.notifyPatrolUpdate();
  }

  private addDistressCase(case_: DistressCase) {
    this.activeCases.set(case_.id, case_);
    this.notifyCaseUpdate();
  }

  private updateDistressCase(case_: DistressCase) {
    this.activeCases.set(case_.id, case_);
    this.notifyCaseUpdate();
  }

  public onPatrolUpdate(callback: (units: PatrolUnit[]) => void) {
    this.updateCallbacks.push(callback);
  }

  public onCaseUpdate(callback: (cases: DistressCase[]) => void) {
    this.caseCallbacks.push(callback);
  }

  private notifyPatrolUpdate() {
    const units = this.getPatrolUnits();
    this.updateCallbacks.forEach(callback => callback(units));
  }

  private notifyCaseUpdate() {
    const cases = this.getActiveCases();
    this.caseCallbacks.forEach(callback => callback(cases));
  }

  public updatePatrolLocation(patrolId: string, location: {
    lat: number;
    lng: number;
    heading: number;
    speed: number;
  }) {
    const patrol = this.patrolUnits.get(patrolId);
    if (patrol) {
      patrol.location = { ...patrol.location, ...location };
      patrol.lastUpdate = new Date();
      this.updatePatrolUnit(patrol);
    }
  }

  public updatePatrolStatus(patrolId: string, status: PatrolUnit['status']) {
    const patrol = this.patrolUnits.get(patrolId);
    if (patrol) {
      patrol.status = status;
      if (status === 'available') {
        patrol.assignedCase = undefined;
        patrol.eta = undefined;
        patrol.route = undefined;
      }
      this.updatePatrolUnit(patrol);
    }
  }

  public resolveCase(caseId: string) {
    const case_ = this.activeCases.get(caseId);
    if (case_) {
      case_.status = 'resolved';
      
      // Free up assigned patrol
      if (case_.assignedPatrol) {
        this.updatePatrolStatus(case_.assignedPatrol, 'available');
      }
      
      this.updateDistressCase(case_);
    }
  }

  public getPatrolPerformanceMetrics() {
    const units = this.getPatrolUnits();
    const cases = this.getActiveCases();
    
    return {
      totalUnits: units.length,
      availableUnits: units.filter(u => u.status === 'available').length,
      respondingUnits: units.filter(u => u.status === 'responding').length,
      busyUnits: units.filter(u => u.status === 'busy').length,
      offlineUnits: units.filter(u => u.status === 'offline').length,
      activeCases: cases.filter(c => c.status !== 'resolved' && c.status !== 'closed').length,
      averageResponseTime: this.calculateAverageResponseTime(),
      coverage: this.calculateCoverageArea()
    };
  }

  private calculateAverageResponseTime(): number {
    const resolvedCases = Array.from(this.activeCases.values())
      .filter(c => c.status === 'resolved' && c.estimatedResponseTime);
    
    if (resolvedCases.length === 0) return 0;
    
    const totalTime = resolvedCases.reduce((sum, c) => sum + (c.estimatedResponseTime || 0), 0);
    return totalTime / resolvedCases.length;
  }

  private calculateCoverageArea(): number {
    // Simplified coverage calculation
    // In reality, this would consider patrol routes, response times, and geographical constraints
    const units = this.getPatrolUnits().filter(u => u.status !== 'offline');
    return units.length * 25; // Assume each unit covers 25 km²
  }

  public disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

// Singleton instance
export const patrolTracker = new PatrolTrackingSystem();
