import { useState, useEffect } from 'react';
import { User, Screen } from '../App';
import DashboardLayout from './DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { 
  TrendingUp, 
  TrendingDown, 
  Shield, 
  Zap, 
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  User as UserIcon,
  Filter
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import AlertModal from './AlertModal';
import DigitalTwinMap from './DigitalTwinMap';
import { kpiService, alertService, workerService } from '../lib/services';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

interface DashboardPageProps {
  user: User;
  onNavigate: (screen: Screen, workerId?: number) => void;
  onLogout: () => void;
}

// Mock data
const kpiData = [
  {
    title: 'Safety Risk Index',
    value: '72',
    status: 'warning',
    change: -5,
    icon: Shield,
    color: 'text-amber-400'
  },
  {
    title: 'Cyber Behaviour Score',
    value: '88',
    status: 'good',
    change: 8,
    icon: Shield,
    color: 'text-blue-400'
  },
  {
    title: 'Energy Efficiency',
    value: '94',
    status: 'excellent',
    change: 12,
    icon: Zap,
    color: 'text-green-400'
  },
  {
    title: 'Global BRI',
    value: '85',
    status: 'good',
    change: 3,
    icon: Activity,
    color: 'text-blue-400'
  }
];

const alertsData = [
  {
    id: 1,
    type: 'safety',
    title: 'Unsafe posture detected',
    worker: 'John Martinez',
    workerId: 1,
    department: 'Assembly Line A',
    time: '2 min ago',
    severity: 'high',
    acknowledged: false
  },
  {
    id: 2,
    type: 'cyber',
    title: 'Unauthorized access attempt',
    worker: 'Sarah Chen',
    workerId: 2,
    department: 'IT Operations',
    time: '15 min ago',
    severity: 'critical',
    acknowledged: false
  },
  {
    id: 3,
    type: 'energy',
    title: 'Energy waste detected - Station 12',
    worker: 'Mike Johnson',
    workerId: 3,
    department: 'Production Floor',
    time: '32 min ago',
    severity: 'medium',
    acknowledged: false
  },
  {
    id: 4,
    type: 'safety',
    title: 'PPE violation - Missing helmet',
    worker: 'Emma Wilson',
    workerId: 4,
    department: 'Warehouse',
    time: '1 hour ago',
    severity: 'high',
    acknowledged: true
  },
  {
    id: 5,
    type: 'cyber',
    title: 'Suspicious login pattern',
    worker: 'David Lee',
    workerId: 5,
    department: 'Security',
    time: '2 hours ago',
    severity: 'medium',
    acknowledged: true
  }
];

const trendData = [
  { date: 'Mon', safety: 78, cyber: 85, energy: 92 },
  { date: 'Tue', safety: 75, cyber: 82, energy: 90 },
  { date: 'Wed', safety: 73, cyber: 86, energy: 93 },
  { date: 'Thu', safety: 70, cyber: 88, energy: 94 },
  { date: 'Fri', safety: 72, cyber: 88, energy: 94 }
];

const departmentData = [
  { name: 'Assembly', value: 35, color: '#3b82f6' },
  { name: 'Production', value: 25, color: '#f59e0b' },
  { name: 'Warehouse', value: 20, color: '#10b981' },
  { name: 'IT', value: 12, color: '#8b5cf6' },
  { name: 'Other', value: 8, color: '#6b7280' }
];

