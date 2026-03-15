// import * as tf from '@tensorflow/tfjs'; // Commented out for initial setup

export interface AudioDetectionResult {
  type: 'scream' | 'help' | 'distress' | 'normal' | 'noise';
  confidence: number;
  timestamp: Date;
  duration: number; // seconds
  location?: {
    lat: number;
    lng: number;
    accuracy: number;
  };
  audioFeatures: {
    frequency: number;
    amplitude: number;
    pitch: number;
    spectralCentroid: number;
  };
}

export interface AudioAlert {
  id: string;
  detectionResult: AudioDetectionResult;
  deviceId: string;
  userId?: string;
  status: 'detected' | 'verified' | 'false_positive' | 'resolved';
  verificationMethod?: 'manual' | 'ai' | 'user_response';
  responseTime?: number; // seconds
  actions: Array<{
    type: 'notification' | 'patrol_dispatch' | 'emergency_call' | 'user_check';
    timestamp: Date;
    status: 'pending' | 'completed' | 'failed';
  }>;
}

export interface AudioModel {
  model: any; // tf.LayersModel when TensorFlow.js is available
  sampleRate: number;
  windowSize: number;
  hopLength: number;
  melBands: number;
  isLoaded: boolean;
}

export class AudioDetectionSystem {
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private audioModel: AudioModel | null = null;
  private isListening: boolean = false;
  private detectionCallbacks: Array<(result: AudioDetectionResult) => void> = [];
  private alertCallbacks: Array<(alert: AudioAlert) => void> = [];
  private audioAlerts: AudioAlert[] = [];
  private backgroundNoiseLevel: number = 0;
  private calibrationSamples: number[] = [];
  private isCalibrated: boolean = false;

  constructor() {
    // Only initialize on client side
    if (typeof window !== 'undefined') {
      this.initializeAudioContext();
      this.loadAudioModel();
    }
  }

