export interface IoTDevice {
  id: string;
  name: string;
  type: 'smartwatch' | 'fitness_band' | 'medical_sensor' | 'emergency_button' | 'smart_clothing' | 'implant';
  brand: string;
  model: string;
  userId: string;
  status: 'active' | 'inactive' | 'low_battery' | 'offline' | 'error';
  batteryLevel: number; // 0-100
  lastSync: Date;
  location?: {
    lat: number;
    lng: number;
    accuracy: number;
  };
  capabilities: Array<{
    sensor: 'heart_rate' | 'blood_pressure' | 'temperature' | 'spo2' | 'stress' | 'fall_detection' | 'gps' | 'accelerometer' | 'gyroscope';
    accuracy: 'low' | 'medium' | 'high' | 'medical_grade';
    samplingRate: number; // Hz
  }>;
  configuration: {
    alertThresholds: {
      heartRateMin: number;
      heartRateMax: number;
      temperatureMin: number;
      temperatureMax: number;
      stressLevel: number;
      inactivityMinutes: number;
    };
    emergencyContacts: string[];
    autoAlert: boolean;
    dataRetention: number; // days
  };
}

export interface HealthMetrics {
  id: string;
  deviceId: string;
  userId: string;
  timestamp: Date;
  metrics: {
    heartRate?: number; // BPM
    bloodPressure?: {
      systolic: number;
      diastolic: number;
    };
    bodyTemperature?: number; // Celsius
    oxygenSaturation?: number; // %
    stressLevel?: number; // 0-100
    activityLevel?: number; // 0-100
    sleepQuality?: number; // 0-100
    steps?: number;
    caloriesBurned?: number;
  };
  location?: {
    lat: number;
    lng: number;
    accuracy: number;
  };
  anomalies: Array<{
    type: 'heart_rate_high' | 'heart_rate_low' | 'temperature_high' | 'blood_pressure_high' | 'stress_high' | 'fall_detected' | 'inactivity';
    severity: 'low' | 'medium' | 'high' | 'critical';
    value: number;
    threshold: number;
    description: string;
  }>;
  riskScore: number; // 0-100
}

export interface HealthAlert {
  id: string;
  deviceId: string;
  userId: string;
  userName: string;
  type: 'medical_emergency' | 'health_anomaly' | 'device_malfunction' | 'battery_low' | 'fall_detected' | 'panic_button';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  metrics: HealthMetrics;
  location?: {
    lat: number;
    lng: number;
    accuracy: number;
    address?: string;
  };
  timestamp: Date;
  status: 'active' | 'acknowledged' | 'resolved' | 'false_alarm';
  responseTime?: number; // seconds
  resolvedBy?: string;
  resolvedAt?: Date;
  actions: Array<{
    type: 'emergency_call' | 'medical_dispatch' | 'contact_emergency' | 'send_notification' | 'escalate';
    timestamp: Date;
    status: 'pending' | 'completed' | 'failed';
    details?: string;
  }>;
}

export interface HealthProfile {
  userId: string;
  medicalHistory: {
    conditions: Array<{
      condition: string;
      severity: 'mild' | 'moderate' | 'severe';
      medications: string[];
      lastUpdate: Date;
    }>;
    allergies: string[];
    emergencyContacts: Array<{
      name: string;
      phone: string;
      relationship: string;
      isPrimary: boolean;
    }>;
    bloodType: string;
    age: number;
    weight: number; // kg
    height: number; // cm
  };
  baselineMetrics: {
    restingHeartRate: number;
    normalBloodPressure: { systolic: number; diastolic: number };
    normalTemperature: number;
    activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  };
  riskFactors: Array<{
    factor: 'age' | 'medical_condition' | 'medication' | 'lifestyle' | 'travel_stress';
    level: 'low' | 'medium' | 'high';
    description: string;
  }>;
  preferences: {
    alertSensitivity: 'low' | 'medium' | 'high';
    privacyLevel: 'basic' | 'standard' | 'strict';
    dataSharing: boolean;
    emergencyAutoCall: boolean;
  };
}

