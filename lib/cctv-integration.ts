export interface CCTVCamera {
  id: string;
  name: string;
  location: {
    lat: number;
    lng: number;
    altitude?: number;
  };
  status: 'online' | 'offline' | 'maintenance' | 'error';
  type: 'fixed' | 'ptz' | 'dome' | 'bullet';
  capabilities: {
    zoom: boolean;
    pan: boolean;
    tilt: boolean;
    nightVision: boolean;
    audioRecording: boolean;
    motionDetection: boolean;
    faceRecognition: boolean;
  };
  streamUrl: string;
  onvifUrl?: string;
  resolution: string;
  frameRate: number;
  lastUpdate: Date;
  coverageRadius: number; // meters
  viewingAngle: number; // degrees
  direction: number; // compass direction
  zone: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export interface CCTVAlert {
  id: string;
  cameraId: string;
  type: 'motion' | 'face_detected' | 'crowd_detected' | 'suspicious_activity' | 'emergency';
  confidence: number;
  timestamp: Date;
  location: {
    lat: number;
    lng: number;
  };
  description: string;
  imageUrl?: string;
  videoClipUrl?: string;
  metadata: Record<string, any>;
}

export interface StreamSession {
  id: string;
  cameraId: string;
  userId: string;
  startTime: Date;
  endTime?: Date;
  purpose: 'monitoring' | 'investigation' | 'emergency_response';
  quality: 'low' | 'medium' | 'high';
}

export class CCTVIntegrationSystem {
  private cameras: Map<string, CCTVCamera> = new Map();
  private activeStreams: Map<string, StreamSession> = new Map();
  private alerts: CCTVAlert[] = [];
  private alertCallbacks: Array<(alert: CCTVAlert) => void> = [];
  private cameraCallbacks: Array<(cameras: CCTVCamera[]) => void> = [];

  constructor() {
    this.loadMockCameras();
    this.startAlertMonitoring();
  }

  private loadMockCameras() {
    const mockCameras: CCTVCamera[] = [
      {
        id: 'cam-001',
        name: 'India Gate - North Entrance',
        location: { lat: 28.6129, lng: 77.2295 },
        status: 'online',
        type: 'ptz',
        capabilities: {
          zoom: true,
          pan: true,
          tilt: true,
          nightVision: true,
          audioRecording: false,
          motionDetection: true,
          faceRecognition: true
        },
        streamUrl: 'rtsp://demo:demo@ipvmdemo.dyndns.org:5541/onvif-media/media.amp?profile=profile_1_h264',
        onvifUrl: 'http://192.168.1.100:80/onvif/device_service',
        resolution: '1920x1080',
        frameRate: 30,
        lastUpdate: new Date(),
        coverageRadius: 200,
        viewingAngle: 120,
        direction: 45,
        zone: 'tourist_district',
        priority: 'high'
      },
      {
        id: 'cam-002',
        name: 'Connaught Place - Central Park',
        location: { lat: 28.6304, lng: 77.2177 },
        status: 'online',
        type: 'dome',
        capabilities: {
          zoom: true,
          pan: true,
          tilt: true,
          nightVision: true,
          audioRecording: true,
          motionDetection: true,
          faceRecognition: false
        },
        streamUrl: 'rtsp://demo:demo@ipvmdemo.dyndns.org:5542/onvif-media/media.amp?profile=profile_1_h264',
        resolution: '1920x1080',
        frameRate: 25,
        lastUpdate: new Date(),
        coverageRadius: 150,
        viewingAngle: 360,
        direction: 0,
        zone: 'commercial',
        priority: 'high'
      },
      {
        id: 'cam-003',
        name: 'Red Fort - Main Gate',
        location: { lat: 28.6562, lng: 77.2410 },
        status: 'online',
        type: 'fixed',
        capabilities: {
          zoom: false,
          pan: false,
          tilt: false,
          nightVision: true,
          audioRecording: false,
          motionDetection: true,
          faceRecognition: true
        },
        streamUrl: 'rtsp://demo:demo@ipvmdemo.dyndns.org:5543/onvif-media/media.amp?profile=profile_1_h264',
        resolution: '1280x720',
        frameRate: 20,
        lastUpdate: new Date(),
        coverageRadius: 100,
        viewingAngle: 90,
        direction: 180,
        zone: 'heritage',
        priority: 'critical'
      },
      {
        id: 'cam-004',
        name: 'Chandni Chowk - Market Area',
        location: { lat: 28.6506, lng: 77.2334 },
        status: 'maintenance',
        type: 'bullet',
        capabilities: {
          zoom: true,
          pan: false,
          tilt: false,
          nightVision: true,
          audioRecording: false,
          motionDetection: true,
          faceRecognition: false
        },
        streamUrl: '',
        resolution: '1920x1080',
        frameRate: 30,
        lastUpdate: new Date(Date.now() - 3600000), // 1 hour ago
        coverageRadius: 80,
        viewingAngle: 60,
        direction: 270,
        zone: 'market',
        priority: 'medium'
      },
      {
        id: 'cam-005',
        name: 'Lotus Temple - Parking Area',
        location: { lat: 28.5535, lng: 77.2588 },
        status: 'online',
        type: 'ptz',
        capabilities: {
          zoom: true,
          pan: true,
          tilt: true,
          nightVision: true,
          audioRecording: true,
          motionDetection: true,
          faceRecognition: true
        },
        streamUrl: 'rtsp://demo:demo@ipvmdemo.dyndns.org:5544/onvif-media/media.amp?profile=profile_1_h264',
        resolution: '2560x1440',
        frameRate: 30,
        lastUpdate: new Date(),
        coverageRadius: 250,
        viewingAngle: 180,
        direction: 90,
        zone: 'religious',
        priority: 'high'
      }
    ];

    mockCameras.forEach(camera => {
      this.cameras.set(camera.id, camera);
    });
  }

  private startAlertMonitoring() {
    // Simulate real-time alerts
    setInterval(() => {
      if (Math.random() < 0.1) { // 10% chance every 30 seconds
        this.generateMockAlert();
      }
    }, 30000);
  }

  private generateMockAlert() {
    const cameras = Array.from(this.cameras.values()).filter(c => c.status === 'online');
    if (cameras.length === 0) return;

    const camera = cameras[Math.floor(Math.random() * cameras.length)];
    const alertTypes = ['motion', 'face_detected', 'crowd_detected', 'suspicious_activity'];
    const type = alertTypes[Math.floor(Math.random() * alertTypes.length)] as CCTVAlert['type'];

    const alert: CCTVAlert = {
      id: `alert-${Date.now()}`,
      cameraId: camera.id,
      type,
      confidence: 0.7 + Math.random() * 0.3,
      timestamp: new Date(),
      location: camera.location,
      description: this.generateAlertDescription(type),
      imageUrl: `https://picsum.photos/640/480?random=${Date.now()}`,
      metadata: {
        cameraName: camera.name,
        zone: camera.zone
      }
    };

    this.alerts.unshift(alert);
    this.alerts = this.alerts.slice(0, 100); // Keep only last 100 alerts

    this.alertCallbacks.forEach(callback => callback(alert));
  }

  private generateAlertDescription(type: CCTVAlert['type']): string {
    const descriptions = {
      motion: 'Motion detected in monitored area',
      face_detected: 'Person identified in camera view',
      crowd_detected: 'Large crowd gathering detected',
      suspicious_activity: 'Unusual behavior pattern detected',
      emergency: 'Emergency situation detected'
    };
    return descriptions[type];
  }

  public getCameras(): CCTVCamera[] {
    return Array.from(this.cameras.values());
  }

  public getCameraById(id: string): CCTVCamera | undefined {
    return this.cameras.get(id);
  }

  public getCamerasInRadius(lat: number, lng: number, radius: number): CCTVCamera[] {
    return Array.from(this.cameras.values()).filter(camera => {
      const distance = this.calculateDistance(lat, lng, camera.location.lat, camera.location.lng);
      return distance <= radius && camera.status === 'online';
    });
  }

  public getCamerasByZone(zone: string): CCTVCamera[] {
    return Array.from(this.cameras.values()).filter(camera => camera.zone === zone);
  }

  public getOnlineCameras(): CCTVCamera[] {
    return Array.from(this.cameras.values()).filter(camera => camera.status === 'online');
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

  public async startStream(cameraId: string, userId: string, purpose: StreamSession['purpose']): Promise<string | null> {
    const camera = this.cameras.get(cameraId);
    if (!camera || camera.status !== 'online') {
      return null;
    }

    const sessionId = `stream-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const session: StreamSession = {
      id: sessionId,
      cameraId,
      userId,
      startTime: new Date(),
      purpose,
      quality: 'high'
    };

    this.activeStreams.set(sessionId, session);

    // In a real implementation, you would:
    // 1. Authenticate the user
    // 2. Check permissions for the camera
    // 3. Start the RTSP/WebRTC stream
    // 4. Return the stream URL or WebRTC connection details

    console.log(`Started stream session ${sessionId} for camera ${cameraId}`);
    return sessionId;
  }

  public stopStream(sessionId: string): boolean {
    const session = this.activeStreams.get(sessionId);
    if (!session) return false;

    session.endTime = new Date();
    this.activeStreams.delete(sessionId);

    console.log(`Stopped stream session ${sessionId}`);
    return true;
  }

  public getActiveStreams(): StreamSession[] {
    return Array.from(this.activeStreams.values());
  }

  public async controlCamera(cameraId: string, command: {
    type: 'pan' | 'tilt' | 'zoom' | 'preset' | 'focus';
    value: number;
    speed?: number;
  }): Promise<boolean> {
    const camera = this.cameras.get(cameraId);
    if (!camera || camera.status !== 'online') {
      return false;
    }

    // Check if camera supports the command
    const { capabilities } = camera;
    if (command.type === 'pan' && !capabilities.pan) return false;
    if (command.type === 'tilt' && !capabilities.tilt) return false;
    if (command.type === 'zoom' && !capabilities.zoom) return false;

    // In a real implementation, you would send ONVIF commands
    // For now, we'll just simulate the command
    console.log(`Camera ${cameraId} - ${command.type}: ${command.value}`);

    // Update camera direction if panning
    if (command.type === 'pan') {
      camera.direction = (camera.direction + command.value) % 360;
      camera.lastUpdate = new Date();
      this.cameras.set(cameraId, camera);
      this.notifyCameraUpdate();
    }

    return true;
  }

  public async getSnapshot(cameraId: string): Promise<string | null> {
    const camera = this.cameras.get(cameraId);
    if (!camera || camera.status !== 'online') {
      return null;
    }

    // In a real implementation, you would capture a frame from the stream
    // For now, we'll return a placeholder image URL
    return `https://picsum.photos/${camera.resolution.replace('x', '/')}?random=${Date.now()}`;
  }

  public getRecentAlerts(limit: number = 50): CCTVAlert[] {
    return this.alerts.slice(0, limit);
  }

  public getAlertsByCamera(cameraId: string, limit: number = 20): CCTVAlert[] {
    return this.alerts
      .filter(alert => alert.cameraId === cameraId)
      .slice(0, limit);
  }

  public getAlertsByType(type: CCTVAlert['type'], limit: number = 20): CCTVAlert[] {
    return this.alerts
      .filter(alert => alert.type === type)
      .slice(0, limit);
  }

  public async searchForPerson(description: {
    timeRange: { start: Date; end: Date };
    location?: { lat: number; lng: number; radius: number };
    features?: {
      gender?: 'male' | 'female';
      ageRange?: { min: number; max: number };
      clothing?: string;
      accessories?: string[];
    };
  }): Promise<Array<{
    cameraId: string;
    timestamp: Date;
    confidence: number;
    imageUrl: string;
  }>> {
    // In a real implementation, this would use AI/ML to search through recorded footage
    // For now, we'll return mock results
    const relevantCameras = this.getOnlineCameras();
    const results = [];

    for (let i = 0; i < Math.min(5, relevantCameras.length); i++) {
      const camera = relevantCameras[i];
      results.push({
        cameraId: camera.id,
        timestamp: new Date(Date.now() - Math.random() * 86400000), // Random time in last 24h
        confidence: 0.6 + Math.random() * 0.4,
        imageUrl: `https://picsum.photos/640/480?random=${Date.now() + i}`
      });
    }

    return results;
  }

  public getCameraStats() {
    const cameras = this.getCameras();
    const online = cameras.filter(c => c.status === 'online').length;
    const offline = cameras.filter(c => c.status === 'offline').length;
    const maintenance = cameras.filter(c => c.status === 'maintenance').length;
    const error = cameras.filter(c => c.status === 'error').length;

    return {
      total: cameras.length,
      online,
      offline,
      maintenance,
      error,
      coverage: this.calculateTotalCoverage(),
      activeStreams: this.activeStreams.size,
      recentAlerts: this.alerts.filter(a => 
        Date.now() - a.timestamp.getTime() < 3600000 // Last hour
      ).length
    };
  }

  private calculateTotalCoverage(): number {
    const onlineCameras = this.getOnlineCameras();
    const totalArea = onlineCameras.reduce((sum, camera) => {
      const radius = camera.coverageRadius / 1000; // Convert to km
      return sum + (Math.PI * radius * radius);
    }, 0);
    return Math.round(totalArea * 100) / 100; // Round to 2 decimal places
  }

  public onAlert(callback: (alert: CCTVAlert) => void) {
    this.alertCallbacks.push(callback);
  }

  public onCameraUpdate(callback: (cameras: CCTVCamera[]) => void) {
    this.cameraCallbacks.push(callback);
  }

  private notifyCameraUpdate() {
    const cameras = this.getCameras();
    this.cameraCallbacks.forEach(callback => callback(cameras));
  }

  public updateCameraStatus(cameraId: string, status: CCTVCamera['status']) {
    const camera = this.cameras.get(cameraId);
    if (camera) {
      camera.status = status;
      camera.lastUpdate = new Date();
      this.cameras.set(cameraId, camera);
      this.notifyCameraUpdate();
    }
  }

  public addCamera(camera: Omit<CCTVCamera, 'lastUpdate'>) {
    const newCamera: CCTVCamera = {
      ...camera,
      lastUpdate: new Date()
    };
    this.cameras.set(camera.id, newCamera);
    this.notifyCameraUpdate();
  }

  public removeCamera(cameraId: string) {
    this.cameras.delete(cameraId);
    this.notifyCameraUpdate();
  }

  // Emergency response integration
  public async getEmergencyCameras(location: { lat: number; lng: number }): Promise<CCTVCamera[]> {
    const nearbyCameras = this.getCamerasInRadius(location.lat, location.lng, 500); // 500m radius
    
    // Sort by priority and distance
    return nearbyCameras.sort((a, b) => {
      const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      
      if (priorityDiff !== 0) return priorityDiff;
      
      // If same priority, sort by distance
      const distanceA = this.calculateDistance(location.lat, location.lng, a.location.lat, a.location.lng);
      const distanceB = this.calculateDistance(location.lat, location.lng, b.location.lat, b.location.lng);
      return distanceA - distanceB;
    });
  }

  public async recordIncident(incidentId: string, cameraIds: string[], duration: number = 300) {
    // In a real implementation, this would trigger recording on specified cameras
    console.log(`Recording incident ${incidentId} on cameras: ${cameraIds.join(', ')} for ${duration} seconds`);
    
    // Return recording session IDs
    return cameraIds.map(cameraId => ({
      cameraId,
      recordingId: `rec-${incidentId}-${cameraId}-${Date.now()}`,
      startTime: new Date(),
      duration
    }));
  }
}

// Singleton instance
export const cctvSystem = new CCTVIntegrationSystem();
