import { useState } from 'react';
import { User, Screen } from '../App';
import DashboardLayout from './DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Progress } from './ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Users,
  Search,
  UserPlus,
  Battery,
  BatteryLow,
  BatteryWarning,
  Shield,
  Zap,
  AlertTriangle,
  TrendingUp,
  Award,
  Filter,
  Download,
  ChevronRight,
  Activity,
  HardHat
} from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import WorkerDetailDrawer from './WorkerDetailDrawer';

interface WorkersPageProps {
  user: User;
  onNavigate: (screen: Screen, workerId?: number) => void;
  onLogout: () => void;
}

// Mock workers data
const workersData = [
  {
    id: 1,
    name: 'Worker 1',
    jobTitle: 'Assembly Technician',
    department: 'Assembly Line A',
    shift: 'Morning',
    avatar: '',
    bri: 68,
    safetyScore: 65,
    cyberScore: 75,
    energyScore: 72,
    status: 'critical',
    batteryLevel: 15,
    lastAlert: 'Unsafe posture detected',
    lastBadge: 'Safety Star',
    deviceId: 'DEV-001-A',
    email: 'worker1@ibsis.com',
    phone: '+1 (555) 0101',
    activeAlerts: 3
  },
  {
    id: 2,
    name: 'Worker 2',
    jobTitle: 'IT Security Analyst',
    department: 'IT Operations',
    shift: 'Morning',
    avatar: '',
    bri: 92,
    safetyScore: 90,
    cyberScore: 95,
    energyScore: 91,
    status: 'active',
    batteryLevel: 85,
    lastAlert: 'None',
    lastBadge: 'Cyber Guardian',
    deviceId: 'DEV-002-B',
    email: 'worker2@ibsis.com',
    phone: '+1 (555) 0102',
    activeAlerts: 0
  },
  {
    id: 3,
    name: 'Worker 3',
    jobTitle: 'Production Operator',
    department: 'Production Floor',
    shift: 'Afternoon',
    avatar: '',
    bri: 78,
    safetyScore: 82,
    cyberScore: 70,
    energyScore: 82,
    status: 'warning',
    batteryLevel: 45,
    lastAlert: 'Energy waste - Station 12',
    lastBadge: 'Energy Saver',
    deviceId: 'DEV-003-C',
    email: 'worker3@ibsis.com',
    phone: '+1 (555) 0103',
    activeAlerts: 1
  },
  {
    id: 4,
    name: 'Worker 4',
    jobTitle: 'Warehouse Supervisor',
    department: 'Warehouse',
    shift: 'Morning',
    avatar: '',
    bri: 72,
    safetyScore: 68,
    cyberScore: 78,
    energyScore: 70,
    status: 'warning',
    batteryLevel: 92,
    lastAlert: 'PPE violation',
    lastBadge: 'Team Leader',
    deviceId: 'DEV-004-D',
    email: 'worker4@ibsis.com',
    phone: '+1 (555) 0104',
    activeAlerts: 2
  },
  {
    id: 5,
    name: 'Worker 5',
    jobTitle: 'Security Officer',
    department: 'Security',
    shift: 'Night',
    avatar: '',
    bri: 88,
    safetyScore: 85,
    cyberScore: 90,
    energyScore: 89,
    status: 'active',
    batteryLevel: 78,
    lastAlert: 'None',
    lastBadge: 'Night Shift Champion',
    deviceId: 'DEV-005-E',
    email: 'worker5@ibsis.com',
    phone: '+1 (555) 0105',
    activeAlerts: 0
  },
  {
    id: 6,
    name: 'Worker 6',
    jobTitle: 'Quality Inspector',
    department: 'Quality Control',
    shift: 'Morning',
    avatar: '',
    bri: 95,
    safetyScore: 96,
    cyberScore: 93,
    energyScore: 96,
    status: 'active',
    batteryLevel: 88,
    lastAlert: 'None',
    lastBadge: 'Excellence Award',
    deviceId: 'DEV-006-F',
    email: 'worker6@ibsis.com',
    phone: '+1 (555) 0106',
    activeAlerts: 0
  },
  {
    id: 7,
    name: 'Worker 7',
    jobTitle: 'Maintenance Tech',
    department: 'Maintenance',
    shift: 'Afternoon',
    avatar: '',
    bri: 82,
    safetyScore: 80,
    cyberScore: 78,
    energyScore: 88,
    status: 'active',
    batteryLevel: 65,
    lastAlert: 'None',
    lastBadge: 'Reliability Star',
    deviceId: 'DEV-007-G',
    email: 'worker7@ibsis.com',
    phone: '+1 (555) 0107',
    activeAlerts: 0
  },
  {
    id: 8,
    name: 'Worker 8',
    jobTitle: 'Assembly Lead',
    department: 'Assembly Line B',
    shift: 'Morning',
    avatar: '',
    bri: 86,
    safetyScore: 88,
    cyberScore: 82,
    energyScore: 88,
    status: 'active',
    batteryLevel: 72,
    lastAlert: 'None',
    lastBadge: 'Team Builder',
    deviceId: 'DEV-008-H',
    email: 'worker8@ibsis.com',
    phone: '+1 (555) 0108',
    activeAlerts: 0
  }
];

