export interface TouristGroup {
  id: string;
  name: string;
  leader: {
    id: string;
    name: string;
    phone: string;
    email: string;
  };
  members: Array<{
    id: string;
    name: string;
    phone: string;
    email?: string;
    role: 'leader' | 'member' | 'guide';
    location: {
      lat: number;
      lng: number;
      accuracy: number;
      timestamp: Date;
    };
    status: 'present' | 'missing' | 'separated' | 'emergency' | 'offline';
    lastSeen: Date;
    deviceId?: string;
    emergencyContact?: string;
  }>;
  itinerary: Array<{
    id: string;
    location: {
      name: string;
      lat: number;
      lng: number;
    };
    scheduledTime: Date;
    duration: number; // minutes
    status: 'pending' | 'current' | 'completed' | 'skipped';
  }>;
  safetySettings: {
    maxSeparationDistance: number; // meters
    checkInInterval: number; // minutes
    emergencyTimeout: number; // minutes
    geofenceRadius: number; // meters
    allowedDeviationTime: number; // minutes
  };
  currentLocation: {
    lat: number;
    lng: number;
    radius: number;
    name: string;
  };
  alerts: GroupAlert[];
  createdAt: Date;
  lastUpdate: Date;
  isActive: boolean;
}

export interface GroupAlert {
  id: string;
  groupId: string;
  type: 'member_missing' | 'group_separated' | 'geofence_breach' | 'schedule_deviation' | 'emergency' | 'device_offline';
  severity: 'low' | 'medium' | 'high' | 'critical';
  memberId?: string;
  memberName?: string;
  description: string;
  location?: {
    lat: number;
    lng: number;
    accuracy: number;
  };
  timestamp: Date;
  status: 'active' | 'acknowledged' | 'resolved' | 'false_alarm';
  resolvedAt?: Date;
  resolvedBy?: string;
  actions: Array<{
    type: 'notification' | 'patrol_dispatch' | 'call_member' | 'update_itinerary';
    timestamp: Date;
    status: 'pending' | 'completed' | 'failed';
    details?: string;
  }>;
}

export interface ProximityCheck {
  groupId: string;
  timestamp: Date;
  centerPoint: {
    lat: number;
    lng: number;
  };
  memberDistances: Array<{
    memberId: string;
    distance: number;
    isWithinRange: boolean;
  }>;
  groupCohesion: number; // 0-1 score
  separatedMembers: string[];
}

export interface GeofenceViolation {
  groupId: string;
  memberId: string;
  memberName: string;
  location: {
    lat: number;
    lng: number;
  };
  expectedLocation: {
    name: string;
    lat: number;
    lng: number;
    radius: number;
  };
  distance: number;
  timestamp: Date;
  duration: number; // minutes outside geofence
}

export class GroupMonitoringSystem {
  private groups: Map<string, TouristGroup> = new Map();
  private proximityChecks: ProximityCheck[] = [];
  private geofenceViolations: GeofenceViolation[] = [];
  private alertCallbacks: Array<(alert: GroupAlert) => void> = [];
  private groupCallbacks: Array<(groups: TouristGroup[]) => void> = [];
  private monitoringInterval: NodeJS.Timeout | null = null;
  private isMonitoring: boolean = false;

  constructor() {
    this.loadMockGroups();
    this.startMonitoring();
  }

