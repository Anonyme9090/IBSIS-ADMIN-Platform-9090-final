import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Progress } from './ui/progress';
import {
  X,
  Award,
  Shield,
  Zap,
  Activity,
  Battery,
  Mail,
  Phone,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Calendar,
  MessageSquare,
  Star
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface WorkerDetailDrawerProps {
  worker: {
    id: number;
    name: string;
    jobTitle: string;
    department: string;
    shift: string;
    avatar: string;
    bri: number;
    safetyScore: number;
    cyberScore: number;
    energyScore: number;
    status: string;
    batteryLevel: number;
    lastAlert: string;
    lastBadge: string;
    deviceId: string;
    email: string;
    phone: string;
    activeAlerts: number;
  };
  userRole: string;
  onClose: () => void;
}

// Mock historical data
const briHistory = [
  { date: 'Mon', bri: 72, safety: 70, cyber: 75, energy: 71 },
  { date: 'Tue', bri: 70, safety: 68, cyber: 73, energy: 69 },
  { date: 'Wed', bri: 68, safety: 65, cyber: 72, energy: 68 },
  { date: 'Thu', bri: 66, safety: 63, cyber: 70, energy: 65 },
  { date: 'Fri', bri: 68, safety: 65, cyber: 75, energy: 72 },
  { date: 'Sat', bri: 70, safety: 68, cyber: 76, energy: 74 },
  { date: 'Sun', bri: 72, safety: 70, cyber: 77, energy: 75 }
];

const batteryHistory = [
  { day: 'Mon', level: 85 },
  { day: 'Tue', level: 72 },
  { day: 'Wed', level: 58 },
  { day: 'Thu', level: 42 },
  { day: 'Fri', level: 88 },
  { day: 'Sat', level: 76 },
  { day: 'Sun', level: 65 }
];

const badges = [
  { name: 'Safety Star', icon: '🌟', earned: true, progress: 100, description: 'Maintained perfect safety score for 30 days' },
  { name: 'Cyber Guardian', icon: '🛡️', earned: true, progress: 100, description: 'Completed advanced security training' },
  { name: 'Energy Saver', icon: '⚡', earned: true, progress: 100, description: 'Reduced energy consumption by 20%' },
  { name: 'Perfect Week', icon: '💎', earned: false, progress: 71, description: 'Achieve 90+ BRI for 7 consecutive days' },
  { name: 'Team Leader', icon: '👑', earned: false, progress: 45, description: 'Mentor 5 team members successfully' },
  { name: 'Excellence Award', icon: '🏆', earned: false, progress: 30, description: 'Maintain 95+ BRI for 60 days' }
];

const recentActivity = [
  { id: 1, type: 'alert', title: 'Unsafe posture detected', time: '2 hours ago', severity: 'high' },
  { id: 2, type: 'ack', title: 'Safety alert acknowledged', time: '3 hours ago', severity: 'normal' },
  { id: 3, type: 'badge', title: 'Earned Safety Star badge', time: '1 day ago', severity: 'success' },
  { id: 4, type: 'alert', title: 'Extended work period warning', time: '1 day ago', severity: 'medium' },
  { id: 5, type: 'ack', title: 'Break reminder acknowledged', time: '2 days ago', severity: 'normal' },
  { id: 6, type: 'training', title: 'Completed safety module', time: '3 days ago', severity: 'success' },
  { id: 7, type: 'alert', title: 'PPE check reminder', time: '4 days ago', severity: 'low' },
  { id: 8, type: 'ack', title: 'Equipment maintenance logged', time: '5 days ago', severity: 'normal' }
];

export default function WorkerDetailDrawer({ worker, userRole, onClose }: WorkerDetailDrawerProps) {
  const [note, setNote] = useState('');

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'alert': return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      case 'ack': return <CheckCircle2 className="w-4 h-4 text-blue-400" />;
      case 'badge': return <Award className="w-4 h-4 text-amber-400" />;
      case 'training': return <Star className="w-4 h-4 text-green-400" />;
      default: return <Activity className="w-4 h-4 text-slate-400" />;
    }
  };

  const getActivityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-amber-500';
      case 'success': return 'border-l-green-500';
      default: return 'border-l-blue-500';
    }
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full md:w-[600px] lg:w-[700px] bg-slate-950 border-l border-slate-800 z-50 overflow-y-auto">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="w-16 h-16">
                <AvatarImage src={worker.avatar} />
                <AvatarFallback className="bg-slate-800 text-slate-100 text-xl">
                  {worker.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-slate-100 text-2xl mb-1">{worker.name}</h2>
                <p className="text-slate-400">{worker.jobTitle}</p>
                <Badge variant="outline" className="mt-2 bg-blue-500/10 text-blue-400 border-blue-500/50">
                  {worker.department}
                </Badge>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-100"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Contact Info */}
          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-300">{worker.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-300">{worker.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-300">Device: {worker.deviceId}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-300">Shift: {worker.shift}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Status */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="bg-gradient-to-br from-slate-900 to-blue-900/20 border-slate-800">
              <CardContent className="p-4 text-center">
                <p className="text-slate-400 text-sm mb-2">BRI Score</p>
                <p className="text-3xl text-blue-400 mb-2">{worker.bri}</p>
                <div className="flex items-center justify-center gap-1 text-xs text-green-400">
                  <TrendingUp className="w-3 h-3" />
                  +2 this week
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-slate-900 to-amber-900/20 border-slate-800">
              <CardContent className="p-4 text-center">
                <p className="text-slate-400 text-sm mb-2">Active Alerts</p>
                <p className="text-3xl text-amber-400 mb-2">{worker.activeAlerts}</p>
                <p className="text-xs text-slate-500">Requires attention</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-slate-900 to-green-900/20 border-slate-800">
              <CardContent className="p-4 text-center">
                <p className="text-slate-400 text-sm mb-2">Battery</p>
                <p className="text-3xl text-green-400 mb-2">{worker.batteryLevel}%</p>
                <Battery className="w-5 h-5 text-green-400 mx-auto" />
              </CardContent>
            </Card>
          </div>

          {/* Badges Section */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-slate-100 flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                Achievement Badges
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {badges.map((badge, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{badge.icon}</span>
                      <div>
                        <p className={`text-sm ${badge.earned ? 'text-slate-100' : 'text-slate-400'}`}>
                          {badge.name}
                        </p>
                        <p className="text-xs text-slate-500">{badge.description}</p>
                      </div>
                    </div>
                    {badge.earned ? (
                      <Badge className="bg-green-500/10 text-green-400 border-green-500/50">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Earned
                      </Badge>
                    ) : (
                      <span className="text-sm text-amber-400">{badge.progress}%</span>
                    )}
                  </div>
                  {!badge.earned && (
                    <Progress value={badge.progress} className="h-1 bg-slate-800" />
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Performance Metrics */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-slate-100">BRI Trend - Last 7 Days</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={briHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      color: '#f1f5f9'
                    }} 
                  />
                  <Line type="monotone" dataKey="bri" stroke="#3b82f6" strokeWidth={3} name="BRI" />
                  <Line type="monotone" dataKey="safety" stroke="#f59e0b" strokeWidth={2} name="Safety" />
                  <Line type="monotone" dataKey="cyber" stroke="#8b5cf6" strokeWidth={2} name="Cyber" />
                  <Line type="monotone" dataKey="energy" stroke="#10b981" strokeWidth={2} name="Energy" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Detailed Scores */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-slate-100">Performance Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-amber-400" />
                    <span className="text-slate-300">Safety Compliance</span>
                  </div>
                  <span className="text-slate-100">{worker.safetyScore}%</span>
                </div>
                <Progress value={worker.safetyScore} className="h-2 bg-slate-800" />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-blue-400" />
                    <span className="text-slate-300">Cyber Hygiene</span>
                  </div>
                  <span className="text-slate-100">{worker.cyberScore}%</span>
                </div>
                <Progress value={worker.cyberScore} className="h-2 bg-slate-800" />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-green-400" />
                    <span className="text-slate-300">Energy Efficiency</span>
                  </div>
                  <span className="text-slate-100">{worker.energyScore}%</span>
                </div>
                <Progress value={worker.energyScore} className="h-2 bg-slate-800" />
              </div>
            </CardContent>
          </Card>

          {/* Battery History */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-slate-100 flex items-center gap-2">
                <Battery className="w-5 h-5 text-green-400" />
                Device Battery History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={batteryHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="day" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      color: '#f1f5f9'
                    }} 
                  />
                  <Line type="monotone" dataKey="level" stroke="#10b981" strokeWidth={2} name="Battery %" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recent Activity Timeline */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-slate-100 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-400" />
                Recent Activity Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {recentActivity.map((activity) => (
                <div 
                  key={activity.id} 
                  className={`p-3 bg-slate-800/30 rounded-lg border-l-2 ${getActivityColor(activity.severity)}`}
                >
                  <div className="flex items-start gap-3">
                    {getActivityIcon(activity.type)}
                    <div className="flex-1">
                      <p className="text-slate-200 text-sm">{activity.title}</p>
                      <p className="text-slate-500 text-xs mt-1">{activity.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Supervisor Notes */}
          {(userRole === 'admin' || userRole === 'supervisor') && (
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader>
                <CardTitle className="text-slate-100 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-blue-400" />
                  Supervisor Notes & Feedback
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea
                  placeholder="Add notes or feedback for this worker..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="bg-slate-800/50 border-slate-700 text-slate-100 min-h-24"
                />
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                  Save Note
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              className="flex-1 bg-slate-800/50 border-slate-700 text-slate-100 hover:bg-slate-800"
              onClick={onClose}
            >
              Close
            </Button>
            {userRole === 'admin' && (
              <Button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                Edit Worker Profile
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
