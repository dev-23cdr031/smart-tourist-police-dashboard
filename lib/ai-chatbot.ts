export interface ChatMessage {
  id: string;
  type: 'user' | 'bot' | 'system' | 'alert';
  content: string;
  timestamp: Date;
  priority: 'low' | 'medium' | 'high' | 'critical';
  metadata?: {
    touristId?: string;
    touristName?: string;
    location?: {
      lat: number;
      lng: number;
      address: string;
    };
    riskLevel?: number;
    alertType?: string;
    patrolUnit?: string;
    caseId?: string;
  };
  spoken?: boolean;
  acknowledged?: boolean;
}

export interface TouristDangerAlert {
  id: string;
  touristId: string;
  touristName: string;
  dangerType: 'medical_emergency' | 'harassment' | 'theft' | 'lost' | 'assault' | 'accident' | 'suspicious_activity';
  severity: 'low' | 'medium' | 'high' | 'critical';
  location: {
    lat: number;
    lng: number;
    address: string;
    landmark?: string;
  };
  description: string;
  riskScore: number;
  timestamp: Date;
  nearestPatrol?: {
    id: string;
    callSign: string;
    distance: number;
    eta: number;
  };
  evidence?: string[];
  witnesses?: string[];
  status: 'active' | 'responding' | 'resolved';
}

export interface VoiceSettings {
  enabled: boolean;
  voice: string;
  rate: number;
  pitch: number;
  volume: number;
  language: string;
  autoSpeak: boolean;
  priorityThreshold: 'low' | 'medium' | 'high' | 'critical';
}

export class AIChatbotSystem {
  private messages: ChatMessage[] = [];
  private dangerAlerts: Map<string, TouristDangerAlert> = new Map();
  private speechSynthesis: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private voiceSettings: VoiceSettings = {
    enabled: true,
    voice: 'default',
    rate: 1.0,
    pitch: 1.0,
    volume: 0.8,
    language: 'en-US',
    autoSpeak: true,
    priorityThreshold: 'medium'
  };
  private messageCallbacks: Array<(message: ChatMessage) => void> = [];
  private alertCallbacks: Array<(alert: TouristDangerAlert) => void> = [];
  private isListening: boolean = false;
  private conversationContext: Map<string, any> = new Map();

  constructor() {
    this.initializeSpeech();
    this.loadVoiceSettings();
    this.loadMockData();
    this.startMonitoring();
  }