export class IoTHealthMonitoringSystem {
  private devices: Map<string, IoTDevice> = new Map();
  private healthMetrics: HealthMetrics[] = [];
  private healthAlerts: HealthAlert[] = [];
  private healthProfiles: Map<string, HealthProfile> = new Map();
  private alertCallbacks: Array<(alert: HealthAlert) => void> = [];
  private metricsCallbacks: Array<(metrics: HealthMetrics) => void> = [];
  private monitoringInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.loadMockData();
    this.startMonitoring();
  }

  private loadMockData() {
    // Mock IoT devices
    const mockDevices: IoTDevice[] = [
      {
        id: 'device-health-001',
        name: 'Tourist Safety Band #1',
        type: 'fitness_band',
        brand: 'SafeTravel',
        model: 'ST-2024',
        userId: 'tourist-123',
        status: 'active',
        batteryLevel: 85,
        lastSync: new Date(),
        location: { lat: 28.6139, lng: 77.2090, accuracy: 5 },
        capabilities: [
          { sensor: 'heart_rate', accuracy: 'high', samplingRate: 1 },
          { sensor: 'temperature', accuracy: 'medium', samplingRate: 0.1 },
          { sensor: 'stress', accuracy: 'medium', samplingRate: 0.5 },
          { sensor: 'fall_detection', accuracy: 'high', samplingRate: 10 },
          { sensor: 'gps', accuracy: 'high', samplingRate: 0.1 }
        ],
        configuration: {
          alertThresholds: {
            heartRateMin: 50,
            heartRateMax: 120,
            temperatureMin: 36.0,
            temperatureMax: 38.0,
            stressLevel: 80,
            inactivityMinutes: 60
          },
          emergencyContacts: ['+1-555-987-6543'],
          autoAlert: true,
          dataRetention: 30
        }
      },
      {
        id: 'device-health-002',
        name: 'Medical Alert Watch',
        type: 'smartwatch',
        brand: 'HealthGuard',
        model: 'HG-Pro',
        userId: 'tourist-456',
        status: 'active',
        batteryLevel: 92,
        lastSync: new Date(),
        capabilities: [
          { sensor: 'heart_rate', accuracy: 'medical_grade', samplingRate: 1 },
          { sensor: 'blood_pressure', accuracy: 'medical_grade', samplingRate: 0.05 },
          { sensor: 'spo2', accuracy: 'medical_grade', samplingRate: 0.1 },
          { sensor: 'temperature', accuracy: 'high', samplingRate: 0.1 }
        ],
        configuration: {
          alertThresholds: {
            heartRateMin: 45,
            heartRateMax: 100,
            temperatureMin: 35.5,
            temperatureMax: 37.8,
            stressLevel: 70,
            inactivityMinutes: 45
          },
          emergencyContacts: ['+44-20-1234-5678'],
          autoAlert: true,
          dataRetention: 90
        }
      }
    ];

    mockDevices.forEach(device => {
      this.devices.set(device.id, device);
    });

    // Mock health profiles
    const mockProfiles: HealthProfile[] = [
      {
        userId: 'tourist-123',
        medicalHistory: {
          conditions: [
            {
              condition: 'Hypertension',
              severity: 'mild',
              medications: ['Lisinopril'],
              lastUpdate: new Date('2024-01-01')
            }
          ],
          allergies: ['Penicillin'],
          emergencyContacts: [
            { name: 'Jane Smith', phone: '+1-555-987-6543', relationship: 'Spouse', isPrimary: true }
          ],
          bloodType: 'O+',
          age: 32,
          weight: 75,
          height: 175
        },
        baselineMetrics: {
          restingHeartRate: 65,
          normalBloodPressure: { systolic: 125, diastolic: 80 },
          normalTemperature: 36.8,
          activityLevel: 'moderate'
        },
        riskFactors: [
          { factor: 'medical_condition', level: 'low', description: 'Mild hypertension under control' },
          { factor: 'travel_stress', level: 'medium', description: 'International travel stress' }
        ],
        preferences: {
          alertSensitivity: 'medium',
          privacyLevel: 'standard',
          dataSharing: true,
          emergencyAutoCall: true
        }
      }
    ];

    mockProfiles.forEach(profile => {
      this.healthProfiles.set(profile.userId, profile);
    });
  }

  private startMonitoring() {
    // Only start monitoring on the client side
    if (typeof window !== 'undefined') {
      this.monitoringInterval = setInterval(() => {
        this.collectHealthData();
        this.analyzeHealthMetrics();
      }, 30000); // Every 30 seconds

      console.log('IoT Health Monitoring started');
    }
  }

  public stopMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
    console.log('IoT Health Monitoring stopped');
  }

  private collectHealthData() {
    for (const device of this.devices.values()) {
      if (device.status === 'active') {
        this.simulateDataCollection(device);
      }
    }
  }

  private simulateDataCollection(device: IoTDevice) {
    const profile = this.healthProfiles.get(device.userId);
    const baseMetrics = profile?.baselineMetrics;

    // Simulate realistic health data with some variation
    const metrics: HealthMetrics = {
      id: `metrics-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      deviceId: device.id,
      userId: device.userId,
      timestamp: new Date(),
      metrics: {},
      location: device.location,
      anomalies: [],
      riskScore: 0
    };

    // Generate heart rate data
    if (device.capabilities.some(c => c.sensor === 'heart_rate')) {
      const baseHR = baseMetrics?.restingHeartRate || 70;
      const variation = (Math.random() - 0.5) * 20; // ±10 BPM variation
      metrics.metrics.heartRate = Math.round(baseHR + variation);
    }

    // Generate temperature data
    if (device.capabilities.some(c => c.sensor === 'temperature')) {
      const baseTemp = baseMetrics?.normalTemperature || 36.8;
      const variation = (Math.random() - 0.5) * 1.0; // ±0.5°C variation
      metrics.metrics.bodyTemperature = Math.round((baseTemp + variation) * 10) / 10;
    }

    // Generate blood pressure data
    if (device.capabilities.some(c => c.sensor === 'blood_pressure')) {
      const baseBP = baseMetrics?.normalBloodPressure || { systolic: 120, diastolic: 80 };
      metrics.metrics.bloodPressure = {
        systolic: baseBP.systolic + Math.round((Math.random() - 0.5) * 20),
        diastolic: baseBP.diastolic + Math.round((Math.random() - 0.5) * 15)
      };
    }

    // Generate other metrics
    if (device.capabilities.some(c => c.sensor === 'spo2')) {
      metrics.metrics.oxygenSaturation = 95 + Math.round(Math.random() * 5);
    }

    metrics.metrics.stressLevel = Math.round(Math.random() * 100);
    metrics.metrics.activityLevel = Math.round(Math.random() * 100);
    metrics.metrics.steps = Math.round(Math.random() * 1000);

    // Analyze for anomalies
    this.detectAnomalies(metrics, device);

    // Calculate risk score
    metrics.riskScore = this.calculateRiskScore(metrics, profile);

    // Store metrics
    this.healthMetrics.push(metrics);
    
    // Keep only last 1000 metrics per device
    this.healthMetrics = this.healthMetrics
      .filter(m => m.deviceId === device.id)
      .slice(-1000)
      .concat(this.healthMetrics.filter(m => m.deviceId !== device.id));

    // Notify callbacks
    this.metricsCallbacks.forEach(callback => callback(metrics));

    // Update device sync time
    device.lastSync = new Date();
  }

  private detectAnomalies(metrics: HealthMetrics, device: IoTDevice) {
    const thresholds = device.configuration.alertThresholds;

    // Heart rate anomalies
    if (metrics.metrics.heartRate) {
      if (metrics.metrics.heartRate > thresholds.heartRateMax) {
        metrics.anomalies.push({
          type: 'heart_rate_high',
          severity: metrics.metrics.heartRate > thresholds.heartRateMax + 20 ? 'critical' : 'high',
          value: metrics.metrics.heartRate,
          threshold: thresholds.heartRateMax,
          description: `Heart rate ${metrics.metrics.heartRate} BPM exceeds maximum threshold`
        });
      } else if (metrics.metrics.heartRate < thresholds.heartRateMin) {
        metrics.anomalies.push({
          type: 'heart_rate_low',
          severity: metrics.metrics.heartRate < thresholds.heartRateMin - 10 ? 'critical' : 'high',
          value: metrics.metrics.heartRate,
          threshold: thresholds.heartRateMin,
          description: `Heart rate ${metrics.metrics.heartRate} BPM below minimum threshold`
        });
      }
    }

    // Temperature anomalies
    if (metrics.metrics.bodyTemperature) {
      if (metrics.metrics.bodyTemperature > thresholds.temperatureMax) {
        metrics.anomalies.push({
          type: 'temperature_high',
          severity: metrics.metrics.bodyTemperature > 39.0 ? 'critical' : 'high',
          value: metrics.metrics.bodyTemperature,
          threshold: thresholds.temperatureMax,
          description: `Body temperature ${metrics.metrics.bodyTemperature}°C indicates fever`
        });
      }
    }

    // Blood pressure anomalies
    if (metrics.metrics.bloodPressure) {
      const { systolic, diastolic } = metrics.metrics.bloodPressure;
      if (systolic > 140 || diastolic > 90) {
        metrics.anomalies.push({
          type: 'blood_pressure_high',
          severity: systolic > 160 || diastolic > 100 ? 'critical' : 'high',
          value: systolic,
          threshold: 140,
          description: `Blood pressure ${systolic}/${diastolic} mmHg indicates hypertension`
        });
      }
    }

    // Stress level anomalies
    if (metrics.metrics.stressLevel && metrics.metrics.stressLevel > thresholds.stressLevel) {
      metrics.anomalies.push({
        type: 'stress_high',
        severity: metrics.metrics.stressLevel > 90 ? 'critical' : 'medium',
        value: metrics.metrics.stressLevel,
        threshold: thresholds.stressLevel,
        description: `High stress level detected: ${metrics.metrics.stressLevel}%`
      });
    }
  }

  private calculateRiskScore(metrics: HealthMetrics, profile?: HealthProfile): number {
    let riskScore = 0;

    // Base risk from anomalies
    metrics.anomalies.forEach(anomaly => {
      switch (anomaly.severity) {
        case 'critical': riskScore += 40; break;
        case 'high': riskScore += 25; break;
        case 'medium': riskScore += 15; break;
        case 'low': riskScore += 5; break;
      }
    });

    // Risk factors from profile
    if (profile) {
      profile.riskFactors.forEach(factor => {
        switch (factor.level) {
          case 'high': riskScore += 15; break;
          case 'medium': riskScore += 10; break;
          case 'low': riskScore += 5; break;
        }
      });
    }

    return Math.min(riskScore, 100);
  }

  private analyzeHealthMetrics() {
    // Check for patterns and create alerts
    for (const device of this.devices.values()) {
      const recentMetrics = this.getRecentMetrics(device.id, 5); // Last 5 readings
      
      if (recentMetrics.length > 0) {
        const latestMetrics = recentMetrics[0];
        
        // Check for critical anomalies
        const criticalAnomalies = latestMetrics.anomalies.filter(a => a.severity === 'critical');
        if (criticalAnomalies.length > 0) {
          this.createHealthAlert(device, latestMetrics, 'medical_emergency', 'critical');
        }

        // Check for high risk score
        if (latestMetrics.riskScore > 70) {
          this.createHealthAlert(device, latestMetrics, 'health_anomaly', 'high');
        }

        // Check for device issues
        if (device.batteryLevel < 20) {
          this.createHealthAlert(device, latestMetrics, 'battery_low', 'medium');
        }
      }
    }
  }

  private createHealthAlert(device: IoTDevice, metrics: HealthMetrics, type: HealthAlert['type'], severity: HealthAlert['severity']) {
    // Check if similar alert already exists
    const existingAlert = this.healthAlerts.find(alert => 
      alert.deviceId === device.id && 
      alert.type === type && 
      alert.status === 'active' &&
      Date.now() - alert.timestamp.getTime() < 300000 // Within last 5 minutes
    );

    if (existingAlert) return; // Don't create duplicate alerts

    const alertId = `health-alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const alert: HealthAlert = {
      id: alertId,
      deviceId: device.id,
      userId: device.userId,
      userName: 'Tourist User', // In real implementation, fetch from user database
      type,
      severity,
      title: this.generateAlertTitle(type, severity),
      description: this.generateAlertDescription(type, metrics),
      metrics,
      location: metrics.location,
      timestamp: new Date(),
      status: 'active',
      actions: []
    };

    this.healthAlerts.push(alert);

    // Trigger automatic actions based on severity
    if (severity === 'critical') {
      this.triggerEmergencyResponse(alert);
    } else if (severity === 'high') {
      this.triggerHighPriorityResponse(alert);
    }

    // Notify callbacks
    this.alertCallbacks.forEach(callback => callback(alert));
    
    console.log(`Health alert created: ${alert.title} for user ${device.userId}`);
  }

  private generateAlertTitle(type: HealthAlert['type'], severity: HealthAlert['severity']): string {
    const titles = {
      medical_emergency: 'Medical Emergency Detected',
      health_anomaly: 'Health Anomaly Detected',
      device_malfunction: 'Device Malfunction',
      battery_low: 'Low Battery Warning',
      fall_detected: 'Fall Detected',
      panic_button: 'Panic Button Activated'
    };

    return `${severity.toUpperCase()}: ${titles[type]}`;
  }

  private generateAlertDescription(type: HealthAlert['type'], metrics: HealthMetrics): string {
    if (metrics.anomalies.length > 0) {
      return metrics.anomalies.map(a => a.description).join('; ');
    }
    
    return `Health monitoring alert triggered for ${type.replace('_', ' ')}`;
  }

  private async triggerEmergencyResponse(alert: HealthAlert) {
    alert.actions.push({
      type: 'emergency_call',
      timestamp: new Date(),
      status: 'pending'
    });

    alert.actions.push({
      type: 'medical_dispatch',
      timestamp: new Date(),
      status: 'pending'
    });

    // In real implementation, integrate with emergency services
    console.log(`Emergency response triggered for alert: ${alert.id}`);
  }

  private async triggerHighPriorityResponse(alert: HealthAlert) {
    alert.actions.push({
      type: 'contact_emergency',
      timestamp: new Date(),
      status: 'pending'
    });

    alert.actions.push({
      type: 'send_notification',
      timestamp: new Date(),
      status: 'pending'
    });

    console.log(`High priority response triggered for alert: ${alert.id}`);
  }

  public getDevices(): IoTDevice[] {
    return Array.from(this.devices.values());
  }

  public getActiveDevices(): IoTDevice[] {
    return Array.from(this.devices.values()).filter(d => d.status === 'active');
  }

  public getRecentMetrics(deviceId: string, count: number = 10): HealthMetrics[] {
    return this.healthMetrics
      .filter(m => m.deviceId === deviceId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, count);
  }

  public getHealthAlerts(): HealthAlert[] {
    return this.healthAlerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  public getActiveAlerts(): HealthAlert[] {
    return this.healthAlerts.filter(a => a.status === 'active');
  }

  public acknowledgeAlert(alertId: string, acknowledgedBy: string): boolean {
    const alert = this.healthAlerts.find(a => a.id === alertId);
    if (!alert) return false;

    alert.status = 'acknowledged';
    alert.responseTime = (Date.now() - alert.timestamp.getTime()) / 1000;
    
    console.log(`Health alert acknowledged: ${alertId}`);
    return true;
  }

  public resolveAlert(alertId: string, resolvedBy: string): boolean {
    const alert = this.healthAlerts.find(a => a.id === alertId);
    if (!alert) return false;

    alert.status = 'resolved';
    alert.resolvedBy = resolvedBy;
    alert.resolvedAt = new Date();
    
    console.log(`Health alert resolved: ${alertId}`);
    return true;
  }

  public getHealthStats() {
    const devices = this.getDevices();
    const alerts = this.getHealthAlerts();
    const activeAlerts = this.getActiveAlerts();

    return {
      totalDevices: devices.length,
      activeDevices: devices.filter(d => d.status === 'active').length,
      lowBatteryDevices: devices.filter(d => d.batteryLevel < 20).length,
      offlineDevices: devices.filter(d => d.status === 'offline').length,
      totalAlerts: alerts.length,
      activeAlerts: activeAlerts.length,
      criticalAlerts: activeAlerts.filter(a => a.severity === 'critical').length,
      averageRiskScore: this.calculateAverageRiskScore(),
      dataPoints: this.healthMetrics.length
    };
  }

  private calculateAverageRiskScore(): number {
    const recentMetrics = this.healthMetrics.filter(
      m => Date.now() - m.timestamp.getTime() < 3600000 // Last hour
    );
    
    if (recentMetrics.length === 0) return 0;
    
    const totalRisk = recentMetrics.reduce((sum, m) => sum + m.riskScore, 0);
    return Math.round(totalRisk / recentMetrics.length);
  }

  public onAlert(callback: (alert: HealthAlert) => void) {
    this.alertCallbacks.push(callback);
  }

  public onMetrics(callback: (metrics: HealthMetrics) => void) {
    this.metricsCallbacks.push(callback);
  }

  public registerDevice(deviceData: Omit<IoTDevice, 'id' | 'lastSync'>): string {
    const deviceId = `device-health-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const device: IoTDevice = {
      id: deviceId,
      lastSync: new Date(),
      ...deviceData
    };

    this.devices.set(deviceId, device);
    console.log(`IoT device registered: ${device.name}`);
    
    return deviceId;
  }

  public updateDeviceStatus(deviceId: string, status: IoTDevice['status']): boolean {
    const device = this.devices.get(deviceId);
    if (!device) return false;

    device.status = status;
    device.lastSync = new Date();
    
    return true;
  }
}

// Singleton instance
export const iotHealthMonitor = new IoTHealthMonitoringSystem();
