// import { Twilio } from 'twilio'; // Commented out for initial setup

// Mock Twilio for initial setup
class MockTwilio {
  messages = {
    create: async (options: any) => {
      console.log('Mock SMS sent:', options);
      return {
        sid: `SM${Math.random().toString(36).substr(2, 32)}`,
        status: 'sent',
        to: options.to,
        from: options.from,
        body: options.body
      };
    }
  };
}

export interface OfflineMap {
  id: string;
  name: string;
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  zoomLevels: number[];
  downloadSize: number; // MB
  lastUpdated: Date;
  isDownloaded: boolean;
  downloadProgress?: number;
}

export interface BluetoothDevice {
  id: string;
  name: string;
  type: 'tourist_band' | 'patrol_device' | 'emergency_beacon' | 'volunteer_device';
  location?: {
    lat: number;
    lng: number;
    accuracy: number;
  };
  batteryLevel: number;
  lastSeen: Date;
  isConnected: boolean;
  capabilities: string[];
  userId?: string;
}

export interface OfflineAlert {
  id: string;
  type: 'sos' | 'medical' | 'lost' | 'battery_low' | 'device_disconnected';
  priority: 'low' | 'medium' | 'high' | 'critical';
  location?: {
    lat: number;
    lng: number;
    accuracy: number;
  };
  timestamp: Date;
  deviceId: string;
  message: string;
  deliveryMethods: Array<'sms' | 'bluetooth' | 'mesh' | 'satellite'>;
  deliveryStatus: Record<string, 'pending' | 'sent' | 'delivered' | 'failed'>;
  retryCount: number;
}

export interface MeshNode {
  id: string;
  deviceId: string;
  location: {
    lat: number;
    lng: number;
  };
  signalStrength: number;
  connectedNodes: string[];
  lastUpdate: Date;
  isGateway: boolean; // Has internet connection
}

export class OfflineSafetySystem {
  private twilioClient: MockTwilio | null = null;
  private offlineMaps: Map<string, OfflineMap> = new Map();
  private bluetoothDevices: Map<string, BluetoothDevice> = new Map();
  private offlineAlerts: OfflineAlert[] = [];
  private meshNetwork: Map<string, MeshNode> = new Map();
  private isOnline: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true;
  private emergencyContacts: string[] = [];
  private alertCallbacks: Array<(alert: OfflineAlert) => void> = [];

  constructor(twilioConfig?: { accountSid: string; authToken: string; fromNumber: string }) {
    if (twilioConfig) {
      this.initializeTwilio(twilioConfig);
    }
    
    this.initializeOfflineMaps();
    this.initializeBluetoothScanning();
    this.setupNetworkMonitoring();
    this.startMeshNetworking();
  }

  private initializeTwilio(config: { accountSid: string; authToken: string; fromNumber: string }) {
    try {
      this.twilioClient = new MockTwilio();
      console.log('Twilio SMS service initialized (mock mode)');
    } catch (error) {
      console.error('Failed to initialize Twilio:', error);
    }
  }

  private initializeOfflineMaps() {
    // Mock offline map data - in production, integrate with HERE Maps SDK or similar
    const maps: OfflineMap[] = [
      {
        id: 'delhi-central',
        name: 'Delhi Central Tourist Area',
        bounds: {
          north: 28.6700,
          south: 28.5800,
          east: 77.2800,
          west: 77.1800
        },
        zoomLevels: [10, 11, 12, 13, 14, 15, 16],
        downloadSize: 45.2,
        lastUpdated: new Date('2024-01-15'),
        isDownloaded: true
      },
      {
        id: 'agra-monuments',
        name: 'Agra Historical Monuments',
        bounds: {
          north: 27.2000,
          south: 27.1500,
          east: 78.0500,
          west: 78.0000
        },
        zoomLevels: [12, 13, 14, 15, 16, 17],
        downloadSize: 28.7,
        lastUpdated: new Date('2024-01-10'),
        isDownloaded: false
      },
      {
        id: 'jaipur-city',
        name: 'Jaipur Pink City',
        bounds: {
          north: 26.9500,
          south: 26.8500,
          east: 75.8500,
          west: 75.7500
        },
        zoomLevels: [11, 12, 13, 14, 15, 16],
        downloadSize: 52.1,
        lastUpdated: new Date('2024-01-20'),
        isDownloaded: false
      }
    ];

    maps.forEach(map => {
      this.offlineMaps.set(map.id, map);
    });
  }

