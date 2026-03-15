'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
  Shield, 
  Users, 
  Camera, 
  Wifi, 
  Heart, 
  MapPin, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Activity,
  Brain,
  Smartphone,
  FileText,
  Zap,
  Globe,
  Mic,
  UserCheck,
  Database,
  TrendingUp,
  Bell,
  Eye,
  Radio,
  Bluetooth
} from 'lucide-react';

// Import all our advanced systems
import { aiRiskEngine } from '@/lib/ai-risk-engine';
import { patrolTracker } from '@/lib/patrol-tracking';
import { cctvSystem } from '@/lib/cctv-integration';
import { offlineSafety } from '@/lib/offline-safety';
import { audioDetector } from '@/lib/audio-detection';
import { groupMonitor } from '@/lib/group-monitoring';
import { volunteerNetwork } from '@/lib/volunteer-network';
import { blockchainVault } from '@/lib/blockchain-evidence';
import { eFIRSystem } from '@/lib/automated-efir';
import { iotHealthMonitor } from '@/lib/iot-health-monitoring';
import { aiChatbot } from '@/lib/ai-chatbot';

interface SystemStatus {
  name: string;
  status: 'online' | 'offline' | 'warning' | 'error';
  uptime: number;
  lastUpdate: Date;
  metrics: Record<string, any>;
}