  private loadMockGroups() {
    const mockGroups: TouristGroup[] = [
      {
        id: 'group-001',
        name: 'Delhi Heritage Tour - Batch A',
        leader: {
          id: 'leader-001',
          name: 'Rajesh Gupta',
          phone: '+91-9876543210',
          email: 'rajesh.gupta@email.com'
        },
        members: [
          {
            id: 'member-001',
            name: 'Rajesh Gupta',
            phone: '+91-9876543210',
            email: 'rajesh.gupta@email.com',
            role: 'leader',
            location: {
              lat: 28.6139,
              lng: 77.2090,
              accuracy: 5,
              timestamp: new Date()
            },
            status: 'present',
            lastSeen: new Date(),
            deviceId: 'device-001'
          },
          {
            id: 'member-002',
            name: 'Priya Sharma',
            phone: '+91-9876543211',
            email: 'priya.sharma@email.com',
            role: 'member',
            location: {
              lat: 28.6141,
              lng: 77.2092,
              accuracy: 8,
              timestamp: new Date()
            },
            status: 'present',
            lastSeen: new Date(),
            deviceId: 'device-002'
          },
          {
            id: 'member-003',
            name: 'Amit Kumar',
            phone: '+91-9876543212',
            role: 'member',
            location: {
              lat: 28.6135,
              lng: 77.2088,
              accuracy: 12,
              timestamp: new Date()
            },
            status: 'present',
            lastSeen: new Date(),
            deviceId: 'device-003'
          },
          {
            id: 'member-004',
            name: 'Sunita Devi',
            phone: '+91-9876543213',
            role: 'member',
            location: {
              lat: 28.6200,
              lng: 77.2150,
              accuracy: 15,
              timestamp: new Date(Date.now() - 600000) // 10 minutes ago
            },
            status: 'separated',
            lastSeen: new Date(Date.now() - 600000),
            deviceId: 'device-004'
          }
        ],
        itinerary: [
          {
            id: 'stop-001',
            location: {
              name: 'India Gate',
              lat: 28.6129,
              lng: 77.2295
            },
            scheduledTime: new Date(Date.now() - 1800000), // 30 minutes ago
            duration: 45,
            status: 'completed'
          },
          {
            id: 'stop-002',
            location: {
              name: 'Red Fort',
              lat: 28.6562,
              lng: 77.2410
            },
            scheduledTime: new Date(Date.now() + 1800000), // 30 minutes from now
            duration: 60,
            status: 'pending'
          }
        ],
        safetySettings: {
          maxSeparationDistance: 100,
          checkInInterval: 5,
          emergencyTimeout: 15,
          geofenceRadius: 200,
          allowedDeviationTime: 10
        },
        currentLocation: {
          lat: 28.6139,
          lng: 77.2090,
          radius: 50,
          name: 'India Gate Area'
        },
        alerts: [],
        createdAt: new Date(Date.now() - 7200000), // 2 hours ago
        lastUpdate: new Date(),
        isActive: true
      },
      {
        id: 'group-002',
        name: 'Golden Triangle Tour - Group B',
        leader: {
          id: 'leader-002',
          name: 'Michael Johnson',
          phone: '+1-555-123-4567',
          email: 'michael.johnson@email.com'
        },
        members: [
          {
            id: 'member-005',
            name: 'Michael Johnson',
            phone: '+1-555-123-4567',
            email: 'michael.johnson@email.com',
            role: 'leader',
            location: {
              lat: 28.6304,
              lng: 77.2177,
              accuracy: 3,
              timestamp: new Date()
            },
            status: 'present',
            lastSeen: new Date(),
            deviceId: 'device-005'
          },
          {
            id: 'member-006',
            name: 'Sarah Wilson',
            phone: '+1-555-123-4568',
            role: 'member',
            location: {
              lat: 28.6306,
              lng: 77.2179,
              accuracy: 5,
              timestamp: new Date()
            },
            status: 'present',
            lastSeen: new Date(),
            deviceId: 'device-006'
          },
          {
            id: 'member-007',
            name: 'David Brown',
            phone: '+1-555-123-4569',
            role: 'member',
            location: {
              lat: 28.6302,
              lng: 77.2175,
              accuracy: 7,
              timestamp: new Date()
            },
            status: 'present',
            lastSeen: new Date(),
            deviceId: 'device-007'
          }
        ],
        itinerary: [
          {
            id: 'stop-003',
            location: {
              name: 'Connaught Place',
              lat: 28.6304,
              lng: 77.2177
            },
            scheduledTime: new Date(),
            duration: 90,
            status: 'current'
          }
        ],
        safetySettings: {
          maxSeparationDistance: 150,
          checkInInterval: 10,
          emergencyTimeout: 20,
          geofenceRadius: 300,
          allowedDeviationTime: 15
        },
        currentLocation: {
          lat: 28.6304,
          lng: 77.2177,
          radius: 100,
          name: 'Connaught Place'
        },
        alerts: [],
        createdAt: new Date(Date.now() - 3600000), // 1 hour ago
        lastUpdate: new Date(),
        isActive: true
      }
    ];

    mockGroups.forEach(group => {
      this.groups.set(group.id, group);
    });
  }