  private initializeBluetoothScanning() {
    // Mock Bluetooth devices - in production, use Web Bluetooth API
    const mockDevices: BluetoothDevice[] = [
      {
        id: 'bt-001',
        name: 'Tourist Safety Band #1',
        type: 'tourist_band',
        location: { lat: 28.6139, lng: 77.2090, accuracy: 5 },
        batteryLevel: 85,
        lastSeen: new Date(),
        isConnected: true,
        capabilities: ['heart_rate', 'gps', 'sos_button', 'vibration'],
        userId: 'tourist-123'
      },
      {
        id: 'bt-002',
        name: 'Patrol Device Alpha-1',
        type: 'patrol_device',
        location: { lat: 28.6129, lng: 77.2295, accuracy: 3 },
        batteryLevel: 92,
        lastSeen: new Date(),
        isConnected: true,
        capabilities: ['gps', 'radio', 'emergency_beacon', 'mesh_relay'],
        userId: 'officer-001'
      },
      {
        id: 'bt-003',
        name: 'Emergency Beacon Station-5',
        type: 'emergency_beacon',
        location: { lat: 28.6200, lng: 77.2100, accuracy: 1 },
        batteryLevel: 78,
        lastSeen: new Date(),
        isConnected: false,
        capabilities: ['emergency_alert', 'mesh_relay', 'location_broadcast']
      }
    ];

    mockDevices.forEach(device => {
      this.bluetoothDevices.set(device.id, device);
    });

    // Start scanning for devices
    this.startBluetoothScanning();
  }

  private startBluetoothScanning() {
    // In a real implementation, use Web Bluetooth API
    setInterval(() => {
      this.scanForBluetoothDevices();
    }, 10000); // Scan every 10 seconds
  }

  private async scanForBluetoothDevices() {
    try {
      // Mock scanning - in production, use navigator.bluetooth.requestDevice()
      console.log('Scanning for Bluetooth devices...');
      
      // Simulate finding new devices occasionally
      if (Math.random() < 0.1) {
        const newDevice: BluetoothDevice = {
          id: `bt-${Date.now()}`,
          name: `Tourist Band #${Math.floor(Math.random() * 1000)}`,
          type: 'tourist_band',
          batteryLevel: 60 + Math.random() * 40,
          lastSeen: new Date(),
          isConnected: false,
          capabilities: ['heart_rate', 'gps', 'sos_button']
        };
        
        this.bluetoothDevices.set(newDevice.id, newDevice);
        console.log(`Found new device: ${newDevice.name}`);
      }
    } catch (error) {
      console.error('Bluetooth scanning failed:', error);
    }
  }