  private initializeSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.speechSynthesis = window.speechSynthesis;
      console.log('Text-to-Speech initialized');
    } else {
      console.warn('Text-to-Speech not supported in this browser');
    }
  }

  private loadVoiceSettings() {
    // Load from localStorage or use defaults (only on client side)
    let saved = null;
    if (typeof window !== 'undefined') {
      try {
        saved = localStorage.getItem('voice-settings');
      } catch (error) {
        console.warn('Failed to access localStorage:', error);
      }
    }
    
    this.voiceSettings = saved ? JSON.parse(saved) : {
      enabled: true,
      voice: 'default',
      rate: 1.0,
      pitch: 1.0,
      volume: 0.8,
      language: 'en-US',
      autoSpeak: true,
      priorityThreshold: 'medium'
    };
  }

  private loadMockData() {
    // Load some initial danger alerts
    const mockAlerts: TouristDangerAlert[] = [
      {
        id: 'danger-001',
        touristId: 'tourist-123',
        touristName: 'John Smith',
        dangerType: 'harassment',
        severity: 'high',
        location: {
          lat: 28.6139,
          lng: 77.2090,
          address: 'India Gate, Rajpath, New Delhi',
          landmark: 'Near India Gate'
        },
        description: 'Tourist reports being followed and harassed by unknown individuals',
        riskScore: 85,
        timestamp: new Date(),
        nearestPatrol: {
          id: 'patrol-001',
          callSign: 'Alpha-1',
          distance: 0.3,
          eta: 2
        },
        evidence: ['location_trail', 'audio_recording'],
        witnesses: [],
        status: 'active'
      },
      {
        id: 'danger-002',
        touristId: 'tourist-456',
        touristName: 'Sarah Wilson',
        dangerType: 'medical_emergency',
        severity: 'critical',
        location: {
          lat: 28.6304,
          lng: 77.2177,
          address: 'Connaught Place, New Delhi',
          landmark: 'CP Metro Station'
        },
        description: 'Tourist collapsed, showing signs of heat exhaustion and dehydration',
        riskScore: 95,
        timestamp: new Date(Date.now() - 300000), // 5 minutes ago
        nearestPatrol: {
          id: 'patrol-002',
          callSign: 'Bravo-2',
          distance: 0.1,
          eta: 1
        },
        evidence: ['health_data', 'location_trail'],
        witnesses: ['witness-001'],
        status: 'responding'
      }
    ];

    mockAlerts.forEach(alert => {
      this.dangerAlerts.set(alert.id, alert);
      this.generateAlertMessage(alert);
    });
  }

  private startMonitoring() {
    // Monitor for new danger alerts every 30 seconds
    setInterval(() => {
      this.checkForNewDangers();
    }, 30000);

    // Process pending voice messages
    setInterval(() => {
      this.processVoiceQueue();
    }, 5000);
  }

  private checkForNewDangers() {
    // Simulate new danger detection
    if (Math.random() < 0.1) { // 10% chance every 30 seconds
      this.simulateNewDanger();
    }
  }

  private simulateNewDanger() {
    const dangerTypes = ['harassment', 'theft', 'lost', 'suspicious_activity', 'medical_emergency'];
    const severities = ['medium', 'high', 'critical'];
    const locations = [
      { lat: 28.6562, lng: 77.2410, address: 'Red Fort, Delhi', landmark: 'Red Fort Main Gate' },
      { lat: 28.6506, lng: 77.2334, address: 'Chandni Chowk, Delhi', landmark: 'Traditional Market' },
      { lat: 28.5535, lng: 77.2588, address: 'Lotus Temple, Delhi', landmark: 'Bahai House of Worship' }
    ];

    const newAlert: TouristDangerAlert = {
      id: `danger-${Date.now()}`,
      touristId: `tourist-${Math.random().toString(36).substr(2, 9)}`,
      touristName: `Tourist ${Math.random().toString(36).substr(2, 5)}`,
      dangerType: dangerTypes[Math.floor(Math.random() * dangerTypes.length)] as any,
      severity: severities[Math.floor(Math.random() * severities.length)] as any,
      location: locations[Math.floor(Math.random() * locations.length)],
      description: this.generateDangerDescription(),
      riskScore: Math.floor(Math.random() * 40) + 60, // 60-100
      timestamp: new Date(),
      nearestPatrol: {
        id: `patrol-${Math.floor(Math.random() * 5) + 1}`,
        callSign: `Unit-${Math.floor(Math.random() * 5) + 1}`,
        distance: Math.random() * 2,
        eta: Math.floor(Math.random() * 10) + 1
      },
      evidence: [],
      witnesses: [],
      status: 'active'
    };

    this.dangerAlerts.set(newAlert.id, newAlert);
    this.generateAlertMessage(newAlert);
    this.alertCallbacks.forEach(callback => callback(newAlert));
  }

  private generateDangerDescription(): string {
    const descriptions = [
      'Tourist reports feeling unsafe and being followed',
      'Suspicious individuals approaching tourist',
      'Tourist appears lost and distressed',
      'Potential theft in progress',
      'Tourist requesting immediate assistance',
      'Medical assistance required',
      'Tourist separated from group',
      'Unusual activity detected in tourist area'
    ];
    return descriptions[Math.floor(Math.random() * descriptions.length)];
  }

  private generateAlertMessage(alert: TouristDangerAlert) {
    const urgencyText = alert.severity === 'critical' ? 'CRITICAL ALERT' : 
                       alert.severity === 'high' ? 'HIGH PRIORITY ALERT' : 
                       alert.severity === 'medium' ? 'MEDIUM PRIORITY ALERT' : 'ALERT';

    const message: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'alert',
      content: `🚨 ${urgencyText}: ${alert.touristName} is in ${alert.dangerType.replace('_', ' ')} at ${alert.location.address}. Risk Score: ${alert.riskScore}%. Nearest patrol ${alert.nearestPatrol?.callSign} is ${alert.nearestPatrol?.distance.toFixed(1)}km away, ETA ${alert.nearestPatrol?.eta} minutes. ${alert.description}`,
      timestamp: new Date(),
      priority: alert.severity,
      metadata: {
        touristId: alert.touristId,
        touristName: alert.touristName,
        location: alert.location,
        riskLevel: alert.riskScore,
        alertType: alert.dangerType,
        patrolUnit: alert.nearestPatrol?.callSign,
        caseId: alert.id
      },
      spoken: false,
      acknowledged: false
    };

    this.addMessage(message);

    // Auto-speak if enabled and meets priority threshold
    if (this.shouldAutoSpeak(message)) {
      this.speakMessage(message);
    }
  }

  public addMessage(message: ChatMessage) {
    this.messages.push(message);
    
    // Keep only last 100 messages
    if (this.messages.length > 100) {
      this.messages = this.messages.slice(-100);
    }

    // Notify callbacks
    this.messageCallbacks.forEach(callback => callback(message));
  }

  public sendUserMessage(content: string): ChatMessage {
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'user',
      content,
      timestamp: new Date(),
      priority: 'low',
      spoken: false,
      acknowledged: true
    };

    this.addMessage(userMessage);

    // Generate bot response
    setTimeout(() => {
      const botResponse = this.generateBotResponse(content);
      this.addMessage(botResponse);
      
      if (this.shouldAutoSpeak(botResponse)) {
        this.speakMessage(botResponse);
      }
    }, 1000);

    return userMessage;
  }

  private generateBotResponse(userInput: string): ChatMessage {
    const input = userInput.toLowerCase();
    let response = '';

    // Context-aware responses
    if (input.includes('danger') || input.includes('alert') || input.includes('emergency')) {
      const activeDangers = Array.from(this.dangerAlerts.values()).filter(a => a.status === 'active');
      if (activeDangers.length > 0) {
        response = `I'm tracking ${activeDangers.length} active danger situation(s). The most critical is ${activeDangers[0].touristName} experiencing ${activeDangers[0].dangerType.replace('_', ' ')} at ${activeDangers[0].location.address}. Would you like me to provide more details or dispatch assistance?`;
      } else {
        response = 'Currently no active danger alerts. All tourists appear to be safe. I\'m continuously monitoring for any new threats.';
      }
    } else if (input.includes('patrol') || input.includes('unit')) {
      response = 'I can help you with patrol unit information. Currently tracking 8 patrol units with 3 available for dispatch. Which specific patrol information do you need?';
    } else if (input.includes('location') || input.includes('where')) {
      response = 'I have real-time location data for all tourists and patrol units. Which location would you like me to check?';
    } else if (input.includes('status') || input.includes('update')) {
      const activeAlerts = Array.from(this.dangerAlerts.values()).filter(a => a.status === 'active').length;
      response = `System Status: ${activeAlerts} active alerts, 892 tourists monitored, 87% safety score. All systems operational.`;
    } else if (input.includes('help') || input.includes('command')) {
      response = 'I can help you with: 🚨 Danger alerts and tourist safety, 🚔 Patrol unit status and dispatch, 📍 Location tracking, 📊 System status updates, 🗣️ Voice announcements. What would you like to know?';
    } else {
      response = 'I\'m your AI safety assistant. I monitor tourist safety and can provide real-time alerts, patrol information, and emergency coordination. How can I help you today?';
    }

    return {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'bot',
      content: response,
      timestamp: new Date(),
      priority: 'low',
      spoken: false,
      acknowledged: false
    };
  }

  private shouldAutoSpeak(message: ChatMessage): boolean {
    if (!this.voiceSettings.enabled || !this.voiceSettings.autoSpeak) {
      return false;
    }

    const priorityLevels = { low: 0, medium: 1, high: 2, critical: 3 };
    const messagePriority = priorityLevels[message.priority];
    const thresholdPriority = priorityLevels[this.voiceSettings.priorityThreshold];

    return messagePriority >= thresholdPriority;
  }

  public speakMessage(message: ChatMessage) {
    if (!this.speechSynthesis || message.spoken) return;

    // Stop current speech if any
    this.stopSpeaking();

    // Create utterance
    const utterance = new SpeechSynthesisUtterance(this.cleanTextForSpeech(message.content));
    
    // Apply voice settings
    utterance.rate = this.voiceSettings.rate;
    utterance.pitch = this.voiceSettings.pitch;
    utterance.volume = this.voiceSettings.volume;
    utterance.lang = this.voiceSettings.language;

    // Set voice if available
    const voices = this.speechSynthesis.getVoices();
    if (voices.length > 0 && this.voiceSettings.voice !== 'default') {
      const selectedVoice = voices.find(voice => voice.name === this.voiceSettings.voice);
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
    }

    // Event handlers
    utterance.onstart = () => {
      message.spoken = true;
      console.log('Started speaking:', message.content.substring(0, 50) + '...');
    };

    utterance.onend = () => {
      this.currentUtterance = null;
      console.log('Finished speaking message');
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event.error);
      this.currentUtterance = null;
    };

    // Speak
    this.currentUtterance = utterance;
    this.speechSynthesis.speak(utterance);
  }

  private cleanTextForSpeech(text: string): string {
    // Remove emojis and special characters for better speech
    return text
      .replace(/🚨|📍|🚔|📊|🗣️|❤️|🎤|👥|🛡️|📹|⚠️/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  public stopSpeaking() {
    if (this.speechSynthesis && this.currentUtterance) {
      this.speechSynthesis.cancel();
      this.currentUtterance = null;
    }
  }

  private processVoiceQueue() {
    // Process any pending high-priority messages that need to be spoken
    const unspokenHighPriority = this.messages
      .filter(msg => !msg.spoken && (msg.priority === 'high' || msg.priority === 'critical'))
      .slice(0, 1); // Speak one at a time

    if (unspokenHighPriority.length > 0 && !this.currentUtterance) {
      this.speakMessage(unspokenHighPriority[0]);
    }
  }

  public updateVoiceSettings(settings: Partial<VoiceSettings>) {
    this.voiceSettings = { ...this.voiceSettings, ...settings };
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('voice-settings', JSON.stringify(this.voiceSettings));
      } catch (error) {
        console.warn('Failed to save voice settings to localStorage:', error);
      }
    }
  }

  public getAvailableVoices(): SpeechSynthesisVoice[] {
    if (!this.speechSynthesis) return [];
    return this.speechSynthesis.getVoices();
  }

  public acknowledgeMessage(messageId: string) {
    const message = this.messages.find(m => m.id === messageId);
    if (message) {
      message.acknowledged = true;
    }
  }

  public resolveAlert(alertId: string) {
    const alert = this.dangerAlerts.get(alertId);
    if (alert) {
      alert.status = 'resolved';
      
      const resolveMessage: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: 'system',
        content: `✅ Alert resolved: ${alert.touristName} is now safe. Case ${alertId} has been closed.`,
        timestamp: new Date(),
        priority: 'low',
        metadata: {
          touristId: alert.touristId,
          touristName: alert.touristName,
          caseId: alertId
        },
        spoken: false,
        acknowledged: false
      };

      this.addMessage(resolveMessage);
    }
  }

  public getMessages(): ChatMessage[] {
    return [...this.messages].reverse(); // Most recent first
  }

  public getActiveAlerts(): TouristDangerAlert[] {
    return Array.from(this.dangerAlerts.values()).filter(alert => alert.status === 'active');
  }

  public getDangerAlerts(): TouristDangerAlert[] {
    return Array.from(this.dangerAlerts.values());
  }

  public getVoiceSettings(): VoiceSettings {
    return { ...this.voiceSettings };
  }

  public getChatStats() {
    const messages = this.getMessages();
    const alerts = this.getDangerAlerts();
    
    return {
      totalMessages: messages.length,
      alertMessages: messages.filter(m => m.type === 'alert').length,
      spokenMessages: messages.filter(m => m.spoken).length,
      acknowledgedMessages: messages.filter(m => m.acknowledged).length,
      activeAlerts: alerts.filter(a => a.status === 'active').length,
      resolvedAlerts: alerts.filter(a => a.status === 'resolved').length,
      criticalAlerts: alerts.filter(a => a.severity === 'critical').length,
      averageRiskScore: alerts.length > 0 ? 
        alerts.reduce((sum, a) => sum + a.riskScore, 0) / alerts.length : 0
    };
  }

  public onMessage(callback: (message: ChatMessage) => void) {
    this.messageCallbacks.push(callback);
  }

  public onAlert(callback: (alert: TouristDangerAlert) => void) {
    this.alertCallbacks.push(callback);
  }

  public testVoice(text: string = 'This is a test of the voice system') {
    const testMessage: ChatMessage = {
      id: `test-${Date.now()}`,
      type: 'system',
      content: text,
      timestamp: new Date(),
      priority: 'medium',
      spoken: false,
      acknowledged: false
    };

    this.speakMessage(testMessage);
  }
}

// Singleton instance
export const aiChatbot = new AIChatbotSystem();