  public startMonitoring() {
    if (this.isMonitoring) return;

    this.isMonitoring = true;
    this.monitoringInterval = setInterval(() => {
      this.performMonitoringCycle();
    }, 30000); // Check every 30 seconds

    console.log('Group monitoring started');
  }

  public stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
    this.isMonitoring = false;
    console.log('Group monitoring stopped');
  }

  private performMonitoringCycle() {
    const activeGroups = Array.from(this.groups.values()).filter(g => g.isActive);
    
    for (const group of activeGroups) {
      this.checkGroupProximity(group);
      this.checkGeofenceViolations(group);
      this.checkScheduleAdherence(group);
      this.checkMemberStatus(group);
      this.updateGroupLocation(group);
    }
  }

  private checkGroupProximity(group: TouristGroup) {
    const presentMembers = group.members.filter(m => m.status === 'present' || m.status === 'separated');
    if (presentMembers.length < 2) return;

    // Calculate group center
    const centerLat = presentMembers.reduce((sum, m) => sum + m.location.lat, 0) / presentMembers.length;
    const centerLng = presentMembers.reduce((sum, m) => sum + m.location.lng, 0) / presentMembers.length;

    const memberDistances = presentMembers.map(member => {
      const distance = this.calculateDistance(
        centerLat, centerLng,
        member.location.lat, member.location.lng
      );
      
      return {
        memberId: member.id,
        distance,
        isWithinRange: distance <= group.safetySettings.maxSeparationDistance
      };
    });

    const separatedMembers = memberDistances
      .filter(md => !md.isWithinRange)
      .map(md => md.memberId);

    // Update member status
    for (const member of group.members) {
      if (separatedMembers.includes(member.id) && member.status === 'present') {
        member.status = 'separated';
        this.createAlert(group, {
          type: 'member_missing',
          severity: 'medium',
          memberId: member.id,
          memberName: member.name,
          description: `${member.name} has separated from the group`,
          location: member.location
        });
      } else if (!separatedMembers.includes(member.id) && member.status === 'separated') {
        member.status = 'present';
        this.resolveGroupAlert(group, 'member_missing', member.id);
      }
    }

    // Calculate group cohesion score
    const withinRange = memberDistances.filter(md => md.isWithinRange).length;
    const groupCohesion = withinRange / memberDistances.length;

    const proximityCheck: ProximityCheck = {
      groupId: group.id,
      timestamp: new Date(),
      centerPoint: { lat: centerLat, lng: centerLng },
      memberDistances,
      groupCohesion,
      separatedMembers
    };

    this.proximityChecks.push(proximityCheck);
    
    // Keep only last 100 checks
    this.proximityChecks = this.proximityChecks.slice(-100);

    // Alert if group cohesion is very low
    if (groupCohesion < 0.5 && separatedMembers.length > 1) {
      this.createAlert(group, {
        type: 'group_separated',
        severity: 'high',
        description: `Group cohesion is low (${Math.round(groupCohesion * 100)}%). Multiple members separated.`,
        location: { lat: centerLat, lng: centerLng, accuracy: 50 }
      });
    }
  }

  private checkGeofenceViolations(group: TouristGroup) {
    const currentStop = group.itinerary.find(stop => stop.status === 'current');
    if (!currentStop) return;

    for (const member of group.members) {
      if (member.status === 'offline' || member.status === 'emergency') continue;

      const distance = this.calculateDistance(
        currentStop.location.lat, currentStop.location.lng,
        member.location.lat, member.location.lng
      );

      if (distance > group.safetySettings.geofenceRadius) {
        // Check if this is a new violation or ongoing
        const existingViolation = this.geofenceViolations.find(
          v => v.groupId === group.id && v.memberId === member.id && 
          Date.now() - v.timestamp.getTime() < 300000 // Within last 5 minutes
        );

        if (!existingViolation) {
          const violation: GeofenceViolation = {
            groupId: group.id,
            memberId: member.id,
            memberName: member.name,
            location: { lat: member.location.lat, lng: member.location.lng },
            expectedLocation: {
              name: currentStop.location.name,
              lat: currentStop.location.lat,
              lng: currentStop.location.lng,
              radius: group.safetySettings.geofenceRadius
            },
            distance,
            timestamp: new Date(),
            duration: 0
          };

          this.geofenceViolations.push(violation);

          this.createAlert(group, {
            type: 'geofence_breach',
            severity: distance > group.safetySettings.geofenceRadius * 2 ? 'high' : 'medium',
            memberId: member.id,
            memberName: member.name,
            description: `${member.name} is ${Math.round(distance)}m away from ${currentStop.location.name}`,
            location: member.location
          });
        }
      }
    }
  }

  private checkScheduleAdherence(group: TouristGroup) {
    const now = new Date();
    
    for (const stop of group.itinerary) {
      const scheduledEnd = new Date(stop.scheduledTime.getTime() + stop.duration * 60000);
      const allowedDelay = group.safetySettings.allowedDeviationTime * 60000;

      if (stop.status === 'current' && now.getTime() > scheduledEnd.getTime() + allowedDelay) {
        this.createAlert(group, {
          type: 'schedule_deviation',
          severity: 'low',
          description: `Group is running ${Math.round((now.getTime() - scheduledEnd.getTime()) / 60000)} minutes behind schedule at ${stop.location.name}`,
          location: {
            lat: stop.location.lat,
            lng: stop.location.lng,
            accuracy: 50
          }
        });
      }
    }
  }

  private checkMemberStatus(group: TouristGroup) {
    const now = new Date();
    const timeoutMs = group.safetySettings.emergencyTimeout * 60000;

    for (const member of group.members) {
      const timeSinceLastSeen = now.getTime() - member.lastSeen.getTime();

      if (timeSinceLastSeen > timeoutMs && member.status !== 'offline' && member.status !== 'emergency') {
        member.status = 'missing';
        
        this.createAlert(group, {
          type: 'member_missing',
          severity: 'high',
          memberId: member.id,
          memberName: member.name,
          description: `${member.name} has not been seen for ${Math.round(timeSinceLastSeen / 60000)} minutes`,
          location: member.location
        });
      }

      // Check for device offline
      if (member.deviceId && timeSinceLastSeen > 120000) { // 2 minutes
        this.createAlert(group, {
          type: 'device_offline',
          severity: 'medium',
          memberId: member.id,
          memberName: member.name,
          description: `${member.name}'s device appears to be offline`,
          location: member.location
        });
      }
    }
  }

  private updateGroupLocation(group: TouristGroup) {
    const presentMembers = group.members.filter(m => m.status === 'present');
    if (presentMembers.length === 0) return;

    // Calculate new group center
    const centerLat = presentMembers.reduce((sum, m) => sum + m.location.lat, 0) / presentMembers.length;
    const centerLng = presentMembers.reduce((sum, m) => sum + m.location.lng, 0) / presentMembers.length;

    // Calculate group spread
    const distances = presentMembers.map(m => 
      this.calculateDistance(centerLat, centerLng, m.location.lat, m.location.lng)
    );
    const maxDistance = Math.max(...distances);

    group.currentLocation = {
      lat: centerLat,
      lng: centerLng,
      radius: Math.max(maxDistance, 25), // Minimum 25m radius
      name: group.currentLocation.name
    };

    group.lastUpdate = new Date();
  }

  private createAlert(group: TouristGroup, alertData: Omit<GroupAlert, 'id' | 'groupId' | 'timestamp' | 'status' | 'actions'>) {
    // Check if similar alert already exists
    const existingAlert = group.alerts.find(alert => 
      alert.type === alertData.type && 
      alert.memberId === alertData.memberId &&
      alert.status === 'active'
    );

    if (existingAlert) return; // Don't create duplicate alerts

    const alert: GroupAlert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      groupId: group.id,
      timestamp: new Date(),
      status: 'active',
      actions: [],
      ...alertData
    };

    group.alerts.push(alert);

    // Trigger automatic actions based on severity
    if (alert.severity === 'critical' || alert.severity === 'high') {
      alert.actions.push({
        type: 'patrol_dispatch',
        timestamp: new Date(),
        status: 'pending'
      });
    }

    if (alert.type === 'member_missing' && alert.severity === 'high') {
      alert.actions.push({
        type: 'call_member',
        timestamp: new Date(),
        status: 'pending',
        details: alertData.memberName
      });
    }

    // Notify callbacks
    this.alertCallbacks.forEach(callback => callback(alert));
    
    console.log(`Alert created for group ${group.name}: ${alert.description}`);
  }

  private resolveGroupAlert(group: TouristGroup, type: GroupAlert['type'], memberId?: string) {
    const alert = group.alerts.find(a => 
      a.type === type && 
      a.status === 'active' && 
      (!memberId || a.memberId === memberId)
    );

    if (alert) {
      alert.status = 'resolved';
      alert.resolvedAt = new Date();
      console.log(`Alert resolved for group ${group.name}: ${alert.description}`);
    }
  }

  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371000; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  public createGroup(groupData: Omit<TouristGroup, 'id' | 'alerts' | 'createdAt' | 'lastUpdate'>): string {
    const groupId = `group-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const group: TouristGroup = {
      id: groupId,
      alerts: [],
      createdAt: new Date(),
      lastUpdate: new Date(),
      ...groupData
    };

    this.groups.set(groupId, group);
    this.notifyGroupUpdate();
    
    console.log(`New group created: ${group.name}`);
    return groupId;
  }

  public updateMemberLocation(groupId: string, memberId: string, location: {
    lat: number;
    lng: number;
    accuracy: number;
  }) {
    const group = this.groups.get(groupId);
    if (!group) return false;

    const member = group.members.find(m => m.id === memberId);
    if (!member) return false;

    member.location = {
      ...location,
      timestamp: new Date()
    };
    member.lastSeen = new Date();

    // Update status if member was missing
    if (member.status === 'missing' || member.status === 'separated') {
      member.status = 'present';
    }

    group.lastUpdate = new Date();
    this.notifyGroupUpdate();
    
    return true;
  }

  public addMemberToGroup(groupId: string, member: Omit<TouristGroup['members'][0], 'status' | 'lastSeen'>) {
    const group = this.groups.get(groupId);
    if (!group) return false;

    const newMember: TouristGroup['members'][0] = {
      ...member,
      status: 'present',
      lastSeen: new Date()
    };

    group.members.push(newMember);
    group.lastUpdate = new Date();
    this.notifyGroupUpdate();
    
    return true;
  }

  public removeMemberFromGroup(groupId: string, memberId: string) {
    const group = this.groups.get(groupId);
    if (!group) return false;

    group.members = group.members.filter(m => m.id !== memberId);
    group.lastUpdate = new Date();
    this.notifyGroupUpdate();
    
    return true;
  }

  public updateGroupItinerary(groupId: string, itinerary: TouristGroup['itinerary']) {
    const group = this.groups.get(groupId);
    if (!group) return false;

    group.itinerary = itinerary;
    group.lastUpdate = new Date();
    this.notifyGroupUpdate();
    
    return true;
  }

  public acknowledgeAlert(alertId: string, acknowledgedBy: string) {
    for (const group of this.groups.values()) {
      const alert = group.alerts.find(a => a.id === alertId);
      if (alert) {
        alert.status = 'acknowledged';
        alert.resolvedBy = acknowledgedBy;
        console.log(`Alert acknowledged: ${alert.description}`);
        return true;
      }
    }
    return false;
  }

  public resolveAlert(alertId: string, resolvedBy: string) {
    for (const group of this.groups.values()) {
      const alert = group.alerts.find(a => a.id === alertId);
      if (alert) {
        alert.status = 'resolved';
        alert.resolvedAt = new Date();
        alert.resolvedBy = resolvedBy;
        console.log(`Alert resolved: ${alert.description}`);
        return true;
      }
    }
    return false;
  }

  public getGroups(): TouristGroup[] {
    return Array.from(this.groups.values());
  }

  public getActiveGroups(): TouristGroup[] {
    return Array.from(this.groups.values()).filter(g => g.isActive);
  }

  public getGroupById(id: string): TouristGroup | undefined {
    return this.groups.get(id);
  }

  public getActiveAlerts(): GroupAlert[] {
    const alerts: GroupAlert[] = [];
    for (const group of this.groups.values()) {
      alerts.push(...group.alerts.filter(a => a.status === 'active'));
    }
    return alerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  public getGroupStats() {
    const groups = this.getGroups();
    const activeGroups = this.getActiveGroups();
    const totalMembers = groups.reduce((sum, g) => sum + g.members.length, 0);
    const presentMembers = groups.reduce((sum, g) => 
      sum + g.members.filter(m => m.status === 'present').length, 0
    );
    const missingMembers = groups.reduce((sum, g) => 
      sum + g.members.filter(m => m.status === 'missing' || m.status === 'separated').length, 0
    );
    const activeAlerts = this.getActiveAlerts().length;

    return {
      totalGroups: groups.length,
      activeGroups: activeGroups.length,
      totalMembers,
      presentMembers,
      missingMembers,
      activeAlerts,
      averageGroupSize: totalMembers / Math.max(groups.length, 1),
      groupCohesionAverage: this.calculateAverageGroupCohesion()
    };
  }

  private calculateAverageGroupCohesion(): number {
    const recentChecks = this.proximityChecks.filter(
      check => Date.now() - check.timestamp.getTime() < 300000 // Last 5 minutes
    );

    if (recentChecks.length === 0) return 0;

    const totalCohesion = recentChecks.reduce((sum, check) => sum + check.groupCohesion, 0);
    return totalCohesion / recentChecks.length;
  }

  public getProximityHistory(groupId: string, hours: number = 1): ProximityCheck[] {
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
    return this.proximityChecks.filter(
      check => check.groupId === groupId && check.timestamp > cutoff
    );
  }

  public getGeofenceViolations(groupId?: string): GeofenceViolation[] {
    if (groupId) {
      return this.geofenceViolations.filter(v => v.groupId === groupId);
    }
    return this.geofenceViolations;
  }

  public onAlert(callback: (alert: GroupAlert) => void) {
    this.alertCallbacks.push(callback);
  }

  public onGroupUpdate(callback: (groups: TouristGroup[]) => void) {
    this.groupCallbacks.push(callback);
  }

  private notifyGroupUpdate() {
    const groups = this.getGroups();
    this.groupCallbacks.forEach(callback => callback(groups));
  }

  public deactivateGroup(groupId: string) {
    const group = this.groups.get(groupId);
    if (group) {
      group.isActive = false;
      group.lastUpdate = new Date();
      this.notifyGroupUpdate();
      console.log(`Group deactivated: ${group.name}`);
    }
  }

  public reactivateGroup(groupId: string) {
    const group = this.groups.get(groupId);
    if (group) {
      group.isActive = true;
      group.lastUpdate = new Date();
      this.notifyGroupUpdate();
      console.log(`Group reactivated: ${group.name}`);
    }
  }
}

// Singleton instance
export const groupMonitor = new GroupMonitoringSystem();