  private setupNetworkMonitoring() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      console.log('Network connection restored');
      this.syncPendingAlerts();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      console.log('Network connection lost - switching to offline mode');
      this.activateOfflineMode();
    });
  }

  private activateOfflineMode() {
    console.log('Offline mode activated');
    
    // Switch to offline maps
    this.enableOfflineMaps();
    
    // Increase Bluetooth scanning frequency
    this.increaseMeshNetworkActivity();
    
    // Prepare SMS fallback
    this.prepareSMSFallback();
  }

  private enableOfflineMaps() {
    const downloadedMaps = Array.from(this.offlineMaps.values())
      .filter(map => map.isDownloaded);
    
    console.log(`${downloadedMaps.length} offline maps available`);
  }

  private increaseMeshNetworkActivity() {
    // Increase mesh network communication frequency
    console.log('Increasing mesh network activity for offline communication');
  }

  private prepareSMSFallback() {
    console.log('SMS fallback prepared for emergency alerts');
  }

  private startMeshNetworking() {
    // Initialize mesh network nodes
    const mockNodes: MeshNode[] = [
      {
        id: 'node-001',
        deviceId: 'bt-001',
        location: { lat: 28.6139, lng: 77.2090 },
        signalStrength: 85,
        connectedNodes: ['node-002'],
        lastUpdate: new Date(),
        isGateway: false
      },
      {
        id: 'node-002',
        deviceId: 'bt-002',
        location: { lat: 28.6129, lng: 77.2295 },
        signalStrength: 92,
        connectedNodes: ['node-001', 'node-003'],
        lastUpdate: new Date(),
        isGateway: true // Patrol device with internet
      },
      {
        id: 'node-003',
        deviceId: 'bt-003',
        location: { lat: 28.6200, lng: 77.2100 },
        signalStrength: 78,
        connectedNodes: ['node-002'],
        lastUpdate: new Date(),
        isGateway: false
      }
    ];

    mockNodes.forEach(node => {
      this.meshNetwork.set(node.id, node);
    });
  }

  public async sendEmergencyAlert(alert: {
    type: OfflineAlert['type'];
    priority: OfflineAlert['priority'];
    location?: { lat: number; lng: number; accuracy: number };
    message: string;
    deviceId: string;
  }): Promise<string> {
    const alertId = `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const offlineAlert: OfflineAlert = {
      id: alertId,
      ...alert,
      timestamp: new Date(),
      deliveryMethods: this.determineDeliveryMethods(),
      deliveryStatus: {},
      retryCount: 0
    };

    this.offlineAlerts.push(offlineAlert);

    // Try multiple delivery methods
    await this.deliverAlert(offlineAlert);

    // Notify callbacks
    this.alertCallbacks.forEach(callback => callback(offlineAlert));

    return alertId;
  }

  private determineDeliveryMethods(): Array<'sms' | 'bluetooth' | 'mesh' | 'satellite'> {
    const methods: Array<'sms' | 'bluetooth' | 'mesh' | 'satellite'> = [];

    if (this.isOnline && this.twilioClient) {
      methods.push('sms');
    }

    if (this.bluetoothDevices.size > 0) {
      methods.push('bluetooth');
    }

    if (this.meshNetwork.size > 0) {
      methods.push('mesh');
    }

    // Add satellite as last resort for critical alerts
    methods.push('satellite');

    return methods;
  }

  private async deliverAlert(alert: OfflineAlert) {
    for (const method of alert.deliveryMethods) {
      try {
        alert.deliveryStatus[method] = 'pending';
        
        switch (method) {
          case 'sms':
            await this.sendSMSAlert(alert);
            break;
          case 'bluetooth':
            await this.sendBluetoothAlert(alert);
            break;
          case 'mesh':
            await this.sendMeshAlert(alert);
            break;
          case 'satellite':
            await this.sendSatelliteAlert(alert);
            break;
        }
        
        alert.deliveryStatus[method] = 'sent';
      } catch (error) {
        console.error(`Failed to send alert via ${method}:`, error);
        alert.deliveryStatus[method] = 'failed';
      }
    }
  }

  private async sendSMSAlert(alert: OfflineAlert) {
    if (!this.twilioClient || this.emergencyContacts.length === 0) {
      throw new Error('SMS service not available');
    }

    const message = this.formatSMSMessage(alert);
    
    for (const contact of this.emergencyContacts) {
      try {
        await this.twilioClient.messages.create({
          body: message,
          from: '+1234567890', // Your Twilio number
          to: contact
        });
        
        console.log(`SMS sent to ${contact}`);
      } catch (error) {
        console.error(`Failed to send SMS to ${contact}:`, error);
      }
    }
  }

  private formatSMSMessage(alert: OfflineAlert): string {
    let message = `🚨 EMERGENCY ALERT\n`;
    message += `Type: ${alert.type.toUpperCase()}\n`;
    message += `Priority: ${alert.priority.toUpperCase()}\n`;
    message += `Time: ${alert.timestamp.toLocaleString()}\n`;
    message += `Message: ${alert.message}\n`;
    
    if (alert.location) {
      message += `Location: ${alert.location.lat.toFixed(6)}, ${alert.location.lng.toFixed(6)}\n`;
      message += `Maps: https://maps.google.com/?q=${alert.location.lat},${alert.location.lng}`;
    }
    
    return message;
  }

  private async sendBluetoothAlert(alert: OfflineAlert) {
    const connectedDevices = Array.from(this.bluetoothDevices.values())
      .filter(device => device.isConnected);
    
    if (connectedDevices.length === 0) {
      throw new Error('No connected Bluetooth devices');
    }

    const alertData = JSON.stringify({
      id: alert.id,
      type: alert.type,
      priority: alert.priority,
      message: alert.message,
      location: alert.location,
      timestamp: alert.timestamp
    });

    for (const device of connectedDevices) {
      try {
        // In a real implementation, send data via Bluetooth
        console.log(`Sending alert to Bluetooth device: ${device.name}`);
        // await device.writeCharacteristic(alertData);
      } catch (error) {
        console.error(`Failed to send Bluetooth alert to ${device.name}:`, error);
      }
    }
  }

  private async sendMeshAlert(alert: OfflineAlert) {
    const gatewayNodes = Array.from(this.meshNetwork.values())
      .filter(node => node.isGateway);
    
    if (gatewayNodes.length === 0) {
      // Try to route through mesh network to find a gateway
      await this.routeThroughMesh(alert);
    } else {
      // Send directly to gateway nodes
      for (const gateway of gatewayNodes) {
        try {
          console.log(`Sending mesh alert via gateway: ${gateway.id}`);
          // In a real implementation, send via mesh protocol
        } catch (error) {
          console.error(`Failed to send mesh alert via ${gateway.id}:`, error);
        }
      }
    }
  }

  private async routeThroughMesh(alert: OfflineAlert) {
    // Implement mesh routing algorithm to find path to gateway
    console.log('Routing alert through mesh network...');
    
    // Simplified routing - in production, use proper mesh routing protocols
    const nodes = Array.from(this.meshNetwork.values());
    for (const node of nodes) {
      if (node.connectedNodes.length > 0) {
        console.log(`Relaying alert through node: ${node.id}`);
        // Forward to connected nodes
      }
    }
  }

  private async sendSatelliteAlert(alert: OfflineAlert) {
    // In a real implementation, integrate with satellite communication services
    console.log('Sending alert via satellite communication...');
    
    // Mock satellite communication
    setTimeout(() => {
      console.log('Satellite alert sent successfully');
    }, 5000);
  }

  public async downloadOfflineMap(mapId: string): Promise<boolean> {
    const map = this.offlineMaps.get(mapId);
    if (!map || map.isDownloaded) {
      return false;
    }

    try {
      console.log(`Starting download of map: ${map.name}`);
      
      // Simulate download progress
      map.downloadProgress = 0;
      const interval = setInterval(() => {
        if (map.downloadProgress! < 100) {
          map.downloadProgress! += Math.random() * 10;
          if (map.downloadProgress! > 100) map.downloadProgress = 100;
        } else {
          clearInterval(interval);
          map.isDownloaded = true;
          map.downloadProgress = undefined;
          console.log(`Map download completed: ${map.name}`);
        }
      }, 500);

      return true;
    } catch (error) {
      console.error(`Failed to download map ${mapId}:`, error);
      return false;
    }
  }

  public getOfflineMaps(): OfflineMap[] {
    return Array.from(this.offlineMaps.values());
  }

  public getDownloadedMaps(): OfflineMap[] {
    return Array.from(this.offlineMaps.values()).filter(map => map.isDownloaded);
  }

  public getBluetoothDevices(): BluetoothDevice[] {
    return Array.from(this.bluetoothDevices.values());
  }

  public getConnectedDevices(): BluetoothDevice[] {
    return Array.from(this.bluetoothDevices.values()).filter(device => device.isConnected);
  }

  public getMeshNetwork(): MeshNode[] {
    return Array.from(this.meshNetwork.values());
  }

  public getOfflineAlerts(): OfflineAlert[] {
    return this.offlineAlerts;
  }

  public setEmergencyContacts(contacts: string[]) {
    this.emergencyContacts = contacts;
  }

  public getEmergencyContacts(): string[] {
    return this.emergencyContacts;
  }

  public isOfflineMode(): boolean {
    return !this.isOnline;
  }

  public getSystemStatus() {
    return {
      isOnline: this.isOnline,
      offlineMapsAvailable: this.getDownloadedMaps().length,
      connectedDevices: this.getConnectedDevices().length,
      meshNodes: this.meshNetwork.size,
      activeGateways: Array.from(this.meshNetwork.values()).filter(n => n.isGateway).length,
      pendingAlerts: this.offlineAlerts.filter(a => 
        Object.values(a.deliveryStatus).some(status => status === 'pending')
      ).length,
      emergencyContacts: this.emergencyContacts.length
    };
  }

  private async syncPendingAlerts() {
    const pendingAlerts = this.offlineAlerts.filter(alert =>
      Object.values(alert.deliveryStatus).some(status => status === 'pending' || status === 'failed')
    );

    for (const alert of pendingAlerts) {
      if (alert.retryCount < 3) {
        alert.retryCount++;
        await this.deliverAlert(alert);
      }
    }
  }

  public onAlert(callback: (alert: OfflineAlert) => void) {
    this.alertCallbacks.push(callback);
  }

  public async connectBluetoothDevice(deviceId: string): Promise<boolean> {
    try {
      // In a real implementation, use Web Bluetooth API
      const device = this.bluetoothDevices.get(deviceId);
      if (device) {
        device.isConnected = true;
        device.lastSeen = new Date();
        console.log(`Connected to Bluetooth device: ${device.name}`);
        return true;
      }
      return false;
    } catch (error) {
      console.error(`Failed to connect to device ${deviceId}:`, error);
      return false;
    }
  }

  public disconnectBluetoothDevice(deviceId: string): boolean {
    const device = this.bluetoothDevices.get(deviceId);
    if (device) {
      device.isConnected = false;
      console.log(`Disconnected from Bluetooth device: ${device.name}`);
      return true;
    }
    return false;
  }
}

// Singleton instance
export const offlineSafety = new OfflineSafetySystem();