export default function AdvancedSafetyDashboard() {
  const [systemStatuses, setSystemStatuses] = useState<SystemStatus[]>([]);
  const [activeAlerts, setActiveAlerts] = useState<any[]>([]);
  const [realTimeStats, setRealTimeStats] = useState<any>({});
  const [selectedTab, setSelectedTab] = useState('overview');
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  
  // Modal states
  const [isTrackingModal, setIsTrackingModal] = useState(false);
  const [isContactModal, setIsContactModal] = useState(false);
  const [isDispatchModal, setIsDispatchModal] = useState(false);
  const [isLiveViewModal, setIsLiveViewModal] = useState(false);
  const [isCCTVControlsModal, setIsCCTVControlsModal] = useState(false);
  const [isCCTVSettingsModal, setIsCCTVSettingsModal] = useState(false);
  const [isCCTVAlertsModal, setIsCCTVAlertsModal] = useState(false);
  const [isAudioVerifyModal, setIsAudioVerifyModal] = useState(false);
  const [isAudioListenModal, setIsAudioListenModal] = useState(false);
  const [isGroupDetailsModal, setIsGroupDetailsModal] = useState(false);
  const [isVolunteerContactModal, setIsVolunteerContactModal] = useState(false);
  const [isVolunteerRequestModal, setIsVolunteerRequestModal] = useState(false);
  const [isEvidenceViewModal, setIsEvidenceViewModal] = useState(false);
  const [isHealthDetailsModal, setIsHealthDetailsModal] = useState(false);
  
  // Selected items for modals
  const [selectedPatrol, setSelectedPatrol] = useState<any>(null);
  const [selectedCamera, setSelectedCamera] = useState<any>(null);
  const [selectedAudioAlert, setSelectedAudioAlert] = useState<any>(null);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);
  const [selectedVolunteer, setSelectedVolunteer] = useState<any>(null);
  const [selectedEvidence, setSelectedEvidence] = useState<any>(null);
  const [selectedHealthDevice, setSelectedHealthDevice] = useState<any>(null);

  useEffect(() => {
    // Initialize all systems and collect status
    initializeSystems();
    
    // Initialize chatbot
    initializeChatbot();
    
    // Set up real-time updates
    const interval = setInterval(() => {
      updateSystemStatuses();
      updateRealTimeStats();
      collectActiveAlerts();
      updateChatMessages();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const initializeChatbot = () => {
    // Set up chatbot message listener
    aiChatbot.onMessage((message) => {
      setChatMessages(prev => [message, ...prev.slice(0, 49)]); // Keep last 50 messages
    });

    // Set up danger alert listener
    aiChatbot.onAlert((alert) => {
      console.log('New danger alert:', alert);
    });

    // Load initial messages
    setChatMessages(aiChatbot.getMessages().slice(0, 20));
  };

  const updateChatMessages = () => {
    setChatMessages(aiChatbot.getMessages().slice(0, 20));
  };

  const sendChatMessage = () => {
    if (chatInput.trim()) {
      aiChatbot.sendUserMessage(chatInput.trim());
      setChatInput('');
    }
  };

  const toggleVoice = () => {
    const newVoiceEnabled = !voiceEnabled;
    setVoiceEnabled(newVoiceEnabled);
    aiChatbot.updateVoiceSettings({ enabled: newVoiceEnabled });
  };

  const testVoice = () => {
    aiChatbot.testVoice('Voice system test successful. AI chatbot is ready to assist with tourist safety alerts.');
  };

  // Patrol button handlers
  const handleTrackPatrol = (patrol: any) => {
    setSelectedPatrol(patrol);
    setIsTrackingModal(true);
  };

  const handleContactPatrol = (patrol: any) => {
    setSelectedPatrol(patrol);
    setIsContactModal(true);
  };

  const handleDispatchPatrol = (patrol: any) => {
    setSelectedPatrol(patrol);
    setIsDispatchModal(true);
  };

  // CCTV button handlers
  const handleLiveView = async (camera: any) => {
    setSelectedCamera(camera);
    setIsLiveViewModal(true);
    
    // Start stream session
    try {
      const sessionId = await cctvSystem.startStream(camera.id, 'user-001', 'monitoring');
      if (sessionId) {
        console.log(`Started live stream for camera ${camera.name} (Session: ${sessionId})`);
        // Store session ID for cleanup later
        setSelectedCamera({...camera, sessionId});
      }
    } catch (error) {
      console.error('Failed to start live stream:', error);
    }
  };

  const handleCCTVControls = (camera: any) => {
    setSelectedCamera(camera);
    setIsCCTVControlsModal(true);
  };

  const handleCCTVSettings = (camera: any) => {
    setSelectedCamera(camera);
    setIsCCTVSettingsModal(true);
  };

  const handleCCTVAlerts = (camera: any) => {
    setSelectedCamera(camera);
    setIsCCTVAlertsModal(true);
  };

  const handleViewAlert = (alert: any) => {
    console.log('Viewing alert:', alert);
    // In a real implementation, this would open a detailed view of the alert
  };

  const handleDismissAlert = (alert: any) => {
    console.log('Dismissing alert:', alert);
    // In a real implementation, this would mark the alert as dismissed
  };

  const handleMarkAllReviewed = () => {
    if (!selectedCamera) return;
    console.log(`Marking all alerts as reviewed for camera ${selectedCamera.name}`);
    // In a real implementation, this would update all alerts for this camera
  };

  const handleSaveSettings = () => {
    if (!selectedCamera) return;
    console.log(`Saving settings for camera ${selectedCamera.name}`);
    // In a real implementation, this would save camera configuration
    setIsCCTVSettingsModal(false);
  };

  const handleResetSettings = () => {
    if (!selectedCamera) return;
    console.log(`Resetting settings for camera ${selectedCamera.name}`);
    // In a real implementation, this would reset camera to default settings
  };

  const handleCloseLiveView = async () => {
    if (selectedCamera?.sessionId) {
      try {
        await cctvSystem.stopStream(selectedCamera.sessionId);
        console.log(`Stopped stream session ${selectedCamera.sessionId}`);
      } catch (error) {
        console.error('Failed to stop stream:', error);
      }
    }
    setIsLiveViewModal(false);
    setSelectedCamera(null);
  };

  const handleTakeSnapshot = async () => {
    if (!selectedCamera) return;
    try {
      const snapshotUrl = await cctvSystem.getSnapshot(selectedCamera.id);
      if (snapshotUrl) {
        console.log(`Snapshot taken: ${snapshotUrl}`);
        // In a real implementation, you would download or display the snapshot
        window.open(snapshotUrl, '_blank');
      }
    } catch (error) {
      console.error('Failed to take snapshot:', error);
    }
  };

  // Camera control functions
  const handleCameraControl = async (command: string, value: number = 10) => {
    if (!selectedCamera) return;
    
    try {
      const success = await cctvSystem.controlCamera(selectedCamera.id, {
        type: command as 'pan' | 'tilt' | 'zoom',
        value: value,
        speed: 5
      });
      
      if (success) {
        console.log(`Camera control executed: ${command} ${value}`);
      } else {
        console.error('Camera control failed');
      }
    } catch (error) {
      console.error('Camera control error:', error);
    }
  };

  const handlePresetSave = async () => {
    if (!selectedCamera) return;
    console.log(`Saving preset position for camera ${selectedCamera.name}`);
    // In a real implementation, this would save the current pan/tilt/zoom position
  };

  const handleCameraReset = async () => {
    if (!selectedCamera) return;
    try {
      await cctvSystem.controlCamera(selectedCamera.id, {
        type: 'preset',
        value: 1 // Home position
      });
      console.log(`Camera ${selectedCamera.name} reset to home position`);
    } catch (error) {
      console.error('Camera reset failed:', error);
    }
  };

  // Audio button handlers
  const handleAudioVerify = (alert: any) => {
    setSelectedAudioAlert(alert);
    setIsAudioVerifyModal(true);
  };

  const handleAudioListen = (alert: any) => {
    setSelectedAudioAlert(alert);
    setIsAudioListenModal(true);
  };

  // Groups button handlers
  const handleGroupDetails = (group: any) => {
    setSelectedGroup(group);
    setIsGroupDetailsModal(true);
  };

  // Volunteers button handlers
  const handleVolunteerContact = (volunteer: any) => {
    setSelectedVolunteer(volunteer);
    setIsVolunteerContactModal(true);
  };

  const handleVolunteerRequest = (volunteer: any) => {
    setSelectedVolunteer(volunteer);
    setIsVolunteerRequestModal(true);
  };

  // Evidence button handlers
  const handleEvidenceView = (evidence: any) => {
    setSelectedEvidence(evidence);
    setIsEvidenceViewModal(true);
  };

  // Health button handlers
  const handleHealthDetails = (device: any) => {
    setSelectedHealthDevice(device);
    setIsHealthDetailsModal(true);
  };

  const initializeSystems = () => {
    console.log('🚀 Initializing Advanced Tourist Safety Dashboard');
    
    // Initialize all systems
    const systems = [
      { name: 'AI Risk Prediction Engine', service: aiRiskEngine, icon: Brain },
      { name: 'Patrol Unit Tracking', service: patrolTracker, icon: MapPin },
      { name: 'CCTV Integration', service: cctvSystem, icon: Camera },
      { name: 'Offline Safety Mode', service: offlineSafety, icon: Wifi },
      { name: 'Audio Detection', service: audioDetector, icon: Mic },
      { name: 'Group Monitoring', service: groupMonitor, icon: Users },
      { name: 'Volunteer Network', service: volunteerNetwork, icon: UserCheck },
      { name: 'Blockchain Evidence', service: blockchainVault, icon: Database },
      { name: 'Automated E-FIR', service: eFIRSystem, icon: FileText },
      { name: 'IoT Health Monitoring', service: iotHealthMonitor, icon: Heart }
    ].filter(system => system.service !== null);

    const statuses = systems.map(system => ({
      name: system.name,
      status: 'online' as const,
      uptime: Math.random() * 100,
      lastUpdate: new Date(),
      metrics: {}
    }));

    setSystemStatuses(statuses);
  };

  const updateSystemStatuses = () => {
    setSystemStatuses(prev => prev.map(system => ({
      ...system,
      lastUpdate: new Date(),
      uptime: Math.min(system.uptime + 0.1, 100)
    })));
  };

  const updateRealTimeStats = () => {
    // Collect real-time statistics from all systems
    const stats = {
      totalTourists: 1247,
      activeTourists: 892,
      safetyScore: 87,
      activePatrols: patrolTracker.getPatrolUnits().filter(p => p.status !== 'offline').length,
      onlineCameras: cctvSystem.getOnlineCameras().length,
      activeGroups: groupMonitor.getActiveGroups().length,
      availableVolunteers: volunteerNetwork.getAvailableVolunteers().length,
      activeAlerts: activeAlerts.length,
      evidenceRecords: blockchainVault.getEvidenceRecords().length,
      healthDevices: iotHealthMonitor.getActiveDevices().length,
      responseTime: 8.5, // minutes
      coverage: 94.2 // percentage
    };

    setRealTimeStats(stats);
  };

  const collectActiveAlerts = () => {
    const alerts = [
      ...groupMonitor.getActiveAlerts().map(alert => ({ ...alert, source: 'Group Monitoring', priority: alert.severity })),
      ...cctvSystem.getRecentAlerts(10).map(alert => ({ ...alert, source: 'CCTV System', priority: 'medium' })),
      ...(audioDetector?.getRecentAlerts(30).filter(alert => alert.status === 'detected').map(alert => ({ ...alert, source: 'Audio Detection', priority: 'high' })) || []),
      ...iotHealthMonitor.getActiveAlerts().map(alert => ({ ...alert, source: 'Health Monitoring', priority: alert.severity })),
      ...volunteerNetwork.getRequests().filter(req => req.status === 'pending').map(req => ({ ...req, source: 'Volunteer Network', priority: req.priority }))
    ];

    setActiveAlerts(alerts.slice(0, 20)); // Show top 20 alerts
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-500';
      case 'warning': return 'text-yellow-500';
      case 'error': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header App Bar */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="text-center lg:text-left">
              <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                🛡️ Advanced Tourist Safety Dashboard
              </h1>
              <p className="text-base lg:text-lg text-gray-600">
                AI-Powered Real-Time Safety Monitoring & Emergency Response System
              </p>
            </div>
            <div className="flex items-center justify-center lg:justify-end gap-3">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Bell className="h-4 w-4" />
                <span className="hidden sm:inline">Alerts</span>
                {activeAlerts.length > 0 && (
                  <Badge variant="destructive" className="ml-1 px-1.5 py-0.5 text-xs">
                    {activeAlerts.length}
                  </Badge>
                )}
              </Button>
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span className="hidden sm:inline">Safety: {realTimeStats.safetyScore}%</span>
              </Button>
              <Button size="sm" className="bg-green-600 hover:bg-green-700 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                <span className="hidden sm:inline">All Systems Online</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Real-Time Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-all duration-300 hover:scale-105 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Active Tourists</p>
                  <p className="text-3xl font-bold text-blue-600 mt-2">{realTimeStats.activeTourists?.toLocaleString()}</p>
                  <div className="flex items-center mt-2">
                    <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-xs text-green-600 font-medium">+12% from yesterday</span>
                  </div>
                </div>
                <div className="bg-blue-100 p-3 rounded-full">
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-all duration-300 hover:scale-105 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Safety Score</p>
                  <p className="text-3xl font-bold text-green-600 mt-2">{realTimeStats.safetyScore}%</p>
                  <div className="flex items-center mt-2">
                    <Shield className="h-4 w-4 text-green-500 mr-1" />
                    <span className="text-xs text-green-600 font-medium">Excellent</span>
                  </div>
                </div>
                <div className="bg-green-100 p-3 rounded-full">
                  <Shield className="h-8 w-8 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-orange-500 hover:shadow-lg transition-all duration-300 hover:scale-105 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Active Alerts</p>
                  <p className="text-3xl font-bold text-orange-600 mt-2">{activeAlerts.length}</p>
                  <div className="flex items-center mt-2">
                    <Bell className="h-4 w-4 text-orange-500 mr-1" />
                    <span className="text-xs text-orange-600 font-medium">Monitoring</span>
                  </div>
                </div>
                <div className="bg-orange-100 p-3 rounded-full">
                  <AlertTriangle className="h-8 w-8 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500 hover:shadow-lg transition-all duration-300 hover:scale-105 bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 font-medium">Response Time</p>
                  <p className="text-3xl font-bold text-purple-600 mt-2">{realTimeStats.responseTime}m</p>
                  <div className="flex items-center mt-2">
                    <Zap className="h-4 w-4 text-purple-500 mr-1" />
                    <span className="text-xs text-purple-600 font-medium">Fast Response</span>
                  </div>
                </div>
                <div className="bg-purple-100 p-3 rounded-full">
                  <Clock className="h-8 w-8 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Navigation App Bar */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-2 mb-6">
            <TabsList className="grid w-full grid-cols-5 lg:grid-cols-10 bg-transparent p-0 h-auto gap-1">
            <TabsTrigger value="overview" className="flex items-center gap-2 px-4 py-3 rounded-lg transition-all duration-200 hover:bg-blue-50 data-[state=active]:bg-blue-100 data-[state=active]:text-blue-700 data-[state=active]:shadow-md">
              <Activity className="h-4 w-4" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="ai-risk" className="flex items-center gap-2 px-4 py-3 rounded-lg transition-all duration-200 hover:bg-purple-50 data-[state=active]:bg-purple-100 data-[state=active]:text-purple-700 data-[state=active]:shadow-md">
              <Brain className="h-4 w-4" />
              <span className="hidden sm:inline">AI Risk</span>
            </TabsTrigger>
            <TabsTrigger value="patrol" className="flex items-center gap-2 px-4 py-3 rounded-lg transition-all duration-200 hover:bg-green-50 data-[state=active]:bg-green-100 data-[state=active]:text-green-700 data-[state=active]:shadow-md">
              <MapPin className="h-4 w-4" />
              <span className="hidden sm:inline">Patrol</span>
            </TabsTrigger>
            <TabsTrigger value="cctv" className="flex items-center gap-2 px-4 py-3 rounded-lg transition-all duration-200 hover:bg-indigo-50 data-[state=active]:bg-indigo-100 data-[state=active]:text-indigo-700 data-[state=active]:shadow-md">
              <Camera className="h-4 w-4" />
              <span className="hidden sm:inline">CCTV</span>
            </TabsTrigger>
            <TabsTrigger value="offline" className="flex items-center gap-2 px-4 py-3 rounded-lg transition-all duration-200 hover:bg-gray-50 data-[state=active]:bg-gray-100 data-[state=active]:text-gray-700 data-[state=active]:shadow-md">
              <Wifi className="h-4 w-4" />
              <span className="hidden sm:inline">Offline</span>
            </TabsTrigger>
            <TabsTrigger value="audio" className="flex items-center gap-2 px-4 py-3 rounded-lg transition-all duration-200 hover:bg-orange-50 data-[state=active]:bg-orange-100 data-[state=active]:text-orange-700 data-[state=active]:shadow-md">
              <Mic className="h-4 w-4" />
              <span className="hidden sm:inline">Audio</span>
            </TabsTrigger>
            <TabsTrigger value="groups" className="flex items-center gap-2 px-4 py-3 rounded-lg transition-all duration-200 hover:bg-cyan-50 data-[state=active]:bg-cyan-100 data-[state=active]:text-cyan-700 data-[state=active]:shadow-md">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Groups</span>
            </TabsTrigger>
            <TabsTrigger value="volunteers" className="flex items-center gap-2 px-4 py-3 rounded-lg transition-all duration-200 hover:bg-emerald-50 data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-700 data-[state=active]:shadow-md">
              <UserCheck className="h-4 w-4" />
              <span className="hidden sm:inline">Volunteers</span>
            </TabsTrigger>
            <TabsTrigger value="evidence" className="flex items-center gap-2 px-4 py-3 rounded-lg transition-all duration-200 hover:bg-violet-50 data-[state=active]:bg-violet-100 data-[state=active]:text-violet-700 data-[state=active]:shadow-md">
              <Database className="h-4 w-4" />
              <span className="hidden sm:inline">Evidence</span>
            </TabsTrigger>
            <TabsTrigger value="health" className="flex items-center gap-2 px-4 py-3 rounded-lg transition-all duration-200 hover:bg-rose-50 data-[state=active]:bg-rose-100 data-[state=active]:text-rose-700 data-[state=active]:shadow-md">
              <Heart className="h-4 w-4" />
              <span className="hidden sm:inline">Health</span>
            </TabsTrigger>
          </TabsList>
          </div>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* System Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    System Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {systemStatuses.map((system, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${system.status === 'online' ? 'bg-green-500' : 'bg-red-500'}`} />
                          <span className="font-medium">{system.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-600">
                            {system.uptime.toFixed(1)}% uptime
                          </div>
                          <div className="text-xs text-gray-500">
                            Updated {system.lastUpdate.toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Active Alerts */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Active Alerts ({activeAlerts.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {activeAlerts.slice(0, 10).map((alert, index) => (
                      <Alert key={index} className="border-l-4 border-l-orange-500">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle className="flex items-center justify-between">
                          <span>{alert.description || alert.title || 'Alert'}</span>
                          <Badge className={getPriorityColor(alert.priority || alert.severity)}>
                            {alert.priority || alert.severity}
                          </Badge>
                        </AlertTitle>
                        <AlertDescription>
                          <div className="flex justify-between items-center mt-2">
                            <span className="text-sm text-gray-600">Source: {alert.source}</span>
                            <span className="text-xs text-gray-500">
                              {new Date(alert.timestamp || alert.createdAt).toLocaleTimeString()}
                            </span>
                          </div>
                        </AlertDescription>
                      </Alert>
                    ))}
                    {activeAlerts.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
                        <p>No active alerts - All systems normal</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Patrol Units
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">{realTimeStats.activePatrols}</div>
                  <p className="text-xs text-gray-600">Active on duty</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Camera className="h-4 w-4" />
                    CCTV Cameras
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{realTimeStats.onlineCameras}</div>
                  <p className="text-xs text-gray-600">Online & monitoring</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <UserCheck className="h-4 w-4" />
                    Volunteers
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-600">{realTimeStats.availableVolunteers}</div>
                  <p className="text-xs text-gray-600">Available to help</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Heart className="h-4 w-4" />
                    Health Devices
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{realTimeStats.healthDevices}</div>
                  <p className="text-xs text-gray-600">Monitoring vitals</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* AI Risk Tab */}
          <TabsContent value="ai-risk" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI Risk Prediction Engine
                </CardTitle>
                <CardDescription>
                  Real-time tourist safety scoring and risk analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-3xl font-bold text-green-600">{realTimeStats.safetyScore}%</div>
                    <div className="text-sm text-gray-600">Overall Safety Score</div>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-3xl font-bold text-blue-600">847</div>
                    <div className="text-sm text-gray-600">Tourists Analyzed</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-3xl font-bold text-orange-600">23</div>
                    <div className="text-sm text-gray-600">High Risk Alerts</div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-semibold">Risk Factors Analysis</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span>Time-based Risk</span>
                      <div className="flex items-center gap-2">
                        <Progress value={25} className="w-24" />
                        <span className="text-sm">Low</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Location Risk</span>
                      <div className="flex items-center gap-2">
                        <Progress value={45} className="w-24" />
                        <span className="text-sm">Medium</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Isolation Risk</span>
                      <div className="flex items-center gap-2">
                        <Progress value={15} className="w-24" />
                        <span className="text-sm">Low</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Historical Risk</span>
                      <div className="flex items-center gap-2">
                        <Progress value={30} className="w-24" />
                        <span className="text-sm">Low</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Audio Detection Tab */}
          <TabsContent value="audio" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mic className="h-5 w-5" />
                    Audio Detection System
                  </CardTitle>
                  <CardDescription>
                    Real-time scream and distress sound detection using ML
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                        <span className="font-medium">Audio Monitoring Active</span>
                      </div>
                      <Button size="sm" variant="outline">
                        <Mic className="h-4 w-4 mr-2" />
                        Configure
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">127</div>
                        <div className="text-sm text-gray-600">Audio Samples/min</div>
                      </div>
                      <div className="text-center p-3 bg-purple-50 rounded-lg">
                        <div className="text-2xl font-bold text-purple-600">98.5%</div>
                        <div className="text-sm text-gray-600">Detection Accuracy</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-semibold">Detection Settings</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span>Sensitivity Level</span>
                          <Badge className="bg-yellow-100 text-yellow-800">Medium</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Background Noise</span>
                          <div className="flex items-center gap-2">
                            <Progress value={35} className="w-20" />
                            <span className="text-sm">35 dB</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Auto-Response</span>
                          <Badge className="bg-green-100 text-green-800">Enabled</Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Recent Audio Alerts
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { id: 'audio-001', type: 'Scream Detected', location: 'India Gate Area', time: '2 min ago', confidence: 92, status: 'investigating' },
                      { id: 'audio-002', type: 'Help Call', location: 'CP Metro Station', time: '8 min ago', confidence: 87, status: 'responded' },
                      { id: 'audio-003', type: 'Distress Sound', location: 'Red Fort Parking', time: '15 min ago', confidence: 78, status: 'resolved' },
                      { id: 'audio-004', type: 'Unusual Noise', location: 'Chandni Chowk', time: '23 min ago', confidence: 65, status: 'false_alarm' }
                    ].map((alert, index) => (
                      <div key={index} className="border border-border rounded-lg p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Badge variant={alert.confidence > 85 ? "destructive" : alert.confidence > 70 ? "secondary" : "outline"}>
                              {alert.type}
                            </Badge>
                            <span className="text-sm font-medium">{alert.confidence}% confidence</span>
                          </div>
                          <Badge variant={alert.status === "resolved" ? "outline" : alert.status === "false_alarm" ? "secondary" : "default"}>
                            {alert.status}
                          </Badge>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-foreground">{alert.location}</p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {alert.time}
                            </div>
                            <div className="flex items-center gap-1">
                              <Activity className="h-3 w-3" />
                              ML Detection
                            </div>
                          </div>
                        </div>
                        {alert.status !== "resolved" && alert.status !== "false_alarm" && (
                          <div className="flex gap-2 pt-2 justify-end">
                            <Button size="sm" variant="outline" className="h-7 text-xs px-3" onClick={() => handleAudioListen(alert)}>
                              <Eye className="h-3 w-3 mr-1" />
                              Listen
                            </Button>
                            <Button size="sm" variant="outline" className="h-7 text-xs px-3" onClick={() => handleAudioVerify(alert)}>
                              Verify
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Audio Detection Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-3xl font-bold text-red-600">23</div>
                    <div className="text-sm text-gray-600">Scream Detections</div>
                    <div className="text-xs text-gray-500">Last 24h</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-3xl font-bold text-orange-600">41</div>
                    <div className="text-sm text-gray-600">Help Calls</div>
                    <div className="text-xs text-gray-500">Last 24h</div>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-3xl font-bold text-blue-600">3.2s</div>
                    <div className="text-sm text-gray-600">Avg Response Time</div>
                    <div className="text-xs text-gray-500">Detection to Alert</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-3xl font-bold text-green-600">94%</div>
                    <div className="text-sm text-gray-600">Accuracy Rate</div>
                    <div className="text-xs text-gray-500">Verified Detections</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Volunteers Tab */}
          <TabsContent value="volunteers" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserCheck className="h-5 w-5" />
                    Active Volunteers Network
                  </CardTitle>
                  <CardDescription>
                    Community-based first responders ready to assist tourists
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { 
                        id: 'vol-001', 
                        name: 'Ramesh Kumar', 
                        type: 'Shopkeeper', 
                        location: 'India Gate Market', 
                        distance: '0.3 km',
                        rating: 4.8, 
                        responses: 45, 
                        status: 'available',
                        capabilities: ['Local Knowledge', 'First Aid', 'Hindi/English']
                      },
                      { 
                        id: 'vol-002', 
                        name: 'Mohammed Ali', 
                        type: 'Taxi Driver', 
                        location: 'CP Metro Station', 
                        distance: '0.7 km',
                        rating: 4.9, 
                        responses: 78, 
                        status: 'responding',
                        capabilities: ['Transportation', 'Local Knowledge', 'Multiple Languages']
                      },
                      { 
                        id: 'vol-003', 
                        name: 'Dr. Priya Sharma', 
                        type: 'Medical Professional', 
                        location: 'City Hospital', 
                        distance: '1.2 km',
                        rating: 5.0, 
                        responses: 23, 
                        status: 'available',
                        capabilities: ['Medical Aid', 'Emergency Response', 'English/Hindi']
                      },
                      { 
                        id: 'vol-004', 
                        name: 'Suresh Gupta', 
                        type: 'Local Guide', 
                        location: 'Red Fort Area', 
                        distance: '2.1 km',
                        rating: 4.6, 
                        responses: 67, 
                        status: 'busy',
                        capabilities: ['Tourism Guide', 'Historical Knowledge', 'Multiple Languages']
                      }
                    ].map((volunteer, index) => (
                      <div key={index} className="border border-border rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${
                              volunteer.status === 'available' ? 'bg-green-500' : 
                              volunteer.status === 'responding' ? 'bg-blue-500' : 'bg-gray-400'
                            }`} />
                            <div>
                              <div className="font-medium">{volunteer.name}</div>
                              <div className="text-sm text-gray-600">{volunteer.type} • {volunteer.location}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-1">
                              <span className="text-sm font-medium">{volunteer.rating}</span>
                              <span className="text-yellow-500">★</span>
                            </div>
                            <div className="text-xs text-gray-500">{volunteer.responses} responses</div>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-1">
                          {volunteer.capabilities.map((cap, capIndex) => (
                            <Badge key={capIndex} variant="outline" className="text-xs">
                              {cap}
                            </Badge>
                          ))}
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {volunteer.distance} away
                            </div>
                            <Badge variant={volunteer.status === 'available' ? 'default' : volunteer.status === 'responding' ? 'secondary' : 'outline'}>
                              {volunteer.status}
                            </Badge>
                          </div>
                          {volunteer.status === 'available' && (
                            <div className="flex gap-2 justify-end mt-2">
                              <Button size="sm" variant="outline" className="h-7 text-xs px-3" onClick={() => handleVolunteerContact(volunteer)}>
                                Contact
                              </Button>
                              <Button size="sm" className="h-7 text-xs px-3" onClick={() => handleVolunteerRequest(volunteer)}>
                                Request Help
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Network Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">127</div>
                      <div className="text-sm text-gray-600">Total Volunteers</div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Available Now</span>
                        <span className="font-medium text-green-600">89</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Currently Responding</span>
                        <span className="font-medium text-blue-600">12</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Busy/Offline</span>
                        <span className="font-medium text-gray-600">26</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t">
                      <h4 className="font-medium mb-2">Coverage Areas</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Tourist Districts</span>
                          <span className="text-green-600">95%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Transport Hubs</span>
                          <span className="text-green-600">87%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Heritage Sites</span>
                          <span className="text-yellow-600">72%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Commercial Areas</span>
                          <span className="text-green-600">91%</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t">
                      <h4 className="font-medium mb-2">Response Metrics</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Avg Response Time</span>
                          <span className="font-medium">4.2 min</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Success Rate</span>
                          <span className="text-green-600">94%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Tourist Satisfaction</span>
                          <span className="text-green-600">4.7/5</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Volunteer Activities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { volunteer: 'Mohammed Ali', action: 'Provided transportation assistance', tourist: 'John Smith', time: '5 min ago', status: 'completed' },
                    { volunteer: 'Dr. Priya Sharma', action: 'Medical first aid assistance', tourist: 'Sarah Wilson', time: '12 min ago', status: 'completed' },
                    { volunteer: 'Ramesh Kumar', action: 'Local directions and guidance', tourist: 'David Chen', time: '18 min ago', status: 'completed' },
                    { volunteer: 'Suresh Gupta', action: 'Historical site information', tourist: 'Maria Garcia', time: '25 min ago', status: 'in_progress' }
                  ].map((activity, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${activity.status === 'completed' ? 'bg-green-500' : 'bg-blue-500'}`} />
                        <div>
                          <div className="font-medium text-sm">{activity.volunteer}</div>
                          <div className="text-xs text-gray-600">{activity.action}</div>
                          <div className="text-xs text-gray-500">Assisted: {activity.tourist}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-500">{activity.time}</div>
                        <Badge variant={activity.status === 'completed' ? 'outline' : 'default'} className="text-xs">
                          {activity.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Groups Tab */}
          <TabsContent value="groups" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Tourist Group Monitoring
                </CardTitle>
                <CardDescription>
                  Real-time tracking of tourist groups with proximity and safety monitoring
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { name: 'Delhi Heritage Tour', members: 4, status: 'active', cohesion: 85, alerts: 0 },
                    { name: 'Golden Triangle Tour', members: 3, status: 'active', cohesion: 95, alerts: 0 },
                    { name: 'Cultural Walk', members: 6, status: 'separated', cohesion: 45, alerts: 2 },
                    { name: 'Photography Tour', members: 5, status: 'geofence_breach', cohesion: 70, alerts: 1 }
                  ].map((group, index) => (
                    <div key={index} className="border border-border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="font-medium">{group.name}</div>
                        <Badge variant={group.status === 'active' ? 'default' : 'destructive'}>
                          {group.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Members: {group.members}</span>
                          <span>Alerts: {group.alerts}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm">Cohesion:</span>
                          <Progress value={group.cohesion} className="flex-1" />
                          <span className="text-sm">{group.cohesion}%</span>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" className="w-full" onClick={() => handleGroupDetails(group)}>
                        View Details
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Evidence Tab */}
          <TabsContent value="evidence" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Blockchain Evidence Vault
                </CardTitle>
                <CardDescription>
                  Tamper-proof evidence storage with cryptographic verification
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { type: 'Location Trail', case: 'Tourist Harassment', verified: true, size: '2.3 KB' },
                    { type: 'Alert Log', case: 'Tourist Harassment', verified: true, size: '1.8 KB' },
                    { type: 'CCTV Footage', case: 'Theft Report', verified: true, size: '45.2 MB' },
                    { type: 'Audio Recording', case: 'Distress Call', verified: false, size: '8.7 MB' }
                  ].map((evidence, index) => (
                    <div key={index} className="border border-border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="font-medium">{evidence.type}</div>
                        <Badge variant={evidence.verified ? 'default' : 'secondary'}>
                          {evidence.verified ? 'Verified' : 'Pending'}
                        </Badge>
                      </div>
                      <div className="space-y-2 text-sm">
                        <div>Case: {evidence.case}</div>
                        <div>Size: {evidence.size}</div>
                        <div className="text-xs text-gray-500">
                          Hash: 0x{Math.random().toString(16).substr(2, 8)}...
                        </div>
                      </div>
                      <Button size="sm" variant="outline" className="w-full" onClick={() => handleEvidenceView(evidence)}>
                        View Evidence
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Health Tab */}
          <TabsContent value="health" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5" />
                  IoT Health Monitoring
                </CardTitle>
                <CardDescription>
                  Real-time vital signs monitoring from wearable devices
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { user: 'John Smith', device: 'Smart Band', heartRate: 72, temp: 36.8, battery: 85, status: 'normal' },
                    { user: 'Sarah Wilson', device: 'Smart Watch', heartRate: 125, temp: 37.2, battery: 92, status: 'elevated_hr' },
                    { user: 'David Chen', device: 'Fitness Band', heartRate: 68, temp: 36.5, battery: 67, status: 'normal' },
                    { user: 'Maria Garcia', device: 'Medical Device', heartRate: 78, temp: 36.9, battery: 23, status: 'low_battery' }
                  ].map((device, index) => (
                    <div key={index} className="border border-border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="font-medium">{device.user}</div>
                        <Badge variant={device.status === 'normal' ? 'default' : 'destructive'}>
                          {device.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="text-sm text-gray-600">{device.device}</div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>HR: {device.heartRate} BPM</div>
                          <div>Temp: {device.temp}°C</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm">Battery:</span>
                          <Progress value={device.battery} className="flex-1" />
                          <span className="text-sm">{device.battery}%</span>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" className="w-full" onClick={() => handleHealthDetails(device)}>
                        View Details
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Patrol Tab */}
          <TabsContent value="patrol" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Live Patrol Unit Tracking
                  </CardTitle>
                  <CardDescription>
                    Real-time GPS tracking and intelligent dispatch system
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { 
                        id: 'patrol-001',
                        callSign: 'Alpha-1',
                        officers: ['Inspector Rajesh Kumar', 'Constable Priya Sharma'],
                        location: 'India Gate Area',
                        coordinates: '28.6139°N, 77.2090°E',
                        status: 'available',
                        speed: 0,
                        lastUpdate: '30 sec ago',
                        assignedCase: null,
                        eta: null,
                        equipment: ['Radio', 'First Aid', 'GPS', 'Body Camera']
                      },
                      { 
                        id: 'patrol-002',
                        callSign: 'Bravo-2',
                        officers: ['SI Amit Singh'],
                        location: 'En route to CP Metro',
                        coordinates: '28.6129°N, 77.2295°E',
                        status: 'responding',
                        speed: 25,
                        lastUpdate: '15 sec ago',
                        assignedCase: 'Emergency Alert #001',
                        eta: 8,
                        equipment: ['Radio', 'First Aid', 'GPS']
                      },
                      { 
                        id: 'patrol-003',
                        callSign: 'Charlie-3',
                        officers: ['Inspector Sunita Devi', 'Constable Vikram Yadav'],
                        location: 'Red Fort Parking',
                        coordinates: '28.6289°N, 77.2065°E',
                        status: 'busy',
                        speed: 15,
                        lastUpdate: '45 sec ago',
                        assignedCase: 'Investigation #045',
                        eta: null,
                        equipment: ['Radio', 'First Aid', 'GPS', 'Body Camera', 'Breathalyzer']
                      },
                      { 
                        id: 'patrol-004',
                        callSign: 'Delta-4',
                        officers: ['Constable Ravi Kumar'],
                        location: 'Chandni Chowk Market',
                        coordinates: '28.6506°N, 77.2334°E',
                        status: 'offline',
                        speed: 0,
                        lastUpdate: '15 min ago',
                        assignedCase: null,
                        eta: null,
                        equipment: ['Radio', 'GPS']
                      }
                    ].map((patrol, index) => (
                      <div key={index} className="border border-border rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${
                              patrol.status === 'available' ? 'bg-green-500' : 
                              patrol.status === 'responding' ? 'bg-blue-500 animate-pulse' : 
                              patrol.status === 'busy' ? 'bg-orange-500' : 'bg-gray-400'
                            }`} />
                            <div>
                              <div className="font-medium text-lg">{patrol.callSign}</div>
                              <div className="text-sm text-gray-600">{patrol.officers.join(', ')}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge variant={
                              patrol.status === 'available' ? 'default' : 
                              patrol.status === 'responding' ? 'secondary' : 
                              patrol.status === 'busy' ? 'outline' : 'destructive'
                            }>
                              {patrol.status}
                            </Badge>
                            {patrol.eta && (
                              <div className="text-xs text-blue-600 mt-1">ETA: {patrol.eta} min</div>
                            )}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Location:</span>
                            <div className="font-medium">{patrol.location}</div>
                            <div className="text-xs text-gray-500">{patrol.coordinates}</div>
                          </div>
                          <div>
                            <span className="text-gray-600">Speed:</span>
                            <div className="font-medium">{patrol.speed} km/h</div>
                            <div className="text-xs text-gray-500">Last update: {patrol.lastUpdate}</div>
                          </div>
                        </div>

                        {patrol.assignedCase && (
                          <div className="p-2 bg-blue-50 rounded border-l-2 border-blue-500">
                            <div className="text-sm font-medium">Assigned Case:</div>
                            <div className="text-xs text-gray-600">{patrol.assignedCase}</div>
                          </div>
                        )}
                        
                        <div className="flex flex-wrap gap-1 mb-2">
                          {patrol.equipment.map((item, itemIndex) => (
                            <Badge key={itemIndex} variant="outline" className="text-xs">
                              {item}
                            </Badge>
                          ))}
                        </div>
                        
                        <div className="flex gap-2 justify-end mt-2 flex-wrap">
                          <Button size="sm" variant="outline" className="h-7 text-xs px-3" onClick={() => handleTrackPatrol(patrol)}>
                            <MapPin className="h-3 w-3 mr-1" />
                            Track
                          </Button>
                          <Button size="sm" variant="outline" className="h-7 text-xs px-3" onClick={() => handleContactPatrol(patrol)}>
                            <Radio className="h-3 w-3 mr-1" />
                            Contact
                          </Button>
                          {patrol.status === 'available' && (
                            <Button size="sm" className="h-7 text-xs px-3" onClick={() => handleDispatchPatrol(patrol)}>
                              Dispatch
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Patrol Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">8</div>
                      <div className="text-sm text-gray-600">Active Patrol Units</div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Available</span>
                        <span className="font-medium text-green-600">3</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Responding</span>
                        <span className="font-medium text-blue-600">2</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Busy</span>
                        <span className="font-medium text-orange-600">2</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Offline</span>
                        <span className="font-medium text-gray-600">1</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t">
                      <h4 className="font-medium mb-2">Performance Metrics</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Avg Response Time</span>
                          <span className="font-medium text-green-600">6.2 min</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Cases Resolved Today</span>
                          <span className="font-medium">23</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Coverage Area</span>
                          <span className="font-medium">94.2%</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t">
                      <h4 className="font-medium mb-2">Recent Dispatches</h4>
                      <div className="space-y-2">
                        <div className="text-xs p-2 bg-blue-50 rounded border-l-2 border-blue-500">
                          <div className="font-medium">Bravo-2 Dispatched</div>
                          <div className="text-gray-600">Emergency at CP Metro</div>
                        </div>
                        <div className="text-xs p-2 bg-green-50 rounded border-l-2 border-green-500">
                          <div className="font-medium">Alpha-1 Available</div>
                          <div className="text-gray-600">Case resolved at India Gate</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Active Emergency Cases</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { id: 'case-001', type: 'Tourist Harassment', location: 'CP Metro Station', priority: 'high', assignedTo: 'Bravo-2', status: 'responding', time: '5 min ago' },
                    { id: 'case-002', type: 'Medical Emergency', location: 'Red Fort Area', priority: 'critical', assignedTo: 'Charlie-3', status: 'investigating', time: '12 min ago' },
                    { id: 'case-003', type: 'Lost Tourist', location: 'Chandni Chowk', priority: 'medium', assignedTo: 'Unassigned', status: 'pending', time: '8 min ago' },
                    { id: 'case-004', type: 'Theft Report', location: 'India Gate', priority: 'medium', assignedTo: 'Alpha-1', status: 'resolved', time: '25 min ago' }
                  ].map((case_, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className={`w-2 h-2 rounded-full ${
                          case_.status === 'responding' ? 'bg-blue-500 animate-pulse' : 
                          case_.status === 'investigating' ? 'bg-orange-500' : 
                          case_.status === 'pending' ? 'bg-red-500' : 'bg-green-500'
                        }`} />
                        <div>
                          <div className="font-medium text-sm">{case_.type}</div>
                          <div className="text-xs text-gray-600">{case_.location}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant={case_.priority === 'critical' ? 'destructive' : case_.priority === 'high' ? 'secondary' : 'outline'} className="text-xs mb-1">
                          {case_.priority}
                        </Badge>
                        <div className="text-xs text-gray-500">{case_.assignedTo}</div>
                        <div className="text-xs text-gray-500">{case_.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* CCTV Tab */}
          <TabsContent value="cctv" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Camera className="h-5 w-5" />
                    CCTV Camera Network
                  </CardTitle>
                  <CardDescription>
                    Live camera feeds and AI-powered surveillance monitoring
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { 
                        id: 'cam-001',
                        name: 'India Gate - North Entrance',
                        location: 'India Gate Tourist Area',
                        coordinates: '28.6129°N, 77.2295°E',
                        status: 'online',
                        type: 'PTZ Dome',
                        resolution: '1920x1080',
                        fps: 30,
                        lastMotion: '2 min ago',
                        alerts: 1,
                        recording: true,
                        nightVision: true
                      },
                      { 
                        id: 'cam-002',
                        name: 'Connaught Place - Central Park',
                        location: 'CP Commercial Area',
                        coordinates: '28.6304°N, 77.2177°E',
                        status: 'online',
                        type: 'Fixed Dome',
                        resolution: '1920x1080',
                        fps: 25,
                        lastMotion: '5 min ago',
                        alerts: 0,
                        recording: true,
                        nightVision: true
                      },
                      { 
                        id: 'cam-003',
                        name: 'Red Fort - Main Gate',
                        location: 'Heritage Site Entrance',
                        coordinates: '28.6562°N, 77.2410°E',
                        status: 'online',
                        type: 'Bullet Camera',
                        resolution: '1280x720',
                        fps: 20,
                        lastMotion: '1 min ago',
                        alerts: 2,
                        recording: true,
                        nightVision: false
                      },
                      { 
                        id: 'cam-004',
                        name: 'Chandni Chowk - Market Area',
                        location: 'Traditional Market',
                        coordinates: '28.6506°N, 77.2334°E',
                        status: 'maintenance',
                        type: 'PTZ Camera',
                        resolution: '1920x1080',
                        fps: 0,
                        lastMotion: 'N/A',
                        alerts: 0,
                        recording: false,
                        nightVision: true
                      }
                    ].map((camera, index) => (
                      <div key={index} className="border border-border rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${
                              camera.status === 'online' ? 'bg-green-500' : 
                              camera.status === 'maintenance' ? 'bg-orange-500' : 'bg-red-500'
                            }`} />
                            <div>
                              <div className="font-medium">{camera.name}</div>
                              <div className="text-sm text-gray-600">{camera.location}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge variant={camera.status === 'online' ? 'default' : 'destructive'}>
                              {camera.status}
                            </Badge>
                            {camera.alerts > 0 && (
                              <div className="text-xs text-red-600 mt-1">{camera.alerts} alert(s)</div>
                            )}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Type:</span>
                            <div className="font-medium">{camera.type}</div>
                          </div>
                          <div>
                            <span className="text-gray-600">Resolution:</span>
                            <div className="font-medium">{camera.resolution}</div>
                          </div>
                          <div>
                            <span className="text-gray-600">FPS:</span>
                            <div className="font-medium">{camera.fps}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1">
                            <div className={`w-2 h-2 rounded-full ${camera.recording ? 'bg-red-500' : 'bg-gray-400'}`} />
                            <span>{camera.recording ? 'Recording' : 'Not Recording'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            <span>{camera.nightVision ? 'Night Vision' : 'Day Only'}</span>
                          </div>
                          <div className="text-gray-600">
                            Last motion: {camera.lastMotion}
                          </div>
                        </div>
                        
                        <div className="flex gap-2 justify-end mt-2 flex-wrap">
                          {camera.status === 'online' && (
                            <>
                              <Button size="sm" variant="outline" className="h-7 text-xs px-3" onClick={() => handleLiveView(camera)}>
                                <Eye className="h-3 w-3 mr-1" />
                                Live View
                              </Button>
                              <Button size="sm" variant="outline" className="h-7 text-xs px-3" onClick={() => handleCCTVControls(camera)}>
                                <Activity className="h-3 w-3 mr-1" />
                                Controls
                              </Button>
                            </>
                          )}
                          <Button size="sm" variant="outline" className="h-7 text-xs px-3" onClick={() => handleCCTVSettings(camera)}>
                            Settings
                          </Button>
                          {camera.alerts > 0 && (
                            <Button size="sm" className="h-7 text-xs px-3 bg-red-600 hover:bg-red-700" onClick={() => handleCCTVAlerts(camera)}>
                              View Alerts
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Camera Network Stats
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">24</div>
                      <div className="text-sm text-gray-600">Total Cameras</div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Online</span>
                        <span className="font-medium text-green-600">21</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Maintenance</span>
                        <span className="font-medium text-orange-600">2</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Offline</span>
                        <span className="font-medium text-red-600">1</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t">
                      <h4 className="font-medium mb-2">AI Detection Stats</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Motion Detections</span>
                          <span className="font-medium">847</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Face Recognitions</span>
                          <span className="font-medium">234</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Crowd Alerts</span>
                          <span className="text-orange-600">12</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Suspicious Activity</span>
                          <span className="text-red-600">3</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t">
                      <h4 className="font-medium mb-2">Coverage Areas</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Tourist Areas</span>
                          <span className="text-green-600">98%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Transport Hubs</span>
                          <span className="text-green-600">92%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Heritage Sites</span>
                          <span className="text-yellow-600">85%</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t">
                      <h4 className="font-medium mb-2">Recent Alerts</h4>
                      <div className="space-y-2">
                        <div className="text-xs p-2 bg-red-50 rounded border-l-2 border-red-500">
                          <div className="font-medium">Suspicious Activity</div>
                          <div className="text-gray-600">Red Fort - Main Gate</div>
                        </div>
                        <div className="text-xs p-2 bg-orange-50 rounded border-l-2 border-orange-500">
                          <div className="font-medium">Crowd Detected</div>
                          <div className="text-gray-600">India Gate - North</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Live Camera Feeds</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[
                    { name: 'India Gate North', status: 'Live', activity: 'Normal Traffic' },
                    { name: 'CP Central Park', status: 'Live', activity: 'Tourist Group Detected' },
                    { name: 'Red Fort Gate', status: 'Live', activity: 'High Activity' },
                    { name: 'Lotus Temple', status: 'Live', activity: 'Normal Traffic' },
                    { name: 'Humayun Tomb', status: 'Live', activity: 'Low Activity' },
                    { name: 'Qutub Minar', status: 'Live', activity: 'Normal Traffic' }
                  ].map((feed, index) => (
                    <div key={index} className="border border-border rounded-lg p-3 space-y-2">
                      <div className="aspect-video bg-gray-900 rounded flex items-center justify-center">
                        <div className="text-white text-center">
                          <Camera className="h-8 w-8 mx-auto mb-2" />
                          <div className="text-sm">{feed.name}</div>
                          <div className="text-xs text-green-400">{feed.status}</div>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="text-sm font-medium">{feed.activity}</div>
                        <Button size="sm" variant="outline" className="h-6 text-xs">
                          Fullscreen
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="offline">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wifi className="h-5 w-5" />
                  Offline Safety Mode
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>Offline safety features and mesh networking...</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Footer App Bar */}
        <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6 mt-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="text-center lg:text-left">
              <p className="text-sm font-medium text-gray-700">🛡️ Advanced Tourist Safety Dashboard</p>
              <p className="text-xs text-gray-500">Powered by AI, Blockchain & IoT • Real-time monitoring • Predictive analytics</p>
            </div>
            <div className="flex items-center justify-center lg:justify-end gap-3 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>System Online</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>Last Updated: {new Date().toLocaleTimeString()}</span>
              </div>
              <div className="flex items-center gap-1">
                <Activity className="h-3 w-3" />
                <span>{realTimeStats.activeTourists || 0} Active Users</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Emergency/Chat Button */}
      <div className="fixed bottom-6 left-6 z-50 sm:hidden">
        <Button 
          className="h-14 w-14 rounded-full bg-red-600 hover:bg-red-700 shadow-2xl hover:shadow-red-500/25 transition-all duration-300 hover:scale-110"
          onClick={() => {
            console.log('Mobile emergency button clicked!');
            // In a real implementation, this would trigger emergency protocols
          }}
        >
          <AlertTriangle className="h-6 w-6 text-white animate-pulse" />
        </Button>
      </div>

      {/* AI Chatbot Floating Interface */}
      <div className="fixed bottom-6 left-6 z-50 hidden sm:block">
        {isChatOpen && (
          <div className="mb-4 w-96 h-96 bg-white rounded-lg shadow-2xl border border-gray-200 flex flex-col">
            {/* Chat Header */}
            <div className="flex items-center justify-between p-4 border-b bg-blue-600 text-white rounded-t-lg">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span className="font-medium">AI Safety Assistant</span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0 text-white hover:bg-blue-700"
                  onClick={toggleVoice}
                  title={voiceEnabled ? 'Disable Voice' : 'Enable Voice'}
                >
                  {voiceEnabled ? '🔊' : '🔇'}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0 text-white hover:bg-blue-700"
                  onClick={testVoice}
                  title="Test Voice"
                >
                  🎤
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0 text-white hover:bg-blue-700"
                  onClick={() => setIsChatOpen(false)}
                >
                  ✕
                </Button>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.length === 0 ? (
                <div className="text-center text-gray-500 text-sm">
                  <div className="mb-2">🤖</div>
                  <p>AI Safety Assistant ready!</p>
                  <p className="text-xs">Ask me about tourist dangers, patrol status, or system alerts.</p>
                </div>
              ) : (
                chatMessages.map((message, index) => (
                  <div key={message.id || index} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-2 rounded-lg text-sm ${
                      message.type === 'user' 
                        ? 'bg-blue-600 text-white' 
                        : message.type === 'alert'
                        ? 'bg-red-50 border border-red-200 text-red-800'
                        : message.type === 'system'
                        ? 'bg-green-50 border border-green-200 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      <div className="flex items-start gap-2">
                        {message.type !== 'user' && (
                          <div className="text-xs mt-1">
                            {message.type === 'alert' ? '🚨' : message.type === 'system' ? '✅' : '🤖'}
                          </div>
                        )}
                        <div className="flex-1">
                          <div>{message.content}</div>
                          <div className="text-xs opacity-70 mt-1">
                            {new Date(message.timestamp).toLocaleTimeString()}
                            {message.spoken && ' 🔊'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                  placeholder="Ask about tourist safety..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <Button
                  size="sm"
                  onClick={sendChatMessage}
                  disabled={!chatInput.trim()}
                  className="px-3"
                >
                  Send
                </Button>
              </div>
              <div className="flex gap-2 mt-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => aiChatbot.sendUserMessage('Show me active danger alerts')}
                  className="text-xs h-6"
                >
                  Danger Alerts
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => aiChatbot.sendUserMessage('What is the current system status?')}
                  className="text-xs h-6"
                >
                  System Status
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => aiChatbot.sendUserMessage('Show patrol units')}
                  className="text-xs h-6"
                >
                  Patrols
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Chat Toggle Button */}
        <Button
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg relative"
        >
          <div className="text-xl sm:text-2xl">🤖</div>
          {chatMessages.filter(m => !m.acknowledged && m.type === 'alert').length > 0 && (
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center text-white">
              {chatMessages.filter(m => !m.acknowledged && m.type === 'alert').length}
            </div>
          )}
        </Button>
      </div>

      {/* Modal Components */}
      
      {/* Patrol Tracking Modal */}
      {isTrackingModal && selectedPatrol && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Track Patrol Unit</h3>
              <Button variant="ghost" size="sm" onClick={() => setIsTrackingModal(false)}>✕</Button>
            </div>
            <div className="space-y-4">
              <div>
                <div className="font-medium">{selectedPatrol.callSign}</div>
                <div className="text-sm text-gray-600">{selectedPatrol.officers.join(', ')}</div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-600">Current Location</div>
                  <div className="font-medium">{selectedPatrol.location}</div>
                  <div className="text-xs text-gray-500">{selectedPatrol.coordinates}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Speed</div>
                  <div className="font-medium">{selectedPatrol.speed} km/h</div>
                </div>
              </div>
              <div className="h-48 bg-gray-100 rounded flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <div className="text-sm text-gray-600">Live GPS Tracking</div>
                  <div className="text-xs text-gray-500">Real-time location updates</div>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <Button className="flex-1">Enable Live Tracking</Button>
                <Button variant="outline" className="flex-1">View Route History</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Patrol Contact Modal */}
      {isContactModal && selectedPatrol && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Contact Patrol Unit</h3>
              <Button variant="ghost" size="sm" onClick={() => setIsContactModal(false)}>✕</Button>
            </div>
            <div className="space-y-4">
              <div>
                <div className="font-medium">{selectedPatrol.callSign}</div>
                <div className="text-sm text-gray-600">{selectedPatrol.officers.join(', ')}</div>
                <div className="text-xs text-gray-500">Status: {selectedPatrol.status}</div>
              </div>
              <div className="space-y-3">
                <Button className="w-full flex items-center gap-2">
                  <Radio className="h-4 w-4" />
                  Radio Communication
                </Button>
                <Button variant="outline" className="w-full flex items-center gap-2">
                  <Smartphone className="h-4 w-4" />
                  Send SMS Alert
                </Button>
                <Button variant="outline" className="w-full flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Emergency Signal
                </Button>
              </div>
              <div>
                <label className="text-sm text-gray-600">Quick Message</label>
                <textarea 
                  className="w-full mt-1 p-2 border rounded text-sm" 
                  rows={3} 
                  placeholder="Type your message to the patrol unit..."
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button className="flex-1">Send Message</Button>
                <Button variant="outline" className="flex-1">Call Now</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Patrol Dispatch Modal */}
      {isDispatchModal && selectedPatrol && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Dispatch Patrol Unit</h3>
              <Button variant="ghost" size="sm" onClick={() => setIsDispatchModal(false)}>✕</Button>
            </div>
            <div className="space-y-4">
              <div>
                <div className="font-medium">{selectedPatrol.callSign}</div>
                <div className="text-sm text-gray-600">{selectedPatrol.officers.join(', ')}</div>
              </div>
              <div>
                <label className="text-sm text-gray-600">Incident Type</label>
                <select className="w-full mt-1 p-2 border rounded">
                  <option>Tourist Harassment</option>
                  <option>Medical Emergency</option>
                  <option>Theft Report</option>
                  <option>Lost Tourist</option>
                  <option>Suspicious Activity</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-600">Priority Level</label>
                <select className="w-full mt-1 p-2 border rounded">
                  <option>Critical</option>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-600">Destination</label>
                <input 
                  type="text" 
                  className="w-full mt-1 p-2 border rounded" 
                  placeholder="Enter location or coordinates"
                />
              </div>
              <div>
                <label className="text-sm text-gray-600">Instructions</label>
                <textarea 
                  className="w-full mt-1 p-2 border rounded text-sm" 
                  rows={3} 
                  placeholder="Special instructions for the patrol unit..."
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button className="flex-1 bg-red-600 hover:bg-red-700">Dispatch Now</Button>
                <Button variant="outline" className="flex-1">Schedule</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CCTV Live View Modal */}
      {isLiveViewModal && selectedCamera && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Live Camera Feed</h3>
              <Button variant="ghost" size="sm" onClick={() => handleCloseLiveView()}>✕</Button>
            </div>
            <div className="space-y-4">
              <div>
                <div className="font-medium">{selectedCamera.name}</div>
                <div className="text-sm text-gray-600">{selectedCamera.location}</div>
              </div>
              <div className="aspect-video bg-gray-900 rounded flex items-center justify-center">
                <div className="text-white text-center">
                  <Camera className="h-16 w-16 mx-auto mb-4" />
                  <div className="text-lg mb-2">Live Feed Active</div>
                  <div className="text-sm text-green-400">🔴 Recording • {selectedCamera.resolution} • {selectedCamera.fps} FPS</div>
                  <div className="text-xs text-gray-400 mt-2">Camera ID: {selectedCamera.id}</div>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div className="text-center">
                  <div className="text-gray-600">Status</div>
                  <div className="font-medium text-green-600">{selectedCamera.status}</div>
                </div>
                <div className="text-center">
                  <div className="text-gray-600">Type</div>
                  <div className="font-medium">{selectedCamera.type}</div>
                </div>
                <div className="text-center">
                  <div className="text-gray-600">Night Vision</div>
                  <div className="font-medium">{selectedCamera.nightVision ? 'Enabled' : 'Disabled'}</div>
                </div>
                <div className="text-center">
                  <div className="text-gray-600">Last Motion</div>
                  <div className="font-medium">{selectedCamera.lastMotion}</div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleTakeSnapshot}>Take Screenshot</Button>
                <Button variant="outline">Start Recording</Button>
                <Button variant="outline">Download Feed</Button>
                <Button variant="outline">Share Link</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CCTV Controls Modal */}
      {isCCTVControlsModal && selectedCamera && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Camera Controls</h3>
              <Button variant="ghost" size="sm" onClick={() => setIsCCTVControlsModal(false)}>✕</Button>
            </div>
            <div className="space-y-4">
              <div>
                <div className="font-medium">{selectedCamera.name}</div>
                <div className="text-sm text-gray-600">{selectedCamera.type}</div>
              </div>
              
              {selectedCamera.type.includes('PTZ') && (
                <div>
                  <div className="text-sm text-gray-600 mb-2">Pan/Tilt/Zoom Controls</div>
                  <div className="grid grid-cols-3 gap-2">
                    <div></div>
                    <Button variant="outline" size="sm" onClick={() => handleCameraControl('tilt', -10)}>↑</Button>
                    <div></div>
                    <Button variant="outline" size="sm" onClick={() => handleCameraControl('pan', -10)}>←</Button>
                    <Button variant="outline" size="sm" onClick={handleCameraReset}>⌂</Button>
                    <Button variant="outline" size="sm" onClick={() => handleCameraControl('pan', 10)}>→</Button>
                    <div></div>
                    <Button variant="outline" size="sm" onClick={() => handleCameraControl('tilt', 10)}>↓</Button>
                    <div></div>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => handleCameraControl('zoom', 10)}>Zoom In</Button>
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => handleCameraControl('zoom', -10)}>Zoom Out</Button>
                  </div>
                </div>
              )}
              
              <div>
                <div className="text-sm text-gray-600 mb-2">Camera Settings</div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Brightness</span>
                    <input type="range" className="w-24" min="0" max="100" defaultValue="50" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Contrast</span>
                    <input type="range" className="w-24" min="0" max="100" defaultValue="50" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Saturation</span>
                    <input type="range" className="w-24" min="0" max="100" defaultValue="50" />
                  </div>
                </div>
              </div>
              
              <div className="space-y-3 pt-4">
                <Button className="w-full" onClick={handlePresetSave}>Save Preset Position</Button>
                <Button variant="outline" className="w-full" onClick={handleCameraReset}>Reset to Default</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CCTV Settings Modal */}
      {isCCTVSettingsModal && selectedCamera && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Camera Settings</h3>
              <Button variant="ghost" size="sm" onClick={() => setIsCCTVSettingsModal(false)}>✕</Button>
            </div>
            <div className="space-y-4">
              <div>
                <div className="font-medium">{selectedCamera.name}</div>
                <div className="text-sm text-gray-600">ID: {selectedCamera.id}</div>
              </div>
              
              <div>
                <label className="text-sm text-gray-600">Resolution</label>
                <select className="w-full mt-1 p-2 border rounded">
                  <option>1920x1080 (Full HD)</option>
                  <option>1280x720 (HD)</option>
                  <option>640x480 (SD)</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm text-gray-600">Frame Rate</label>
                <select className="w-full mt-1 p-2 border rounded">
                  <option>30 FPS</option>
                  <option>25 FPS</option>
                  <option>20 FPS</option>
                  <option>15 FPS</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm text-gray-600">Recording Quality</label>
                <select className="w-full mt-1 p-2 border rounded">
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Motion Detection</span>
                  <input type="checkbox" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Night Vision Auto</span>
                  <input type="checkbox" defaultChecked={selectedCamera.nightVision} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Audio Recording</span>
                  <input type="checkbox" />
                </div>
              </div>
              
              <div className="flex gap-3 pt-4">
                <Button className="flex-1" onClick={handleSaveSettings}>Save Settings</Button>
                <Button variant="outline" className="flex-1" onClick={handleResetSettings}>Reset to Default</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CCTV Alerts Modal */}
      {isCCTVAlertsModal && selectedCamera && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Camera Alerts</h3>
              <Button variant="ghost" size="sm" onClick={() => setIsCCTVAlertsModal(false)}>✕</Button>
            </div>
            <div className="space-y-4">
              <div>
                <div className="font-medium">{selectedCamera.name}</div>
                <div className="text-sm text-gray-600">{selectedCamera.alerts} active alert(s)</div>
              </div>
              
              <div className="space-y-3">
                {cctvSystem.getAlertsByCamera(selectedCamera.id, 10).map((alert, index) => (
                  <div key={alert.id} className="border rounded p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-sm capitalize">{alert.type.replace('_', ' ')}</div>
                      <Badge variant={alert.confidence > 0.8 ? 'destructive' : alert.confidence > 0.6 ? 'secondary' : 'outline'}>
                        {Math.round(alert.confidence * 100)}%
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-600 mb-2">{alert.description}</div>
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-gray-500">{new Date(alert.timestamp).toLocaleTimeString()}</div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="h-6 text-xs" onClick={() => handleViewAlert(alert)}>View</Button>
                        <Button size="sm" variant="outline" className="h-6 text-xs" onClick={() => handleDismissAlert(alert)}>Dismiss</Button>
                      </div>
                    </div>
                  </div>
                ))}
                {cctvSystem.getAlertsByCamera(selectedCamera.id, 10).length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
                    <p>No alerts for this camera</p>
                  </div>
                )}
              </div>
              
              <div className="flex gap-2">
                <Button className="flex-1" onClick={handleMarkAllReviewed}>Mark All as Reviewed</Button>
                <Button variant="outline">Export Report</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Audio Verify Modal */}
      {isAudioVerifyModal && selectedAudioAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Verify Audio Alert</h3>
              <Button variant="ghost" size="sm" onClick={() => setIsAudioVerifyModal(false)}>✕</Button>
            </div>
            <div className="space-y-4">
              <div>
                <div className="font-medium">{selectedAudioAlert.type}</div>
                <div className="text-sm text-gray-600">{selectedAudioAlert.location}</div>
                <div className="text-xs text-gray-500">Confidence: {selectedAudioAlert.confidence}%</div>
              </div>
              
              <div className="p-4 bg-gray-50 rounded">
                <div className="text-sm text-gray-600 mb-2">ML Analysis Results</div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Audio Pattern Match</span>
                    <span className="text-sm font-medium">{selectedAudioAlert.confidence}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Background Noise Level</span>
                    <span className="text-sm font-medium">Low</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Audio Quality</span>
                    <span className="text-sm font-medium">Good</span>
                  </div>
                </div>
              </div>
              
              <div>
                <label className="text-sm text-gray-600">Verification Decision</label>
                <select className="w-full mt-1 p-2 border rounded">
                  <option>Confirmed - Real Emergency</option>
                  <option>False Positive - Not Emergency</option>
                  <option>Uncertain - Needs Review</option>
                  <option>Invalid - Poor Audio Quality</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm text-gray-600">Notes</label>
                <textarea 
                  className="w-full mt-1 p-2 border rounded text-sm" 
                  rows={3} 
                  placeholder="Add verification notes..."
                />
              </div>
              
              <div className="flex gap-2">
                <Button className="flex-1">Submit Verification</Button>
                <Button variant="outline">Need More Info</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Audio Listen Modal */}
      {isAudioListenModal && selectedAudioAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Listen to Audio</h3>
              <Button variant="ghost" size="sm" onClick={() => setIsAudioListenModal(false)}>✕</Button>
            </div>
            <div className="space-y-4">
              <div>
                <div className="font-medium">{selectedAudioAlert.type}</div>
                <div className="text-sm text-gray-600">{selectedAudioAlert.location}</div>
                <div className="text-xs text-gray-500">{selectedAudioAlert.time}</div>
              </div>
              
              <div className="p-4 bg-gray-900 rounded text-white text-center">
                <Mic className="h-12 w-12 mx-auto mb-3" />
                <div className="text-lg mb-2">Audio Recording</div>
                <div className="text-sm text-gray-300">Duration: 00:15 • Quality: High</div>
              </div>
              
              <div className="flex items-center justify-center gap-4">
                <Button size="sm" variant="outline">⏮️</Button>
                <Button size="lg" className="w-16 h-16 rounded-full">▶️</Button>
                <Button size="sm" variant="outline">⏭️</Button>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Volume</span>
                  <span>80%</span>
                </div>
                <input type="range" className="w-full" min="0" max="100" defaultValue="80" />
              </div>
              
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
                <div className="text-sm text-yellow-800">
                  ⚠️ This audio contains potentially distressing content. Listen with caution.
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button className="flex-1">Download Audio</Button>
                <Button variant="outline">Generate Transcript</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Group Details Modal */}
      {isGroupDetailsModal && selectedGroup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Group Details</h3>
              <Button variant="ghost" size="sm" onClick={() => setIsGroupDetailsModal(false)}>✕</Button>
            </div>
            <div className="space-y-4">
              <div>
                <div className="font-medium text-lg">{selectedGroup.name}</div>
                <div className="text-sm text-gray-600">{selectedGroup.members} members</div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-600">Status</div>
                  <Badge variant={selectedGroup.status === 'active' ? 'default' : 'destructive'}>
                    {selectedGroup.status.replace('_', ' ')}
                  </Badge>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Alerts</div>
                  <div className="font-medium">{selectedGroup.alerts} active</div>
                </div>
              </div>

              <div>
                <div className="text-sm text-gray-600 mb-2">Group Cohesion</div>
                <div className="flex items-center gap-2">
                  <Progress value={selectedGroup.cohesion} className="flex-1" />
                  <span className="text-sm font-medium">{selectedGroup.cohesion}%</span>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {selectedGroup.cohesion > 80 ? 'Excellent cohesion' : 
                   selectedGroup.cohesion > 60 ? 'Good cohesion' : 
                   selectedGroup.cohesion > 40 ? 'Moderate cohesion' : 'Poor cohesion - attention needed'}
                </div>
              </div>

              <div>
                <div className="text-sm text-gray-600 mb-2">Group Members</div>
                <div className="space-y-2">
                  {['Group Leader', 'Member 1', 'Member 2', 'Member 3', 'Member 4', 'Member 5'].slice(0, selectedGroup.members).map((member, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span className="text-sm">{member}</span>
                      </div>
                      <div className="text-xs text-gray-500">Present</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-sm text-gray-600 mb-2">Location & Safety</div>
                <div className="p-3 bg-blue-50 rounded">
                  <div className="text-sm">Current Location: Tourist Area</div>
                  <div className="text-xs text-gray-600">Last update: 30 seconds ago</div>
                  <div className="text-xs text-gray-600">GPS Accuracy: High</div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1">Track Live</Button>
                <Button variant="outline">Send Message</Button>
                <Button variant="outline">Emergency Alert</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Volunteer Contact Modal */}
      {isVolunteerContactModal && selectedVolunteer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Contact Volunteer</h3>
              <Button variant="ghost" size="sm" onClick={() => setIsVolunteerContactModal(false)}>✕</Button>
            </div>
            <div className="space-y-4">
              <div>
                <div className="font-medium">{selectedVolunteer.name}</div>
                <div className="text-sm text-gray-600">{selectedVolunteer.type}</div>
                <div className="text-xs text-gray-500">{selectedVolunteer.location} • {selectedVolunteer.distance} away</div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{selectedVolunteer.rating}</span>
                <span className="text-yellow-500">★</span>
                <span className="text-xs text-gray-500">({selectedVolunteer.responses} responses)</span>
              </div>

              <div>
                <div className="text-sm text-gray-600 mb-2">Capabilities</div>
                <div className="flex flex-wrap gap-1">
                  {selectedVolunteer.capabilities.map((cap: string, index: number) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {cap}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Button className="w-full flex items-center gap-2">
                  <Smartphone className="h-4 w-4" />
                  Call Volunteer
                </Button>
                <Button variant="outline" className="w-full flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Send SMS
                </Button>
                <Button variant="outline" className="w-full flex items-center gap-2">
                  <Radio className="h-4 w-4" />
                  Radio Contact
                </Button>
              </div>

              <div>
                <label className="text-sm text-gray-600">Message</label>
                <textarea 
                  className="w-full mt-1 p-2 border rounded text-sm" 
                  rows={3} 
                  placeholder="Type your message to the volunteer..."
                />
              </div>

              <div className="flex gap-2">
                <Button className="flex-1">Send Message</Button>
                <Button variant="outline">Schedule Call</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Volunteer Request Modal */}
      {isVolunteerRequestModal && selectedVolunteer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Request Help</h3>
              <Button variant="ghost" size="sm" onClick={() => setIsVolunteerRequestModal(false)}>✕</Button>
            </div>
            <div className="space-y-4">
              <div>
                <div className="font-medium">{selectedVolunteer.name}</div>
                <div className="text-sm text-gray-600">{selectedVolunteer.type} • {selectedVolunteer.location}</div>
                <div className="text-xs text-gray-500">ETA: ~{Math.ceil(parseFloat(selectedVolunteer.distance) * 3)} minutes</div>
              </div>

              <div>
                <label className="text-sm text-gray-600">Type of Assistance Needed</label>
                <select className="w-full mt-1 p-2 border rounded">
                  <option>Tourist Guidance</option>
                  <option>Medical Assistance</option>
                  <option>Transportation Help</option>
                  <option>Translation Services</option>
                  <option>Emergency Support</option>
                  <option>Local Information</option>
                </select>
              </div>

              <div>
                <label className="text-sm text-gray-600">Priority Level</label>
                <select className="w-full mt-1 p-2 border rounded">
                  <option>Low - General Assistance</option>
                  <option>Medium - Urgent Help Needed</option>
                  <option>High - Emergency Situation</option>
                </select>
              </div>

              <div>
                <label className="text-sm text-gray-600">Tourist Location</label>
                <input 
                  type="text" 
                  className="w-full mt-1 p-2 border rounded" 
                  placeholder="Current location or landmark"
                  defaultValue="India Gate Tourist Area"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Situation Description</label>
                <textarea 
                  className="w-full mt-1 p-2 border rounded text-sm" 
                  rows={3} 
                  placeholder="Describe the situation and what help is needed..."
                />
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                <div className="text-sm text-blue-800">
                  ℹ️ The volunteer will be notified immediately and can accept or decline this request.
                </div>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1 bg-red-600 hover:bg-red-700">Send Request</Button>
                <Button variant="outline">Save Draft</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Evidence View Modal */}
      {isEvidenceViewModal && selectedEvidence && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Evidence Details</h3>
              <Button variant="ghost" size="sm" onClick={() => setIsEvidenceViewModal(false)}>✕</Button>
            </div>
            <div className="space-y-4">
              <div>
                <div className="font-medium text-lg">{selectedEvidence.type}</div>
                <div className="text-sm text-gray-600">Case: {selectedEvidence.case}</div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-600">Verification Status</div>
                  <Badge variant={selectedEvidence.verified ? 'default' : 'secondary'}>
                    {selectedEvidence.verified ? 'Verified' : 'Pending Verification'}
                  </Badge>
                </div>
                <div>
                  <div className="text-sm text-gray-600">File Size</div>
                  <div className="font-medium">{selectedEvidence.size}</div>
                </div>
              </div>

              <div>
                <div className="text-sm text-gray-600 mb-2">Blockchain Information</div>
                <div className="p-3 bg-gray-50 rounded font-mono text-xs">
                  <div>Hash: 0x{Math.random().toString(16).substr(2, 64)}</div>
                  <div className="mt-1">Block: #{Math.floor(Math.random() * 1000000)}</div>
                  <div className="mt-1">Timestamp: {new Date().toISOString()}</div>
                </div>
              </div>

              <div className="aspect-video bg-gray-900 rounded flex items-center justify-center">
                <div className="text-white text-center">
                  <Database className="h-16 w-16 mx-auto mb-4" />
                  <div className="text-lg mb-2">Evidence Preview</div>
                  <div className="text-sm text-gray-300">{selectedEvidence.type} • {selectedEvidence.size}</div>
                  <div className="text-xs text-gray-400 mt-2">
                    {selectedEvidence.verified ? '✅ Cryptographically Verified' : '⏳ Pending Verification'}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-sm text-gray-600 mb-2">Chain of Custody</div>
                <div className="space-y-2">
                  {[
                    { action: 'Evidence Collected', user: 'System Auto-Collector', time: '2024-01-20 14:30' },
                    { action: 'Hash Generated', user: 'Blockchain System', time: '2024-01-20 14:31' },
                    { action: 'Stored on Polygon', user: 'Smart Contract', time: '2024-01-20 14:32' },
                    { action: 'Verification Pending', user: 'Legal Team', time: '2024-01-20 14:35' }
                  ].map((entry, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded text-xs">
                      <div>
                        <div className="font-medium">{entry.action}</div>
                        <div className="text-gray-600">{entry.user}</div>
                      </div>
                      <div className="text-gray-500">{entry.time}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1">Download Evidence</Button>
                <Button variant="outline">Verify Hash</Button>
                <Button variant="outline">Legal Export</Button>
                <Button variant="outline">Share Secure Link</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Health Details Modal */}
      {isHealthDetailsModal && selectedHealthDevice && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Health Device Details</h3>
              <Button variant="ghost" size="sm" onClick={() => setIsHealthDetailsModal(false)}>✕</Button>
            </div>
            <div className="space-y-4">
              <div>
                <div className="font-medium text-lg">{selectedHealthDevice.user}</div>
                <div className="text-sm text-gray-600">{selectedHealthDevice.device}</div>
                <div className="text-xs text-gray-500">Device Status: {selectedHealthDevice.status.replace('_', ' ')}</div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-red-50 rounded-lg">
                  <Heart className="h-8 w-8 mx-auto mb-2 text-red-600" />
                  <div className="text-2xl font-bold text-red-600">{selectedHealthDevice.heartRate}</div>
                  <div className="text-xs text-gray-600">BPM</div>
                  <div className="text-xs text-gray-500">
                    {selectedHealthDevice.heartRate > 100 ? 'Elevated' : selectedHealthDevice.heartRate < 60 ? 'Low' : 'Normal'}
                  </div>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <div className="text-2xl font-bold text-blue-600">{selectedHealthDevice.temp}°</div>
                  <div className="text-xs text-gray-600">Celsius</div>
                  <div className="text-xs text-gray-500">
                    {selectedHealthDevice.temp > 37.0 ? 'Fever' : selectedHealthDevice.temp < 36.0 ? 'Low' : 'Normal'}
                  </div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <Activity className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <div className="text-2xl font-bold text-green-600">{selectedHealthDevice.battery}</div>
                  <div className="text-xs text-gray-600">Battery %</div>
                  <div className="text-xs text-gray-500">
                    {selectedHealthDevice.battery < 20 ? 'Critical' : selectedHealthDevice.battery < 50 ? 'Low' : 'Good'}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-sm text-gray-600 mb-2">24-Hour Health Trends</div>
                <div className="h-32 bg-gray-100 rounded flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <TrendingUp className="h-8 w-8 mx-auto mb-2" />
                    <div className="text-sm">Health Trend Chart</div>
                    <div className="text-xs">Heart rate, temperature, activity over time</div>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-sm text-gray-600 mb-2">Health Alerts & Notifications</div>
                <div className="space-y-2">
                  {selectedHealthDevice.status !== 'normal' && (
                    <div className="p-2 bg-red-50 border border-red-200 rounded text-sm">
                      <div className="font-medium text-red-800">
                        {selectedHealthDevice.status === 'elevated_hr' ? '⚠️ Elevated Heart Rate Detected' : 
                         selectedHealthDevice.status === 'low_battery' ? '🔋 Low Battery Warning' : '⚠️ Health Alert'}
                      </div>
                      <div className="text-red-600 text-xs">
                        {selectedHealthDevice.status === 'elevated_hr' ? 'Heart rate above normal range for extended period' : 
                         selectedHealthDevice.status === 'low_battery' ? 'Device battery critically low - needs charging' : 'Attention required'}
                      </div>
                    </div>
                  )}
                  <div className="p-2 bg-green-50 border border-green-200 rounded text-sm">
                    <div className="font-medium text-green-800">✅ Device Connected</div>
                    <div className="text-green-600 text-xs">Real-time monitoring active</div>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-sm text-gray-600 mb-2">Emergency Contacts</div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-blue-600" />
                      <span className="text-sm">Emergency Services</span>
                    </div>
                    <Button size="sm" variant="outline" className="h-6 text-xs">Call 112</Button>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-red-600" />
                      <span className="text-sm">Medical Emergency</span>
                    </div>
                    <Button size="sm" variant="outline" className="h-6 text-xs">Call 108</Button>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-sm text-gray-600 mb-2">Device Information</div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Device Type:</span>
                    <div className="font-medium">{selectedHealthDevice.device}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Connection:</span>
                    <div className="font-medium text-green-600">Bluetooth 5.0</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Last Sync:</span>
                    <div className="font-medium">2 min ago</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Data Quality:</span>
                    <div className="font-medium text-green-600">Excellent</div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1">Export Health Data</Button>
                <Button variant="outline">Configure Alerts</Button>
                <Button variant="outline">Share with Doctor</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Emergency Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <Button 
          size="lg" 
          className="h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-red-600 hover:bg-red-700 shadow-2xl hover:shadow-red-500/25 transition-all duration-300 hover:scale-110"
          onClick={() => {
            console.log('Emergency button clicked!');
            // In a real implementation, this would trigger emergency protocols
          }}
        >
          <AlertTriangle className="h-6 w-6 sm:h-8 sm:w-8 text-white animate-pulse" />
        </Button>
      </div>

      {/* Loading Overlay for Better UX */}
      {false && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 shadow-2xl">
            <div className="flex items-center space-x-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="text-lg font-medium">Loading safety systems...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