export default function DashboardPage({ user, onNavigate, onLogout }: DashboardPageProps) {
  const [selectedAlert, setSelectedAlert] = useState<any>(null);
  const [timeRange, setTimeRange] = useState('week');
  const [department, setDepartment] = useState('all');
  const [riskType, setRiskType] = useState('all');
  const [kpiData, setKpiData] = useState<any>(null);
  const [alerts, setAlerts] = useState<any[]>(alertsData);
  const [loading, setLoading] = useState(true);
  const [workers, setWorkers] = useState<Map<string, any>>(new Map());

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [kpis, alertsResponse] = await Promise.all([
        kpiService.getCurrentKPIs(),
        alertService.getAlerts({ status: 'Active', limit: 5 })
      ]);
      
      console.log('KPI data received:', kpis);
      
      // Backend returns data with metric names as keys
      const safetyRisk = kpis['Safety Risk Index'];
      const cyberBehaviour = kpis['Cyber Behaviour Score'];
      const energyEfficiency = kpis['Energy Efficiency Index'];
      const globalBri = kpis['Global BRI'];
      
      setKpiData([
        {
          title: 'Safety Risk Index',
          value: safetyRisk?.value?.toFixed(0) || '0',
          status: (safetyRisk?.value || 0) > 80 ? 'good' : 'warning',
          change: 0, // TODO: Calculate from trends endpoint
          icon: Shield,
          color: 'text-amber-400'
        },
        {
          title: 'Cyber Behaviour Score',
          value: cyberBehaviour?.value?.toFixed(0) || '0',
          status: (cyberBehaviour?.value || 0) > 80 ? 'good' : 'warning',
          change: 0,
          icon: Shield,
          color: 'text-blue-400'
        },
        {
          title: 'Energy Efficiency',
          value: energyEfficiency?.value?.toFixed(0) || '0',
          status: (energyEfficiency?.value || 0) > 80 ? 'excellent' : 'good',
          change: 0,
          icon: Zap,
          color: 'text-green-400'
        },
        {
          title: 'Global BRI',
          value: globalBri?.value?.toFixed(0) || '0',
          status: (globalBri?.value || 0) > 80 ? 'good' : 'warning',
          change: 0,
          icon: Activity,
          color: 'text-blue-400'
        }
      ]);
      
      if (alertsResponse.alerts) {
        setAlerts(alertsResponse.alerts);
        
        // Fetch worker details for alerts that have worker_id
        const workerIds = [...new Set(alertsResponse.alerts
          .filter((a: any) => a.worker_id)
          .map((a: any) => a.worker_id))];
        
        if (workerIds.length > 0) {
          const workerMap = new Map();
          await Promise.all(
            workerIds.map(async (id) => {
              try {
                const worker = await workerService.getWorker(id);
                workerMap.set(id, worker);
              } catch (error) {
                console.error(`Failed to load worker ${id}:`, error);
              }
            })
          );
          setWorkers(workerMap);
        }
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500/10 text-red-400 border-red-500/50';
      case 'high': return 'bg-amber-500/10 text-amber-400 border-amber-500/50';
      case 'medium': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/50';
      default: return 'bg-blue-500/10 text-blue-400 border-blue-500/50';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'safety': return 'bg-amber-500/10 text-amber-400';
      case 'cyber': return 'bg-blue-500/10 text-blue-400';
      case 'energy': return 'bg-green-500/10 text-green-400';
      default: return 'bg-slate-500/10 text-slate-400';
    }
  };

  return (
    <DashboardLayout 
      user={user} 
      currentScreen="dashboard" 
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <div className="p-6 space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-slate-100 mb-1">Dashboard Overview</h1>
          <p className="text-slate-400">Real-time monitoring and insights</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {loading ? (
            Array(4).fill(0).map((_, index) => (
              <Card key={index} className="bg-slate-900 border-slate-800">
                <CardContent className="p-6">
                  <div className="animate-pulse space-y-4">
                    <div className="h-10 bg-slate-800 rounded"></div>
                    <div className="h-8 bg-slate-800 rounded"></div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : kpiData ? (
            kpiData.map((kpi: any, index: number) => {
              const Icon = kpi.icon;
              return (
                <Card key={index} className="bg-slate-900 border-slate-800">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-2 rounded-lg ${kpi.color.replace('text-', 'bg-')}/10`}>
                        <Icon className={`w-5 h-5 ${kpi.color}`} />
                      </div>
                      <div className="flex items-center gap-1 text-sm">
                        {kpi.change > 0 ? (
                          <TrendingUp className="w-4 h-4 text-green-400" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-red-400" />
                        )}
                        <span className={kpi.change > 0 ? 'text-green-400' : 'text-red-400'}>
                          {Math.abs(kpi.change).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm mb-1">{kpi.title}</p>
                      <p className="text-3xl text-slate-100">{kpi.value}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : null}
        </div>

        {/* Filters Bar */}
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <span className="text-slate-400 text-sm">Filters:</span>
              </div>
              
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-40 bg-slate-800/50 border-slate-700 text-slate-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="day" className="text-slate-100">Last 24 hours</SelectItem>
                  <SelectItem value="week" className="text-slate-100">Last 7 days</SelectItem>
                  <SelectItem value="month" className="text-slate-100">Last 30 days</SelectItem>
                </SelectContent>
              </Select>

              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger className="w-48 bg-slate-800/50 border-slate-700 text-slate-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all" className="text-slate-100">All Departments</SelectItem>
                  <SelectItem value="assembly" className="text-slate-100">Assembly Line A</SelectItem>
                  <SelectItem value="production" className="text-slate-100">Production Floor</SelectItem>
                  <SelectItem value="warehouse" className="text-slate-100">Warehouse</SelectItem>
                  <SelectItem value="it" className="text-slate-100">IT Operations</SelectItem>
                </SelectContent>
              </Select>

              <Select value={riskType} onValueChange={setRiskType}>
                <SelectTrigger className="w-40 bg-slate-800/50 border-slate-700 text-slate-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all" className="text-slate-100">All Types</SelectItem>
                  <SelectItem value="safety" className="text-slate-100">Safety</SelectItem>
                  <SelectItem value="cyber" className="text-slate-100">Cyber</SelectItem>
                  <SelectItem value="energy" className="text-slate-100">Energy</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Digital Twin Map */}
        <DigitalTwinMap 
          onWorkerClick={(workerId) => onNavigate('worker-detail', workerId)}
          onZoneClick={(zone) => console.log('Zone clicked:', zone)}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Alerts Feed */}
          <div className="lg:col-span-2">
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader>
                <CardTitle className="text-slate-100 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  Real-Time Alerts Feed
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {alerts.map((alert: any) => (
                  <div
                    key={alert._id}
                    className={`p-4 rounded-lg border ${
                      alert.status === 'Acknowledged' || alert.status === 'Resolved'
                        ? 'bg-slate-800/30 border-slate-800' 
                        : 'bg-slate-800/50 border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={getTypeColor(alert.alert_type?.toLowerCase())}>
                            {alert.alert_type}
                          </Badge>
                          <Badge variant="outline" className={getSeverityColor(alert.severity?.toLowerCase())}>
                            {alert.severity}
                          </Badge>
                          {alert.status === 'Acknowledged' && (
                            <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/50">
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              ACK
                            </Badge>
                          )}
                        </div>
                        <p className="text-slate-100 mb-1">{alert.description}</p>
                        <div className="flex items-center gap-4 text-sm text-slate-400">
                          {alert.worker_id && (
                            <button 
                              onClick={() => onNavigate('worker-detail', parseInt(alert.worker_id))}
                              className="flex items-center gap-1 hover:text-blue-400 transition-colors"
                            >
                              <UserIcon className="w-4 h-4" />
                              {workers.get(alert.worker_id)?.name || `Worker ${alert.worker_id}`}
                            </button>
                          )}
                          <span>{alert.location || 'Unknown'}</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {new Date(alert.created_at).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {alert.status === 'Active' && user.role !== 'viewer' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={async () => {
                              try {
                                const response = await alertService.acknowledgeAlert(alert._id);
                                console.log('Alert acknowledged:', response);
                                
                                // Update the alert in the local state immediately
                                setAlerts(prevAlerts => 
                                  prevAlerts.map(a => 
                                    a._id === alert._id 
                                      ? { ...a, status: 'Acknowledged', acknowledged_at: new Date().toISOString() }
                                      : a
                                  )
                                );
                                
                                // Reload data to get fresh updates
                                await loadDashboardData();
                              } catch (error) {
                                console.error('Failed to acknowledge alert:', error);
                                alert('Failed to acknowledge alert. Please try again.');
                              }
                            }}
                            className="border-green-500/50 text-green-400 hover:bg-green-500/10"
                          >
                            ACK
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedAlert(alert)}
                          className="border-slate-700"
                        >
                          Details
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Department Distribution */}
          <div>
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader>
                <CardTitle className="text-slate-100">Alert Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={departmentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {departmentData.map((entry, index) => (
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
                <div className="mt-4 space-y-2">
                  {departmentData.map((dept, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: dept.color }} />
                        <span className="text-slate-300">{dept.name}</span>
                      </div>
                      <span className="text-slate-400">{dept.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Behavior Trends Chart */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-100">Weekly Behavior Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94a3b8" />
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
                <Line type="monotone" dataKey="safety" stroke="#f59e0b" strokeWidth={2} name="Safety Score" />
                <Line type="monotone" dataKey="cyber" stroke="#3b82f6" strokeWidth={2} name="Cyber Score" />
                <Line type="monotone" dataKey="energy" stroke="#10b981" strokeWidth={2} name="Energy Score" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Alert Modal */}
      {selectedAlert && (
        <AlertModal
          alert={{
            ...selectedAlert,
            worker_name: selectedAlert.worker_id ? workers.get(selectedAlert.worker_id)?.name : undefined
          }}
          userRole={user.role}
          onClose={() => setSelectedAlert(null)}
          onAcknowledge={() => loadDashboardData()}
          onCommandSent={() => loadDashboardData()}
        />
      )}
    </DashboardLayout>
  );
}