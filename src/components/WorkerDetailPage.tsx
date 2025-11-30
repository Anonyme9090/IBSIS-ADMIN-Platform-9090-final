import { User, Screen } from '../App';
import DashboardLayout from './DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { 
  ArrowLeft,
  Award,
  TrendingUp,
  Shield,
  Zap,
  Activity,
  Clock,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useState } from 'react';
import { toast } from 'sonner@2.0.3';

interface WorkerDetailPageProps {
  user: User;
  workerId: number;
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

// Mock worker data
const workersData: Record<number, any> = {
  1: {
    id: 1,
    name: 'John Martinez',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    department: 'Assembly Line A',
    role: 'Senior Technician',
    safetyScore: 72,
    cyberScore: 85,
    energyScore: 90,
    globalBRI: 82,
    badges: ['Safety Star', 'Energy Saver'],
    recentActivity: [
      { time: '2 min ago', type: 'safety', event: 'Unsafe posture detected', status: 'alert' },
      { time: '2 hours ago', type: 'safety', event: 'PPE check completed', status: 'success' },
      { time: '4 hours ago', type: 'energy', event: 'Equipment powered down properly', status: 'success' },
      { time: '1 day ago', type: 'cyber', event: 'Security training completed', status: 'success' },
      { time: '2 days ago', type: 'safety', event: 'Safety drill participation', status: 'success' }
    ]
  },
  2: {
    id: 2,
    name: 'Sarah Chen',
    photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
    department: 'IT Operations',
    role: 'Security Analyst',
    safetyScore: 95,
    cyberScore: 68,
    energyScore: 88,
    globalBRI: 84,
    badges: ['Cyber Guardian', 'Safety Star'],
    recentActivity: [
      { time: '15 min ago', type: 'cyber', event: 'Unauthorized access attempt', status: 'alert' },
      { time: '1 hour ago', type: 'cyber', event: 'Password updated', status: 'success' },
      { time: '3 hours ago', type: 'safety', event: 'Workstation ergonomics check', status: 'success' },
      { time: '1 day ago', type: 'cyber', event: '2FA enabled', status: 'success' },
      { time: '2 days ago', type: 'energy', event: 'Reduced idle time on systems', status: 'success' }
    ]
  },
  3: {
    id: 3,
    name: 'Mike Johnson',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
    department: 'Production Floor',
    role: 'Production Operator',
    safetyScore: 88,
    cyberScore: 82,
    energyScore: 65,
    globalBRI: 78,
    badges: ['Safety Star'],
    recentActivity: [
      { time: '32 min ago', type: 'energy', event: 'Energy waste detected - Station 12', status: 'alert' },
      { time: '2 hours ago', type: 'safety', event: 'Safety inspection passed', status: 'success' },
      { time: '5 hours ago', type: 'cyber', event: 'System login authenticated', status: 'success' },
      { time: '1 day ago', type: 'energy', event: 'Equipment left running overnight', status: 'warning' },
      { time: '2 days ago', type: 'safety', event: 'First aid training completed', status: 'success' }
    ]
  },
  4: {
    id: 4,
    name: 'Emma Wilson',
    photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop',
    department: 'Warehouse',
    role: 'Warehouse Coordinator',
    safetyScore: 70,
    cyberScore: 90,
    energyScore: 92,
    globalBRI: 84,
    badges: ['Energy Saver', 'Cyber Guardian'],
    recentActivity: [
      { time: '1 hour ago', type: 'safety', event: 'PPE violation - Missing helmet', status: 'alert' },
      { time: '3 hours ago', type: 'energy', event: 'Energy efficient route planning', status: 'success' },
      { time: '6 hours ago', type: 'cyber', event: 'Secure data handling protocol followed', status: 'success' },
      { time: '1 day ago', type: 'safety', event: 'Forklift safety check', status: 'success' },
      { time: '2 days ago', type: 'energy', event: 'LED lighting optimization', status: 'success' }
    ]
  },
  5: {
    id: 5,
    name: 'David Lee',
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop',
    department: 'Security',
    role: 'Security Officer',
    safetyScore: 92,
    cyberScore: 75,
    energyScore: 85,
    globalBRI: 84,
    badges: ['Safety Star', 'Cyber Guardian'],
    recentActivity: [
      { time: '2 hours ago', type: 'cyber', event: 'Suspicious login pattern', status: 'alert' },
      { time: '4 hours ago', type: 'safety', event: 'Perimeter inspection completed', status: 'success' },
      { time: '7 hours ago', type: 'cyber', event: 'Access logs reviewed', status: 'success' },
      { time: '1 day ago', type: 'safety', event: 'Emergency drill coordination', status: 'success' },
      { time: '2 days ago', type: 'energy', event: 'Security system power optimization', status: 'success' }
    ]
  }
};

const trendData = [
  { week: 'W1', safety: 75, cyber: 80, energy: 85 },
  { week: 'W2', safety: 73, cyber: 82, energy: 87 },
  { week: 'W3', safety: 70, cyber: 83, energy: 88 },
  { week: 'W4', safety: 72, cyber: 85, energy: 90 }
];

export default function WorkerDetailPage({ user, workerId, onNavigate, onLogout }: WorkerDetailPageProps) {
  const [feedback, setFeedback] = useState('');
  const worker = workersData[workerId];

  if (!worker) {
    return (
      <DashboardLayout user={user} currentScreen="worker-detail" onNavigate={onNavigate} onLogout={onLogout}>
        <div className="p-6">
          <p className="text-slate-400">Worker not found</p>
        </div>
      </DashboardLayout>
    );
  }

  const handleSendFeedback = () => {
    if (!feedback.trim()) {
      toast.error('Feedback Required', {
        description: 'Please enter feedback before sending.'
      });
      return;
    }
    
    toast.success('Feedback Sent', {
      description: `Feedback sent to ${worker.name} successfully.`
    });
    setFeedback('');
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-400';
    if (score >= 75) return 'text-blue-400';
    if (score >= 60) return 'text-amber-400';
    return 'text-red-400';
  };

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case 'Safety Star': return 'bg-amber-500/10 text-amber-400 border-amber-500/50';
      case 'Energy Saver': return 'bg-green-500/10 text-green-400 border-green-500/50';
      case 'Cyber Guardian': return 'bg-blue-500/10 text-blue-400 border-blue-500/50';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/50';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'safety': return <Shield className="w-4 h-4 text-amber-400" />;
      case 'cyber': return <Shield className="w-4 h-4 text-blue-400" />;
      case 'energy': return <Zap className="w-4 h-4 text-green-400" />;
      default: return <Activity className="w-4 h-4 text-slate-400" />;
    }
  };

  const getActivityStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle2 className="w-4 h-4 text-green-400" />;
      case 'alert': return <AlertTriangle className="w-4 h-4 text-red-400" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      default: return <Clock className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <DashboardLayout user={user} currentScreen="worker-detail" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-6 space-y-6">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => onNavigate('dashboard')}
          className="text-slate-400 hover:text-slate-100"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>

        {/* Worker Profile Header */}
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              <img
                src={worker.photo}
                alt={worker.name}
                className="w-32 h-32 rounded-full object-cover border-4 border-slate-800"
              />
              <div className="flex-1">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div>
                    <h1 className="text-slate-100 mb-1">{worker.name}</h1>
                    <p className="text-slate-400">{worker.role} • {worker.department}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {worker.badges.map((badge: string, index: number) => (
                      <Badge key={index} variant="outline" className={getBadgeColor(badge)}>
                        <Award className="w-3 h-3 mr-1" />
                        {badge}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-slate-800/50 rounded-lg">
                    <p className="text-slate-500 text-sm mb-1">Safety Score</p>
                    <p className={`text-2xl ${getScoreColor(worker.safetyScore)}`}>
                      {worker.safetyScore}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-800/50 rounded-lg">
                    <p className="text-slate-500 text-sm mb-1">Cyber Score</p>
                    <p className={`text-2xl ${getScoreColor(worker.cyberScore)}`}>
                      {worker.cyberScore}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-800/50 rounded-lg">
                    <p className="text-slate-500 text-sm mb-1">Energy Score</p>
                    <p className={`text-2xl ${getScoreColor(worker.energyScore)}`}>
                      {worker.energyScore}
                    </p>
                  </div>
                  <div className="p-3 bg-slate-800/50 rounded-lg">
                    <p className="text-slate-500 text-sm mb-1">Global BRI</p>
                    <p className={`text-2xl ${getScoreColor(worker.globalBRI)}`}>
                      {worker.globalBRI}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* BRI Trend Chart */}
          <div className="lg:col-span-2">
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader>
                <CardTitle className="text-slate-100 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-400" />
                  BRI Trend Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="week" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1e293b', 
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        color: '#f1f5f9'
                      }} 
                    />
                    <Legend />
                    <Line type="monotone" dataKey="safety" stroke="#f59e0b" strokeWidth={2} name="Safety" />
                    <Line type="monotone" dataKey="cyber" stroke="#3b82f6" strokeWidth={2} name="Cyber" />
                    <Line type="monotone" dataKey="energy" stroke="#10b981" strokeWidth={2} name="Energy" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Supervisor Feedback */}
          <div>
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader>
                <CardTitle className="text-slate-100">Supervisor Notes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Add coaching message or feedback..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="bg-slate-800/50 border-slate-700 text-slate-100 placeholder:text-slate-500"
                  rows={6}
                  disabled={user.role === 'viewer'}
                />
                {user.role !== 'viewer' && (
                  <Button
                    onClick={handleSendFeedback}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Send Feedback
                  </Button>
                )}
                {user.role === 'viewer' && (
                  <p className="text-sm text-slate-500 text-center">
                    Viewers cannot send feedback
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Activity Timeline */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-100 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-400" />
              Recent Activity Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {worker.recentActivity.map((activity: any, index: number) => (
                <div key={index} className="flex items-start gap-4 p-3 bg-slate-800/30 rounded-lg">
                  <div className="mt-0.5">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-slate-100">{activity.event}</p>
                        <p className="text-sm text-slate-500 mt-1">{activity.time}</p>
                      </div>
                      <div>
                        {getActivityStatusIcon(activity.status)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