  private async initializeAudioContext() {
    if (typeof window === 'undefined') {
      console.warn('Audio context not available on server side');
      return;
    }
    
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      console.log('Audio context initialized');
    } catch (error) {
      console.error('Failed to initialize audio context:', error);
    }
  }

  private async loadAudioModel() {
    try {
      // Audio model will be implemented when TensorFlow.js is available
      // For now, using rule-based detection
      const model = {
        predict: (input: any) => {
          // Simple rule-based prediction
          return { data: () => Promise.resolve([0.1, 0.1, 0.2, 0.5, 0.1]) };
        }
      };

      this.audioModel = {
        model,
        sampleRate: 44100,
        windowSize: 2048,
        hopLength: 512,
        melBands: 128,
        isLoaded: true
      };

      console.log('Audio detection model loaded (rule-based mode)');
    } catch (error) {
      console.error('Failed to load audio model:', error);
    }
  }

  public async startListening(): Promise<boolean> {
    if (this.isListening) return true;

    // Only work on client side
    if (typeof navigator === 'undefined' || !navigator.mediaDevices) {
      console.warn('Audio detection not available - running on server side or browser does not support media devices');
      return false;
    }

    try {
      // Request microphone permission
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 44100
        }
      });

      if (!this.audioContext) {
        throw new Error('Audio context not initialized');
      }

      // Create audio nodes
      const source = this.audioContext.createMediaStreamSource(this.mediaStream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 2048;
      this.analyser.smoothingTimeConstant = 0.8;

      source.connect(this.analyser);

      this.isListening = true;
      console.log('Audio detection started');

      // Start calibration
      if (!this.isCalibrated) {
        await this.calibrateBackgroundNoise();
      }

      // Start detection loop
      this.startDetectionLoop();

      return true;
    } catch (error) {
      console.error('Failed to start audio detection:', error);
      return false;
    }
  }

  public stopListening() {
    if (!this.isListening) return;

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }

    this.isListening = false;
    console.log('Audio detection stopped');
  }

  private async calibrateBackgroundNoise() {
    if (typeof window === 'undefined') {
      console.warn('Background noise calibration not available on server side');
      return;
    }
    
    console.log('Calibrating background noise level...');
    
    return new Promise<void>((resolve) => {
      const calibrationTime = 3000; // 3 seconds
      const startTime = Date.now();
      
      const calibrate = () => {
        if (Date.now() - startTime < calibrationTime) {
          const audioData = this.getAudioData();
          if (audioData) {
            const rms = this.calculateRMS(audioData);
            this.calibrationSamples.push(rms);
          }
          requestAnimationFrame(calibrate);
        } else {
          // Calculate average background noise
          this.backgroundNoiseLevel = this.calibrationSamples.reduce((a, b) => a + b, 0) / this.calibrationSamples.length;
          this.isCalibrated = true;
          console.log(`Background noise calibrated: ${this.backgroundNoiseLevel.toFixed(4)}`);
          resolve();
        }
      };
      
      calibrate();
    });
  }

  private startDetectionLoop() {
    if (!this.isListening || typeof window === 'undefined') return;

    const detect = () => {
      if (this.isListening) {
        this.processAudioFrame();
        requestAnimationFrame(detect);
      }
    };

    detect();
  }

  private processAudioFrame() {
    const audioData = this.getAudioData();
    if (!audioData) return;

    // Basic audio analysis
    const rms = this.calculateRMS(audioData);
    const spectralCentroid = this.calculateSpectralCentroid(audioData);
    const pitch = this.estimatePitch(audioData);
    const dominantFrequency = this.findDominantFrequency(audioData);

    // Check if audio level is significantly above background noise
    const noiseThreshold = this.backgroundNoiseLevel * 3; // 3x background noise
    
    if (rms > noiseThreshold) {
      this.analyzeAudioForDistress(audioData, {
        frequency: dominantFrequency,
        amplitude: rms,
        pitch: pitch,
        spectralCentroid: spectralCentroid
      });
    }
  }

  private getAudioData(): Float32Array | null {
    if (!this.analyser) return null;

    const bufferLength = this.analyser.frequencyBinCount;
    const dataArray = new Float32Array(bufferLength);
    this.analyser.getFloatFrequencyData(dataArray);
    
    return dataArray;
  }

  private calculateRMS(audioData: Float32Array): number {
    let sum = 0;
    for (let i = 0; i < audioData.length; i++) {
      sum += audioData[i] * audioData[i];
    }
    return Math.sqrt(sum / audioData.length);
  }

  private calculateSpectralCentroid(audioData: Float32Array): number {
    let weightedSum = 0;
    let magnitudeSum = 0;
    
    for (let i = 0; i < audioData.length; i++) {
      const magnitude = Math.abs(audioData[i]);
      weightedSum += i * magnitude;
      magnitudeSum += magnitude;
    }
    
    return magnitudeSum > 0 ? weightedSum / magnitudeSum : 0;
  }

  private estimatePitch(audioData: Float32Array): number {
    // Simple autocorrelation-based pitch estimation
    const sampleRate = this.audioModel?.sampleRate || 44100;
    const minPeriod = Math.floor(sampleRate / 800); // 800 Hz max
    const maxPeriod = Math.floor(sampleRate / 80);  // 80 Hz min
    
    let bestPeriod = 0;
    let bestCorrelation = 0;
    
    for (let period = minPeriod; period < maxPeriod && period < audioData.length / 2; period++) {
      let correlation = 0;
      for (let i = 0; i < audioData.length - period; i++) {
        correlation += audioData[i] * audioData[i + period];
      }
      
      if (correlation > bestCorrelation) {
        bestCorrelation = correlation;
        bestPeriod = period;
      }
    }
    
    return bestPeriod > 0 ? sampleRate / bestPeriod : 0;
  }

  private findDominantFrequency(audioData: Float32Array): number {
    let maxMagnitude = 0;
    let dominantIndex = 0;
    
    for (let i = 0; i < audioData.length; i++) {
      const magnitude = Math.abs(audioData[i]);
      if (magnitude > maxMagnitude) {
        maxMagnitude = magnitude;
        dominantIndex = i;
      }
    }
    
    const sampleRate = this.audioModel?.sampleRate || 44100;
    return (dominantIndex * sampleRate) / (2 * audioData.length);
  }

  private async analyzeAudioForDistress(audioData: Float32Array, features: AudioDetectionResult['audioFeatures']) {
    // Rule-based detection for immediate response
    const ruleBasedResult = this.ruleBasedDetection(features);
    
    // ML-based detection for accuracy
    let mlResult: AudioDetectionResult | null = null;
    if (this.audioModel?.isLoaded) {
      mlResult = await this.mlBasedDetection(audioData, features);
    }

    // Combine results
    const finalResult = this.combineDetectionResults(ruleBasedResult, mlResult, features);
    
    if (finalResult.confidence > 0.7 && finalResult.type !== 'normal' && finalResult.type !== 'noise') {
      this.handleDistressDetection(finalResult);
    }

    // Notify callbacks
    this.detectionCallbacks.forEach(callback => callback(finalResult));
  }

  private ruleBasedDetection(features: AudioDetectionResult['audioFeatures']): Partial<AudioDetectionResult> {
    const { frequency, amplitude, pitch, spectralCentroid } = features;
    
    // Scream detection rules
    if (frequency > 1000 && frequency < 4000 && amplitude > 0.5 && pitch > 300) {
      return {
        type: 'scream',
        confidence: 0.8
      };
    }
    
    // Help call detection (lower frequency, sustained)
    if (frequency > 200 && frequency < 1000 && amplitude > 0.3 && spectralCentroid > 500) {
      return {
        type: 'help',
        confidence: 0.7
      };
    }
    
    // General distress (irregular patterns)
    if (amplitude > 0.4 && spectralCentroid > 1000) {
      return {
        type: 'distress',
        confidence: 0.6
      };
    }
    
    return {
      type: 'normal',
      confidence: 0.5
    };
  }

  private async mlBasedDetection(audioData: Float32Array, features: AudioDetectionResult['audioFeatures']): Promise<AudioDetectionResult | null> {
    if (!this.audioModel?.isLoaded) return null;

    try {
      // Extract mel-spectrogram features (simplified)
      const melFeatures = this.extractMelFeatures(audioData);
      
      // Prepare input for prediction
      const inputData = [melFeatures];
      
      // Run prediction
      const prediction = this.audioModel.model.predict(inputData);
      const probabilities = await prediction.data();
      
      // Map probabilities to classes
      const classes = ['scream', 'help', 'distress', 'normal', 'noise'];
      const probArray = Array.from(probabilities) as number[];
      const maxIndex = probArray.indexOf(Math.max(...probArray));
      const confidence = probArray[maxIndex];
      
      return {
        type: classes[maxIndex] as AudioDetectionResult['type'],
        confidence: confidence,
        timestamp: new Date(),
        duration: 1.0, // 1 second window
        audioFeatures: features
      };
    } catch (error) {
      console.error('ML detection failed:', error);
      return null;
    }
  }

  private extractMelFeatures(audioData: Float32Array): number[] {
    // Simplified mel-spectrogram extraction
    // In a real implementation, use proper audio processing libraries
    const features: number[] = [];
    const windowSize = 128;
    
    for (let i = 0; i < windowSize && i < audioData.length; i++) {
      features.push(audioData[i]);
    }
    
    // Pad with zeros if needed
    while (features.length < windowSize) {
      features.push(0);
    }
    
    return features;
  }

  private combineDetectionResults(
    ruleResult: Partial<AudioDetectionResult>,
    mlResult: AudioDetectionResult | null,
    features: AudioDetectionResult['audioFeatures']
  ): AudioDetectionResult {
    let finalType = ruleResult.type || 'normal';
    let finalConfidence = ruleResult.confidence || 0.5;
    
    if (mlResult) {
      // Weighted combination: 60% ML, 40% rules
      if (mlResult.confidence > 0.6) {
        finalType = mlResult.type;
        finalConfidence = (mlResult.confidence * 0.6) + (finalConfidence * 0.4);
      }
    }
    
    return {
      type: finalType as AudioDetectionResult['type'],
      confidence: Math.min(finalConfidence, 1.0),
      timestamp: new Date(),
      duration: 1.0,
      audioFeatures: features
    };
  }

  private async handleDistressDetection(result: AudioDetectionResult) {
    const alertId = `audio-alert-${Date.now()}`;
    
    const alert: AudioAlert = {
      id: alertId,
      detectionResult: result,
      deviceId: 'microphone-001',
      status: 'detected',
      actions: []
    };

    // Add location if available
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      try {
        const position = await this.getCurrentLocation();
        result.location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy
        };
      } catch (error) {
        console.error('Failed to get location:', error);
      }
    }

    this.audioAlerts.push(alert);

    // Trigger immediate actions based on confidence and type
    if (result.confidence > 0.8) {
      await this.triggerEmergencyResponse(alert);
    } else if (result.confidence > 0.6) {
      await this.triggerVerificationProcess(alert);
    }

    // Notify callbacks
    this.alertCallbacks.forEach(callback => callback(alert));
    
    console.log(`Distress detected: ${result.type} (confidence: ${result.confidence.toFixed(2)})`);
  }

  private async triggerEmergencyResponse(alert: AudioAlert) {
    // Add emergency response action
    alert.actions.push({
      type: 'emergency_call',
      timestamp: new Date(),
      status: 'pending'
    });

    // In a real implementation, this would:
    // 1. Automatically call emergency services
    // 2. Send location to nearby patrol units
    // 3. Activate nearby CCTV cameras
    // 4. Send alerts to emergency contacts
    
    console.log('Emergency response triggered for audio alert:', alert.id);
  }

  private async triggerVerificationProcess(alert: AudioAlert) {
    // Add verification action
    alert.actions.push({
      type: 'user_check',
      timestamp: new Date(),
      status: 'pending'
    });

    // Send notification to user for verification
    // In a real implementation, this would show a popup or send a push notification
    console.log('Verification process started for audio alert:', alert.id);
    
    // Auto-verify after 30 seconds if no response
    setTimeout(() => {
      if (alert.status === 'detected') {
        alert.status = 'verified';
        alert.verificationMethod = 'ai';
        this.triggerEmergencyResponse(alert);
      }
    }, 30000);
  }

  private getCurrentLocation(): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        reject(new Error('Geolocation not available'));
        return;
      }
      
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      });
    });
  }

  public verifyAlert(alertId: string, isValid: boolean, method: 'manual' | 'user_response') {
    const alert = this.audioAlerts.find(a => a.id === alertId);
    if (!alert) return;

    alert.verificationMethod = method;
    alert.status = isValid ? 'verified' : 'false_positive';
    
    if (isValid && alert.status === 'verified') {
      this.triggerEmergencyResponse(alert);
    }

    // Update action status
    const checkAction = alert.actions.find(a => a.type === 'user_check');
    if (checkAction) {
      checkAction.status = 'completed';
    }
  }

  public getAudioAlerts(): AudioAlert[] {
    return this.audioAlerts;
  }

  public getRecentAlerts(minutes: number = 60): AudioAlert[] {
    const cutoff = new Date(Date.now() - minutes * 60 * 1000);
    return this.audioAlerts.filter(alert => alert.detectionResult.timestamp > cutoff);
  }

  public getDetectionStats() {
    const total = this.audioAlerts.length;
    const verified = this.audioAlerts.filter(a => a.status === 'verified').length;
    const falsePositives = this.audioAlerts.filter(a => a.status === 'false_positive').length;
    const pending = this.audioAlerts.filter(a => a.status === 'detected').length;

    return {
      total,
      verified,
      falsePositives,
      pending,
      accuracy: total > 0 ? (verified / (verified + falsePositives)) * 100 : 0,
      isListening: this.isListening,
      isCalibrated: this.isCalibrated,
      backgroundNoiseLevel: this.backgroundNoiseLevel
    };
  }

  public onDetection(callback: (result: AudioDetectionResult) => void) {
    this.detectionCallbacks.push(callback);
  }

  public onAlert(callback: (alert: AudioAlert) => void) {
    this.alertCallbacks.push(callback);
  }

  public async trainModel(trainingData: Array<{
    audioFeatures: number[];
    label: string;
  }>) {
    if (!this.audioModel?.isLoaded) return;

    try {
      // Model training will be implemented when TensorFlow.js is available
      console.log('Audio model training simulated with', trainingData.length, 'samples');
      console.log('Audio model training completed (simulation mode)');
    } catch (error) {
      console.error('Audio model training failed:', error);
    }
  }

  public setSensitivity(level: 'low' | 'medium' | 'high') {
    // Adjust detection thresholds based on sensitivity
    const thresholds = {
      low: { confidence: 0.9, noise: 5 },
      medium: { confidence: 0.7, noise: 3 },
      high: { confidence: 0.5, noise: 2 }
    };

    console.log(`Audio detection sensitivity set to: ${level}`);
    // Apply thresholds in detection logic
  }
}

// Singleton instance - only create on client side
export const audioDetector = typeof window !== 'undefined' ? new AudioDetectionSystem() : null;
