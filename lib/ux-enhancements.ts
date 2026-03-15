// import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition'; // Commented out for initial setup

// Mock SpeechRecognition for initial setup
const SpeechRecognition = {
  browserSupportsSpeechRecognition: () => false,
  startListening: () => {},
  stopListening: () => {}
};

export interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  rtl: boolean;
}

export interface VoiceCommand {
  command: string;
  action: string;
  description: string;
  parameters?: string[];
}

export interface Theme {
  name: string;
  mode: 'light' | 'dark' | 'auto';
  colors: {
    primary: string;
    secondary: string;
    background: string;
    foreground: string;
    accent: string;
  };
}

export interface UXPreferences {
  theme: string;
  language: string;
  voiceEnabled: boolean;
  notifications: {
    desktop: boolean;
    sound: boolean;
    vibration: boolean;
  };
  accessibility: {
    highContrast: boolean;
    largeText: boolean;
    reducedMotion: boolean;
    screenReader: boolean;
  };
  dashboard: {
    autoRefresh: boolean;
    refreshInterval: number; // seconds
    compactMode: boolean;
    showAnimations: boolean;
  };
}

export class UXEnhancementSystem {
  private preferences!: UXPreferences;
  private currentLanguage!: Language;
  private availableLanguages: Language[] = [];
  private availableThemes: Theme[] = [];
  private voiceCommands: VoiceCommand[] = [];
  private translations: Map<string, Map<string, string>> = new Map();
  private speechSynthesis: SpeechSynthesis | null = null;
  private voiceCallbacks: Array<(command: string, parameters: string[]) => void> = [];

  constructor() {
    this.initializeLanguages();
    this.initializeThemes();
    this.initializeVoiceCommands();
    this.loadTranslations();
    this.loadPreferences();
    this.initializeSpeech();
  }