// Analytics data
const departmentAvgBRI = [
  { name: 'Quality Control', avgBRI: 95, color: '#10b981' },
  { name: 'IT Operations', avgBRI: 92, color: '#3b82f6' },
  { name: 'Security', avgBRI: 88, color: '#8b5cf6' },
  { name: 'Assembly B', avgBRI: 86, color: '#06b6d4' },
  { name: 'Maintenance', avgBRI: 82, color: '#f59e0b' },
  { name: 'Production', avgBRI: 78, color: '#f97316' },
  { name: 'Warehouse', avgBRI: 72, color: '#ef4444' },
  { name: 'Assembly A', avgBRI: 68, color: '#dc2626' }
];

const badgeDistribution = [
  { name: 'Safety Star', value: 45, color: '#f59e0b' },
  { name: 'Cyber Guardian', value: 28, color: '#3b82f6' },
  { name: 'Energy Saver', value: 35, color: '#10b981' },
  { name: 'Excellence Award', value: 12, color: '#8b5cf6' },
  { name: 'Team Leader', value: 18, color: '#06b6d4' }
];

export default function WorkersPage({ user, onNavigate, onLogout }: WorkersPageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [shiftFilter, setShiftFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedWorker, setSelectedWorker] = useState<typeof workersData[0] | null>(null);

  // Filter workers
  const filteredWorkers = workersData.filter(worker => {
    const matchesSearch = worker.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         worker.deviceId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = departmentFilter === 'all' || worker.department === departmentFilter;
    const matchesShift = shiftFilter === 'all' || worker.shift === shiftFilter;
    const matchesStatus = statusFilter === 'all' || worker.status === statusFilter;
    
    return matchesSearch && matchesDept && matchesShift && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'bg-red-500';
      case 'warning': return 'bg-amber-500';
      case 'active': return 'bg-green-500';
      default: return 'bg-slate-500';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'critical': return 'Critical';
      case 'warning': return 'Warning';
      case 'active': return 'Active';
      default: return 'Offline';
    }
  };

  const getBatteryIcon = (level: number) => {
    if (level < 20) return <BatteryLow className="w-4 h-4 text-red-400 animate-pulse" />;
    if (level < 50) return <BatteryWarning className="w-4 h-4 text-amber-400" />;
    return <Battery className="w-4 h-4 text-green-400" />;
  };

  const getBRIColor = (bri: number) => {
    if (bri >= 85) return 'text-green-400';
    if (bri >= 70) return 'text-blue-400';
    if (bri >= 60) return 'text-amber-400';
    return 'text-red-400';
  };

  const topPerformers = [...workersData].sort((a, b) => b.bri - a.bri).slice(0, 5);

  return (
    <DashboardLayout 
      user={user} 
      currentScreen="workers" 
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <div className="p-6 space-y-6">
        {/* Page Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-slate-100 mb-1 flex items-center gap-2">
              <HardHat className="w-8 h-8 text-blue-400" />
              Workers Monitoring & Insights
            </h1>
            <p className="text-slate-400">Real-time worker tracking, performance metrics, and behavioral analytics</p>
          </div>
          {user.role === 'admin' && (
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <UserPlus className="w-4 h-4 mr-2" />
              Add Worker
            </Button>
          )}
        </div>

        {/* Filters & Search */}
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Search */}
              <div className="lg:col-span-2 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search by name or device ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-slate-800/50 border-slate-700 text-slate-100"
                />
              </div>

              {/* Department Filter */}
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="bg-slate-800/50 border-slate-700 text-slate-100">
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all" className="text-slate-100">All Departments</SelectItem>
                  <SelectItem value="Assembly Line A" className="text-slate-100">Assembly Line A</SelectItem>
                  <SelectItem value="Assembly Line B" className="text-slate-100">Assembly Line B</SelectItem>
                  <SelectItem value="Production Floor" className="text-slate-100">Production Floor</SelectItem>
                  <SelectItem value="Warehouse" className="text-slate-100">Warehouse</SelectItem>
                  <SelectItem value="IT Operations" className="text-slate-100">IT Operations</SelectItem>
                  <SelectItem value="Security" className="text-slate-100">Security</SelectItem>
                  <SelectItem value="Quality Control" className="text-slate-100">Quality Control</SelectItem>
                </SelectContent>
              </Select>

              {/* Shift Filter */}
              <Select value={shiftFilter} onValueChange={setShiftFilter}>
                <SelectTrigger className="bg-slate-800/50 border-slate-700 text-slate-100">
                  <SelectValue placeholder="Shift" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all" className="text-slate-100">All Shifts</SelectItem>
                  <SelectItem value="Morning" className="text-slate-100">Morning</SelectItem>
                  <SelectItem value="Afternoon" className="text-slate-100">Afternoon</SelectItem>
                  <SelectItem value="Night" className="text-slate-100">Night</SelectItem>
                </SelectContent>
              </Select>

              {/* Status Filter */}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="bg-slate-800/50 border-slate-700 text-slate-100">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all" className="text-slate-100">All Status</SelectItem>
                  <SelectItem value="active" className="text-slate-100">Active</SelectItem>
                  <SelectItem value="warning" className="text-slate-100">Warning</SelectItem>
                  <SelectItem value="critical" className="text-slate-100">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm mb-1">Total Workers</p>
                  <p className="text-3xl text-slate-100">{workersData.length}</p>
                </div>
                <div className="p-3 bg-blue-500/10 rounded-lg">
                  <Users className="w-6 h-6 text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm mb-1">Active Now</p>
                  <p className="text-3xl text-green-400">
                    {workersData.filter(w => w.status === 'active').length}
                  </p>
                </div>
                <div className="p-3 bg-green-500/10 rounded-lg">
                  <Activity className="w-6 h-6 text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm mb-1">Critical Alerts</p>
                  <p className="text-3xl text-red-400">
                    {workersData.filter(w => w.status === 'critical').length}
                  </p>
                </div>
                <div className="p-3 bg-red-500/10 rounded-lg">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm mb-1">Avg BRI Score</p>
                  <p className="text-3xl text-blue-400">
                    {Math.round(workersData.reduce((acc, w) => acc + w.bri, 0) / workersData.length)}
                  </p>
                </div>
                <div className="p-3 bg-blue-500/10 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Workers Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-slate-100">
              Workers Overview ({filteredWorkers.length})
            </h2>
            <Button variant="outline" className="bg-slate-800/50 border-slate-700 text-slate-100 hover:bg-slate-800">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredWorkers.map((worker) => (
              <Card key={worker.id} className="bg-slate-900 border-slate-800 hover:border-slate-700 transition-all">
                <CardContent className="p-5">
                  {/* Worker Header */}
                  <div className="flex items-start gap-3 mb-4">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={worker.avatar} />
                      <AvatarFallback className="bg-slate-800 text-slate-300">
                        {worker.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-slate-100 truncate">{worker.name}</h3>
                        <div className={`w-2 h-2 rounded-full ${getStatusColor(worker.status)} animate-pulse`} />
                      </div>
                      <p className="text-sm text-slate-400 truncate">{worker.jobTitle}</p>
                      <p className="text-xs text-slate-500">{worker.department}</p>
                    </div>
                  </div>

                  {/* BRI Score */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-slate-400">BRI Score</span>
                      <span className={`text-xl ${getBRIColor(worker.bri)}`}>
                        {worker.bri}
                      </span>
                    </div>
                    <Progress value={worker.bri} className="h-2 bg-slate-800" />
                  </div>

                  {/* Mini Metrics */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="text-center p-2 bg-slate-800/50 rounded-lg">
                      <Shield className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                      <p className="text-xs text-slate-400">Safety</p>
                      <p className="text-sm text-slate-100">{worker.safetyScore}</p>
                    </div>
                    <div className="text-center p-2 bg-slate-800/50 rounded-lg">
                      <Shield className="w-4 h-4 text-blue-400 mx-auto mb-1" />
                      <p className="text-xs text-slate-400">Cyber</p>
                      <p className="text-sm text-slate-100">{worker.cyberScore}</p>
                    </div>
                    <div className="text-center p-2 bg-slate-800/50 rounded-lg">
                      <Zap className="w-4 h-4 text-green-400 mx-auto mb-1" />
                      <p className="text-xs text-slate-400">Energy</p>
                      <p className="text-sm text-slate-100">{worker.energyScore}</p>
                    </div>
                  </div>

                  {/* Battery & Status */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      {getBatteryIcon(worker.batteryLevel)}
                      <span className="text-sm text-slate-400">{worker.batteryLevel}%</span>
                    </div>
                    <Badge 
                      variant="outline" 
                      className={
                        worker.status === 'critical' 
                          ? 'bg-red-500/10 text-red-400 border-red-500/50'
                          : worker.status === 'warning'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/50'
                          : 'bg-green-500/10 text-green-400 border-green-500/50'
                      }
                    >
                      {getStatusLabel(worker.status)}
                    </Badge>
                  </div>

                  {/* Last Activity */}
                  <div className="mb-4 p-3 bg-slate-800/30 rounded-lg">
                    <p className="text-xs text-slate-500 mb-1">Last Badge Earned</p>
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-amber-400" />
                      <p className="text-sm text-slate-300">{worker.lastBadge}</p>
                    </div>
                  </div>

                  {/* Action Button */}
                  <Button 
                    className="w-full bg-blue-600/10 text-blue-400 border border-blue-500/50 hover:bg-blue-600/20"
                    onClick={() => setSelectedWorker(worker)}
                  >
                    View Details
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Performers */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-slate-100 flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                Top Performers by BRI
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topPerformers.map((worker, index) => (
                  <div key={worker.id} className="flex items-center gap-3 p-3 bg-slate-800/30 rounded-lg">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-800 text-slate-300">
                      {index + 1}
                    </div>
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className="bg-slate-800 text-slate-300">
                        {worker.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-slate-100 text-sm">{worker.name}</p>
                      <p className="text-xs text-slate-400">{worker.department}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg ${getBRIColor(worker.bri)}`}>{worker.bri}</p>
                      <p className="text-xs text-slate-500">BRI</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Department Comparison */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-slate-100">Department BRI Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={departmentAvgBRI} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis type="number" stroke="#94a3b8" domain={[0, 100]} />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" width={100} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      color: '#f1f5f9'
                    }} 
                  />
                  <Bar dataKey="avgBRI" radius={[0, 4, 4, 0]}>
                    {departmentAvgBRI.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Badge Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-slate-100">Badge Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={badgeDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {badgeDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      color: '#f1f5f9'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {badgeDistribution.map((badge, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: badge.color }} />
                    <span className="text-slate-300">{badge.name}</span>
                    <span className="text-slate-400">({badge.value})</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* AI Insights */}
          <Card className="bg-gradient-to-br from-slate-900 via-slate-900 to-blue-900/20 border-slate-800">
            <CardHeader>
              <CardTitle className="text-slate-100 flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-400" />
                AI Insights - This Week
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-slate-800/50 rounded-lg border border-amber-500/20">
                <p className="text-amber-400 text-sm mb-2">⚠️ Top Risk Factor</p>
                <p className="text-slate-200">Assembly Line A shows 15% increase in posture-related safety incidents. Recommend ergonomic assessment.</p>
              </div>
              
              <div className="p-4 bg-slate-800/50 rounded-lg border border-green-500/20">
                <p className="text-green-400 text-sm mb-2">🌟 Most Improved</p>
                <p className="text-slate-200">Sarah Chen achieved 18% improvement in cyber hygiene score through consistent security training.</p>
              </div>

              <div className="p-4 bg-slate-800/50 rounded-lg border border-blue-500/20">
                <p className="text-blue-400 text-sm mb-2">💡 Recommendation</p>
                <p className="text-slate-200">Deploy additional IoT battery chargers in Assembly zones. 3 devices below 30% charge.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Worker Detail Drawer */}
      {selectedWorker && (
        <WorkerDetailDrawer
          worker={selectedWorker}
          userRole={user.role}
          onClose={() => setSelectedWorker(null)}
        />
      )}
    </DashboardLayout>
  );
}
