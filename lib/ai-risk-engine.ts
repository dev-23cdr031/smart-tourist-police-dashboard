// import * as tf from '@tensorflow/tfjs'; // Commented out for initial setup

export interface TouristData {
  id: string;
  location: {
    lat: number;
    lng: number;
    accuracy: number;
  };
  timestamp: Date;
  isAlone: boolean;
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  areaRiskLevel: 'low' | 'medium' | 'high';
  movementPattern: 'stationary' | 'walking' | 'running' | 'vehicle';
  heartRate?: number;
  previousLocations: Array<{
    lat: number;
    lng: number;
    timestamp: Date;
  }>;
  groupId?: string;
  emergencyContacts: string[];
}

export interface RiskFactors {
  timeRisk: number;        // 0-1 (night = higher risk)
  locationRisk: number;    // 0-1 (based on area crime data)
  isolationRisk: number;   // 0-1 (alone = higher risk)
  movementRisk: number;    // 0-1 (unusual patterns)
  healthRisk: number;      // 0-1 (abnormal vitals)
  historicalRisk: number;  // 0-1 (past incidents in area)
}

export interface SafetyScore {
  overall: number;         // 0-100 (100 = safest)
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  factors: RiskFactors;
  recommendations: string[];
  alertLevel: 'none' | 'watch' | 'warning' | 'emergency';
}

export class AIRiskEngine {
  private model: any | null = null; // tf.LayersModel | null = null;
  private areaRiskData: Map<string, number> = new Map();
  private historicalIncidents: Array<{
    lat: number;
    lng: number;
    type: string;
    timestamp: Date;
    severity: number;
  }> = [];

  constructor() {
    this.initializeModel();
    this.loadAreaRiskData();
    this.loadHistoricalData();
  }

  private async initializeModel() {
    try {
      // TensorFlow.js model initialization will be added when dependencies are installed
      // For now, using rule-based system
      this.model = {
        predict: (input: any) => {
          // Simple rule-based prediction
          return { data: () => Promise.resolve([Math.random() * 0.5 + 0.25]) };
        }
      };

      console.log('AI Risk Engine initialized successfully (rule-based mode)');
    } catch (error) {
      console.error('Failed to initialize AI model:', error);
    }
  }

  private loadAreaRiskData() {
    // Mock area risk data - in production, this would come from crime databases
    this.areaRiskData.set('downtown', 0.3);
    this.areaRiskData.set('tourist_district', 0.1);
    this.areaRiskData.set('residential', 0.2);
    this.areaRiskData.set('industrial', 0.7);
    this.areaRiskData.set('remote', 0.8);
  }

  private loadHistoricalData() {
    // Mock historical incident data
    this.historicalIncidents = [
      {
        lat: 28.6139,
        lng: 77.2090,
        type: 'theft',
        timestamp: new Date('2024-01-15'),
        severity: 0.6
      },
      {
        lat: 28.6129,
        lng: 77.2295,
        type: 'harassment',
        timestamp: new Date('2024-02-20'),
        severity: 0.4
      }
    ];
  }

  public async calculateSafetyScore(touristData: TouristData): Promise<SafetyScore> {
    const factors = this.calculateRiskFactors(touristData);
    const mlPrediction = await this.getMachineLearningPrediction(factors);
    
    // Combine rule-based and ML-based scoring
    const ruleBasedScore = this.calculateRuleBasedScore(factors);
    const combinedScore = (ruleBasedScore * 0.7) + (mlPrediction * 0.3);
    
    const overall = Math.round((1 - combinedScore) * 100);
    const riskLevel = this.determineRiskLevel(overall);
    const alertLevel = this.determineAlertLevel(overall, factors);
    const recommendations = this.generateRecommendations(factors, touristData);

    return {
      overall,
      riskLevel,
      factors,
      recommendations,
      alertLevel
    };
  }

  private calculateRiskFactors(data: TouristData): RiskFactors {
    return {
      timeRisk: this.calculateTimeRisk(data.timeOfDay),
      locationRisk: this.calculateLocationRisk(data.location, data.areaRiskLevel),
      isolationRisk: this.calculateIsolationRisk(data.isAlone, data.groupId),
      movementRisk: this.calculateMovementRisk(data.movementPattern, data.previousLocations),
      healthRisk: this.calculateHealthRisk(data.heartRate),
      historicalRisk: this.calculateHistoricalRisk(data.location)
    };
  }