  private initializeLanguages() {
    this.availableLanguages = [
      { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸', rtl: false },
      { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', rtl: false },
      { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', rtl: false },
      { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷', rtl: false },
      { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', rtl: false },
      { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', rtl: false },
      { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷', rtl: false },
      { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳', rtl: false },
      { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', rtl: true },
      { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', rtl: false },
      { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹', rtl: false },
      { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', rtl: false }
    ];

    this.currentLanguage = this.availableLanguages[0]; // Default to English
  }

  private initializeThemes() {
    this.availableThemes = [
      {
        name: 'light',
        mode: 'light',
        colors: {
          primary: '#3b82f6',
          secondary: '#64748b',
          background: '#ffffff',
          foreground: '#0f172a',
          accent: '#f1f5f9'
        }
      },
      {
        name: 'dark',
        mode: 'dark',
        colors: {
          primary: '#60a5fa',
          secondary: '#94a3b8',
          background: '#0f172a',
          foreground: '#f8fafc',
          accent: '#1e293b'
        }
      },
      {
        name: 'police',
        mode: 'dark',
        colors: {
          primary: '#3b82f6',
          secondary: '#1e40af',
          background: '#1e293b',
          foreground: '#e2e8f0',
          accent: '#334155'
        }
      },
      {
        name: 'emergency',
        mode: 'dark',
        colors: {
          primary: '#ef4444',
          secondary: '#dc2626',
          background: '#1f2937',
          foreground: '#f9fafb',
          accent: '#374151'
        }
      }
    ];
  }

  private initializeVoiceCommands() {
    this.voiceCommands = [
      {
        command: 'show dashboard',
        action: 'navigate_dashboard',
        description: 'Navigate to main dashboard'
      },
      {
        command: 'show alerts',
        action: 'show_alerts',
        description: 'Display active alerts'
      },
      {
        command: 'show patrol units',
        action: 'show_patrols',
        description: 'Display patrol unit locations'
      },
      {
        command: 'show cameras',
        action: 'show_cameras',
        description: 'Display CCTV camera feeds'
      },
      {
        command: 'emergency mode',
        action: 'emergency_mode',
        description: 'Activate emergency response mode'
      },
      {
        command: 'call patrol *',
        action: 'call_patrol',
        description: 'Contact specific patrol unit',
        parameters: ['unit_id']
      },
      {
        command: 'search tourist *',
        action: 'search_tourist',
        description: 'Search for specific tourist',
        parameters: ['tourist_name']
      },
      {
        command: 'zoom to location *',
        action: 'zoom_location',
        description: 'Zoom map to specific location',
        parameters: ['location']
      },
      {
        command: 'switch to * mode',
        action: 'switch_theme',
        description: 'Change dashboard theme',
        parameters: ['theme']
      },
      {
        command: 'speak in *',
        action: 'change_language',
        description: 'Change interface language',
        parameters: ['language']
      },
      {
        command: 'read alerts',
        action: 'read_alerts',
        description: 'Read active alerts aloud'
      },
      {
        command: 'silence',
        action: 'stop_speech',
        description: 'Stop all speech output'
      },
      {
        command: 'help',
        action: 'show_help',
        description: 'Show available voice commands'
      }
    ];
  }

  private loadTranslations() {
    // Load translation data for all supported languages
    const translations = {
      en: {
        'dashboard': 'Dashboard',
        'alerts': 'Alerts',
        'tourists': 'Tourists',
        'patrol_units': 'Patrol Units',
        'safety_score': 'Safety Score',
        'emergency': 'Emergency',
        'high_priority': 'High Priority',
        'medium_priority': 'Medium Priority',
        'low_priority': 'Low Priority',
        'active': 'Active',
        'resolved': 'Resolved',
        'investigating': 'Investigating',
        'location': 'Location',
        'time': 'Time',
        'status': 'Status',
        'acknowledge': 'Acknowledge',
        'view_details': 'View Details',
        'call_patrol': 'Call Patrol',
        'send_backup': 'Send Backup',
        'mark_resolved': 'Mark Resolved'
      },
      hi: {
        'dashboard': 'डैशबोर्ड',
        'alerts': 'अलर्ट',
        'tourists': 'पर्यटक',
        'patrol_units': 'गश्ती इकाइयां',
        'safety_score': 'सुरक्षा स्कोर',
        'emergency': 'आपातकाल',
        'high_priority': 'उच्च प्राथमिकता',
        'medium_priority': 'मध्यम प्राथमिकता',
        'low_priority': 'कम प्राथमिकता',
        'active': 'सक्रिय',
        'resolved': 'हल किया गया',
        'investigating': 'जांच में',
        'location': 'स्थान',
        'time': 'समय',
        'status': 'स्थिति',
        'acknowledge': 'स्वीकार करें',
        'view_details': 'विवरण देखें',
        'call_patrol': 'गश्ती को कॉल करें',
        'send_backup': 'बैकअप भेजें',
        'mark_resolved': 'हल के रूप में चिह्नित करें'
      },
      es: {
        'dashboard': 'Panel de Control',
        'alerts': 'Alertas',
        'tourists': 'Turistas',
        'patrol_units': 'Unidades de Patrulla',
        'safety_score': 'Puntuación de Seguridad',
        'emergency': 'Emergencia',
        'high_priority': 'Alta Prioridad',
        'medium_priority': 'Prioridad Media',
        'low_priority': 'Baja Prioridad',
        'active': 'Activo',
        'resolved': 'Resuelto',
        'investigating': 'Investigando',
        'location': 'Ubicación',
        'time': 'Tiempo',
        'status': 'Estado',
        'acknowledge': 'Reconocer',
        'view_details': 'Ver Detalles',
        'call_patrol': 'Llamar Patrulla',
        'send_backup': 'Enviar Refuerzo',
        'mark_resolved': 'Marcar como Resuelto'
      },
      fr: {
        'dashboard': 'Tableau de Bord',
        'alerts': 'Alertes',
        'tourists': 'Touristes',
        'patrol_units': 'Unités de Patrouille',
        'safety_score': 'Score de Sécurité',
        'emergency': 'Urgence',
        'high_priority': 'Haute Priorité',
        'medium_priority': 'Priorité Moyenne',
        'low_priority': 'Faible Priorité',
        'active': 'Actif',
        'resolved': 'Résolu',
        'investigating': 'En Investigation',
        'location': 'Emplacement',
        'time': 'Temps',
        'status': 'Statut',
        'acknowledge': 'Reconnaître',
        'view_details': 'Voir les Détails',
        'call_patrol': 'Appeler Patrouille',
        'send_backup': 'Envoyer Renfort',
        'mark_resolved': 'Marquer comme Résolu'
      }
    };

    Object.entries(translations).forEach(([lang, trans]) => {
      this.translations.set(lang, new Map(Object.entries(trans)));
    });
  }

  private loadPreferences() {
    // Load preferences from localStorage or use defaults (only on client side)
    let saved = null;
    if (typeof window !== 'undefined') {
      try {
        saved = localStorage.getItem('ux-preferences');
      } catch (error) {
        console.warn('Failed to access localStorage:', error);
      }
    }
    
    this.preferences = saved ? JSON.parse(saved) : {
      theme: 'light',
      language: 'en',
      voiceEnabled: false,
      notifications: {
        desktop: true,
        sound: true,
        vibration: false
      },
      accessibility: {
        highContrast: false,
        largeText: false,
        reducedMotion: false,
        screenReader: false
      },
      dashboard: {
        autoRefresh: true,
        refreshInterval: 30,
        compactMode: false,
        showAnimations: true
      }
    };

    this.currentLanguage = this.availableLanguages.find(l => l.code === this.preferences.language) || this.availableLanguages[0];
  }

  private initializeSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.speechSynthesis = window.speechSynthesis;
    }

    // Initialize speech recognition if enabled
    if (typeof window !== 'undefined' && this.preferences.voiceEnabled && 'webkitSpeechRecognition' in window) {
      this.startVoiceRecognition();
    }
  }

  private startVoiceRecognition() {
    if (!SpeechRecognition.browserSupportsSpeechRecognition()) {
      console.warn('Speech recognition not supported');
      return;
    }

    SpeechRecognition.startListening();
  }

  public translate(key: string, language?: string): string {
    const lang = language || this.currentLanguage.code;
    const translations = this.translations.get(lang);
    return translations?.get(key) || key;
  }

  public setLanguage(languageCode: string) {
    const language = this.availableLanguages.find(l => l.code === languageCode);
    if (language) {
      this.currentLanguage = language;
      this.preferences.language = languageCode;
      this.savePreferences();
      
      // Update document direction for RTL languages (only on client side)
      if (typeof document !== 'undefined') {
        document.documentElement.dir = language.rtl ? 'rtl' : 'ltr';
        document.documentElement.lang = languageCode;
      }
      
      // Restart voice recognition with new language
      if (this.preferences.voiceEnabled) {
        SpeechRecognition.stopListening();
        setTimeout(() => this.startVoiceRecognition(), 100);
      }
    }
  }

  public setTheme(themeName: string) {
    const theme = this.availableThemes.find(t => t.name === themeName);
    if (theme) {
      this.preferences.theme = themeName;
      this.savePreferences();
      this.applyTheme(theme);
    }
  }

  private applyTheme(theme: Theme) {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      Object.entries(theme.colors).forEach(([key, value]) => {
        root.style.setProperty(`--color-${key}`, value);
      });
      
      // Add theme class to body
      document.body.className = document.body.className.replace(/theme-\w+/g, '');
      document.body.classList.add(`theme-${theme.name}`);
    }
  }

  public enableVoiceCommands(enabled: boolean) {
    this.preferences.voiceEnabled = enabled;
    this.savePreferences();

    if (enabled) {
      this.startVoiceRecognition();
    } else {
      SpeechRecognition.stopListening();
    }
  }

  public processVoiceCommand(transcript: string) {
    const command = transcript.toLowerCase().trim();
    
    for (const voiceCommand of this.voiceCommands) {
      const pattern = voiceCommand.command.replace(/\*/g, '(.+)');
      const regex = new RegExp(`^${pattern}$`, 'i');
      const match = command.match(regex);
      
      if (match) {
        const parameters = match.slice(1); // Extract captured groups
        this.executeVoiceCommand(voiceCommand.action, parameters);
        return true;
      }
    }
    
    return false;
  }

  private executeVoiceCommand(action: string, parameters: string[]) {
    console.log(`Executing voice command: ${action}`, parameters);
    
    // Notify registered callbacks
    this.voiceCallbacks.forEach(callback => callback(action, parameters));
    
    // Built-in commands
    switch (action) {
      case 'change_language':
        const langName = parameters[0]?.toLowerCase();
        const language = this.availableLanguages.find(l => 
          l.name.toLowerCase().includes(langName) || 
          l.nativeName.toLowerCase().includes(langName)
        );
        if (language) {
          this.setLanguage(language.code);
          this.speak(`Language changed to ${language.name}`);
        }
        break;
        
      case 'switch_theme':
        const themeName = parameters[0]?.toLowerCase();
        const theme = this.availableThemes.find(t => t.name === themeName);
        if (theme) {
          this.setTheme(theme.name);
          this.speak(`Theme changed to ${theme.name} mode`);
        }
        break;
        
      case 'read_alerts':
        this.readActiveAlerts();
        break;
        
      case 'stop_speech':
        this.stopSpeaking();
        break;
        
      case 'show_help':
        this.speakVoiceCommands();
        break;
    }
  }

  public speak(text: string, language?: string) {
    if (!this.speechSynthesis || !this.preferences.notifications.sound) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language || this.currentLanguage.code;
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    utterance.volume = 0.8;

    this.speechSynthesis.speak(utterance);
  }

  public stopSpeaking() {
    if (this.speechSynthesis) {
      this.speechSynthesis.cancel();
    }
  }

  private readActiveAlerts() {
    // This would integrate with the alert system to read current alerts
    this.speak('Reading active alerts. You have 3 high priority alerts and 5 medium priority alerts.');
  }

  private speakVoiceCommands() {
    const commands = this.voiceCommands.slice(0, 5).map(cmd => cmd.command).join(', ');
    this.speak(`Available voice commands include: ${commands}. Say help for more commands.`);
  }

  public updatePreferences(updates: Partial<UXPreferences>) {
    this.preferences = { ...this.preferences, ...updates };
    this.savePreferences();
  }

  private savePreferences() {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('ux-preferences', JSON.stringify(this.preferences));
      } catch (error) {
        console.warn('Failed to save preferences to localStorage:', error);
      }
    }
  }

  public getPreferences(): UXPreferences {
    return { ...this.preferences };
  }

  public getAvailableLanguages(): Language[] {
    return [...this.availableLanguages];
  }

  public getAvailableThemes(): Theme[] {
    return [...this.availableThemes];
  }

  public getCurrentLanguage(): Language {
    return this.currentLanguage;
  }

  public getVoiceCommands(): VoiceCommand[] {
    return [...this.voiceCommands];
  }

  public onVoiceCommand(callback: (action: string, parameters: string[]) => void) {
    this.voiceCallbacks.push(callback);
  }

  public requestNotificationPermission(): Promise<boolean> {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.requestPermission().then(permission => {
        return permission === 'granted';
      });
    }
    return Promise.resolve(false);
  }

  public showNotification(title: string, options?: NotificationOptions) {
    if (typeof window !== 'undefined' && this.preferences.notifications.desktop && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        icon: '/favicon.ico',
        badge: '/badge-icon.png',
        ...options
      });
    }
  }

  public playNotificationSound(type: 'alert' | 'warning' | 'info' = 'alert') {
    if (!this.preferences.notifications.sound || typeof window === 'undefined') return;

    const audio = new Audio();
    switch (type) {
      case 'alert':
        audio.src = '/sounds/alert.mp3';
        break;
      case 'warning':
        audio.src = '/sounds/warning.mp3';
        break;
      case 'info':
        audio.src = '/sounds/info.mp3';
        break;
    }
    
    audio.volume = 0.6;
    audio.play().catch(console.error);
  }

  public vibrate(pattern: number | number[] = 200) {
    if (typeof navigator !== 'undefined' && this.preferences.notifications.vibration && 'vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  }

  public applyAccessibilitySettings() {
    if (typeof document !== 'undefined') {
      const { accessibility } = this.preferences;
      const root = document.documentElement;

      // High contrast
      if (accessibility.highContrast) {
        root.classList.add('high-contrast');
      } else {
        root.classList.remove('high-contrast');
      }

      // Large text
      if (accessibility.largeText) {
        root.classList.add('large-text');
      } else {
        root.classList.remove('large-text');
      }

      // Reduced motion
      if (accessibility.reducedMotion) {
        root.classList.add('reduced-motion');
      } else {
        root.classList.remove('reduced-motion');
      }
    }
  }

  public getSystemStats() {
    return {
      currentLanguage: this.currentLanguage.name,
      currentTheme: this.preferences.theme,
      voiceEnabled: this.preferences.voiceEnabled,
      speechSupported: typeof window !== 'undefined' && 'speechSynthesis' in window,
      recognitionSupported: SpeechRecognition.browserSupportsSpeechRecognition(),
      notificationsEnabled: this.preferences.notifications.desktop,
      notificationPermission: typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'not-supported'
    };
  }
}

// Singleton instance
export const uxEnhancements = new UXEnhancementSystem();