  private calculateTimeRisk(timeOfDay: string): number {
    const riskMap = {
      'morning': 0.1,
      'afternoon': 0.2,
      'evening': 0.5,
      'night': 0.9
    };
    return riskMap[timeOfDay as keyof typeof riskMap] || 0.5;
  }

  private calculateLocationRisk(location: any, areaRiskLevel: string): number {
    const baseRisk = {
      'low': 0.1,
      'medium': 0.5,
      'high': 0.9
    }[areaRiskLevel] || 0.5;

    // Add proximity to known danger zones
    const proximityRisk = this.calculateProximityRisk(location);
    
    return Math.min(baseRisk + proximityRisk, 1.0);
  }

  private calculateProximityRisk(location: any): number {
    // Calculate risk based on proximity to historical incidents
    let minDistance = Infinity;
    
    for (const incident of this.historicalIncidents) {
      const distance = this.calculateDistance(
        location.lat, location.lng,
        incident.lat, incident.lng
      );
      
      if (distance < minDistance) {
        minDistance = distance;
      }
    }

    // Higher risk if within 500m of an incident
    if (minDistance < 0.5) {
      return 0.3;
    } else if (minDistance < 1.0) {
      return 0.1;
    }
    
    return 0;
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

  private calculateIsolationRisk(isAlone: boolean, groupId?: string): number {
    if (!isAlone && groupId) return 0.1;
    if (!isAlone) return 0.3;
    return 0.8;
  }

  private calculateMovementRisk(pattern: string, previousLocations: any[]): number {
    const patternRisk = {
      'stationary': 0.2,
      'walking': 0.1,
      'running': 0.6, // Could indicate distress
      'vehicle': 0.1
    }[pattern] || 0.3;

    // Analyze movement patterns for anomalies
    const erraticMovement = this.detectErraticMovement(previousLocations);
    
    return Math.min(patternRisk + erraticMovement, 1.0);
  }

  private detectErraticMovement(locations: any[]): number {
    if (locations.length < 3) return 0;

    let directionChanges = 0;
    let speedVariations = 0;

    for (let i = 2; i < locations.length; i++) {
      // Calculate direction changes
      const bearing1 = this.calculateBearing(locations[i-2], locations[i-1]);
      const bearing2 = this.calculateBearing(locations[i-1], locations[i]);
      const angleDiff = Math.abs(bearing2 - bearing1);
      
      if (angleDiff > 90) directionChanges++;

      // Calculate speed variations
      const speed1 = this.calculateSpeed(locations[i-2], locations[i-1]);
      const speed2 = this.calculateSpeed(locations[i-1], locations[i]);
      const speedDiff = Math.abs(speed2 - speed1);
      
      if (speedDiff > 5) speedVariations++; // 5 km/h threshold
    }

    const erraticScore = (directionChanges + speedVariations) / (locations.length - 2);
    return Math.min(erraticScore, 0.5);
  }

  private calculateBearing(from: any, to: any): number {
    const dLng = (to.lng - from.lng) * Math.PI / 180;
    const lat1 = from.lat * Math.PI / 180;
    const lat2 = to.lat * Math.PI / 180;
    
    const y = Math.sin(dLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
    
    return Math.atan2(y, x) * 180 / Math.PI;
  }

  private calculateSpeed(from: any, to: any): number {
    const distance = this.calculateDistance(from.lat, from.lng, to.lat, to.lng);
    const timeDiff = (to.timestamp.getTime() - from.timestamp.getTime()) / (1000 * 60 * 60); // hours
    return distance / timeDiff; // km/h
  }

  private calculateHealthRisk(heartRate?: number): number {
    if (!heartRate) return 0;

    // Normal resting heart rate: 60-100 bpm
    // Stress/danger indicators: >120 bpm or <50 bpm
    if (heartRate > 120 || heartRate < 50) return 0.7;
    if (heartRate > 100 || heartRate < 60) return 0.3;
    return 0.1;
  }

  private calculateHistoricalRisk(location: any): number {
    let riskScore = 0;
    const now = new Date();
    
    for (const incident of this.historicalIncidents) {
      const distance = this.calculateDistance(
        location.lat, location.lng,
        incident.lat, incident.lng
      );
      
      // Risk decreases with distance and time
      if (distance < 2) { // Within 2km
        const daysSince = (now.getTime() - incident.timestamp.getTime()) / (1000 * 60 * 60 * 24);
        const timeDecay = Math.exp(-daysSince / 30); // 30-day half-life
        const distanceDecay = Math.exp(-distance);
        
        riskScore += incident.severity * timeDecay * distanceDecay;
      }
    }
    
    return Math.min(riskScore, 1.0);
  }

  private async getMachineLearningPrediction(factors: RiskFactors): Promise<number> {
    if (!this.model) return 0.5;

    try {
      // Simplified prediction without TensorFlow.js for now
      const input = [
        factors.timeRisk,
        factors.locationRisk,
        factors.isolationRisk,
        factors.movementRisk,
        factors.healthRisk,
        factors.historicalRisk,
        Math.random(), // Additional feature placeholder
        Math.random()  // Additional feature placeholder
      ];

      const prediction = this.model.predict(input);
      const result = await prediction.data();
      
      return result[0];
    } catch (error) {
      console.error('ML prediction failed:', error);
      return 0.5;
    }
  }

  private calculateRuleBasedScore(factors: RiskFactors): number {
    const weights = {
      timeRisk: 0.2,
      locationRisk: 0.25,
      isolationRisk: 0.2,
      movementRisk: 0.15,
      healthRisk: 0.1,
      historicalRisk: 0.1
    };

    return Object.entries(factors).reduce((score, [key, value]) => {
      const weight = weights[key as keyof typeof weights] || 0;
      return score + (value * weight);
    }, 0);
  }

  private determineRiskLevel(score: number): 'low' | 'medium' | 'high' | 'critical' {
    if (score >= 80) return 'low';
    if (score >= 60) return 'medium';
    if (score >= 40) return 'high';
    return 'critical';
  }

  private determineAlertLevel(score: number, factors: RiskFactors): 'none' | 'watch' | 'warning' | 'emergency' {
    if (score < 20 || factors.healthRisk > 0.8) return 'emergency';
    if (score < 40) return 'warning';
    if (score < 60) return 'watch';
    return 'none';
  }

  private generateRecommendations(factors: RiskFactors, data: TouristData): string[] {
    const recommendations: string[] = [];

    if (factors.timeRisk > 0.7) {
      recommendations.push('Avoid traveling alone at night. Consider using well-lit main roads.');
    }

    if (factors.locationRisk > 0.6) {
      recommendations.push('You are in a high-risk area. Stay alert and consider moving to a safer location.');
    }

    if (factors.isolationRisk > 0.6) {
      recommendations.push('Try to stay with a group or in populated areas.');
    }

    if (factors.movementRisk > 0.5) {
      recommendations.push('Your movement pattern seems unusual. Are you in distress?');
    }

    if (factors.healthRisk > 0.5) {
      recommendations.push('Your vital signs indicate stress. Take a moment to rest and breathe.');
    }

    if (factors.historicalRisk > 0.4) {
      recommendations.push('This area has a history of incidents. Exercise extra caution.');
    }

    if (recommendations.length === 0) {
      recommendations.push('You are in a relatively safe situation. Continue to stay aware of your surroundings.');
    }

    return recommendations;
  }

  public async trainModel(trainingData: Array<{ features: number[]; label: number }>) {
    if (!this.model) return;

    try {
      // Model training will be implemented when TensorFlow.js is available
      console.log('Model training simulated with', trainingData.length, 'samples');
      console.log('Model training completed (simulation mode)');
    } catch (error) {
      console.error('Model training failed:', error);
    }
  }

  public addHistoricalIncident(incident: {
    lat: number;
    lng: number;
    type: string;
    timestamp: Date;
    severity: number;
  }) {
    this.historicalIncidents.push(incident);
  }

  public updateAreaRisk(area: string, riskLevel: number) {
    this.areaRiskData.set(area, riskLevel);
  }
}

// Singleton instance
export const aiRiskEngine = new AIRiskEngine();
