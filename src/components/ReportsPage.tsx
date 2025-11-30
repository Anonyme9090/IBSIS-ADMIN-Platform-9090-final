import { useState } from 'react';
import { User, Screen } from '../App';
import DashboardLayout from './DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { 
  FileText, 
  Download, 
  FileSpreadsheet,
  Calendar,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner@2.0.3';

interface ReportsPageProps {
  user: User;
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

// Mock incidents data
const incidentsData = [
  {
    id: 'INC-2024-001',
    date: '2024-11-02',
    type: 'Safety',
    severity: 'High',
    department: 'Assembly Line A',
    worker: 'John Martinez',
    description: 'Unsafe posture detected',
    status: 'Acknowledged',
    riskLevel: 85
  },
  {
    id: 'INC-2024-002',
    date: '2024-11-02',
    type: 'Cyber',
    severity: 'Critical',
    department: 'IT Operations',
    worker: 'Sarah Chen',
    description: 'Unauthorized access attempt',
    status: 'Under Review',
    riskLevel: 95
  },
  {
    id: 'INC-2024-003',
    date: '2024-11-01',
    type: 'Energy',
    severity: 'Medium',
    department: 'Production Floor',
    worker: 'Mike Johnson',
    description: 'Energy waste - Station 12',
    status: 'Resolved',
    riskLevel: 60
  },
  {
    id: 'INC-2024-004',
    date: '2024-11-01',
    type: 'Safety',
    severity: 'High',
    department: 'Warehouse',
    worker: 'Emma Wilson',
    description: 'PPE violation - Missing helmet',
    status: 'Acknowledged',
    riskLevel: 75
  },
  {
    id: 'INC-2024-005',
    date: '2024-10-31',
    type: 'Cyber',
    severity: 'Medium',
    department: 'Security',
    worker: 'David Lee',
    description: 'Suspicious login pattern',
    status: 'Resolved',
    riskLevel: 65
  }
];

// Department performance data
const departmentPerformance = [
  { department: 'Assembly', safety: 72, cyber: 85, energy: 90 },
  { department: 'Production', safety: 88, cyber: 82, energy: 65 },
  { department: 'Warehouse', safety: 70, cyber: 90, energy: 92 },
  { department: 'IT Ops', safety: 95, cyber: 68, energy: 88 },
  { department: 'Security', safety: 92, cyber: 75, energy: 85 }
];

export default function ReportsPage({ user, onNavigate, onLogout }: ReportsPageProps) {
  const [timePeriod, setTimePeriod] = useState('week');

  const handleGeneratePDF = () => {
    toast.success('Generating PDF Report', {
      description: 'Your report is being generated and will download shortly.'
    });
  };

  const handleExportCSV = () => {
    toast.success('Exporting CSV', {
      description: 'Your data export is being prepared for download.'
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Critical': return 'bg-red-500/10 text-red-400 border-red-500/50';
      case 'High': return 'bg-amber-500/10 text-amber-400 border-amber-500/50';
      case 'Medium': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/50';
      default: return 'bg-blue-500/10 text-blue-400 border-blue-500/50';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Resolved': return 'bg-green-500/10 text-green-400 border-green-500/50';
      case 'Acknowledged': return 'bg-blue-500/10 text-blue-400 border-blue-500/50';
      case 'Under Review': return 'bg-amber-500/10 text-amber-400 border-amber-500/50';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/50';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Safety': return 'bg-amber-500/10 text-amber-400';
      case 'Cyber': return 'bg-blue-500/10 text-blue-400';
      case 'Energy': return 'bg-green-500/10 text-green-400';
      default: return 'bg-slate-500/10 text-slate-400';
    }
  };

  return (
    <DashboardLayout user={user} currentScreen="reports" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-6 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-slate-100 mb-1">Reports & Analytics</h1>
            <p className="text-slate-400">Generate and export comprehensive reports</p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <Select value={timePeriod} onValueChange={setTimePeriod}>
              <SelectTrigger className="w-48 bg-slate-800/50 border-slate-700 text-slate-100">
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                <SelectItem value="day" className="text-slate-100">Last 24 Hours</SelectItem>
                <SelectItem value="week" className="text-slate-100">Last 7 Days</SelectItem>
                <SelectItem value="month" className="text-slate-100">Last 30 Days</SelectItem>
                <SelectItem value="quarter" className="text-slate-100">Last Quarter</SelectItem>
              </SelectContent>
            </Select>
            
            <Button
              onClick={handleGeneratePDF}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <FileText className="w-4 h-4 mr-2" />
              Generate PDF
            </Button>
            
            <Button
              onClick={handleExportCSV}
              variant="outline"
              className="bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
            >
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-3">
                <p className="text-slate-400 text-sm">Total Incidents</p>
                <TrendingDown className="w-4 h-4 text-green-400" />
              </div>
              <p className="text-3xl text-slate-100 mb-1">23</p>
              <p className="text-sm text-green-400">-12% from last period</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-3">
                <p className="text-slate-400 text-sm">Critical Alerts</p>
                <TrendingUp className="w-4 h-4 text-red-400" />
              </div>
              <p className="text-3xl text-slate-100 mb-1">3</p>
              <p className="text-sm text-red-400">+2 from last period</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-3">
                <p className="text-slate-400 text-sm">Resolved</p>
                <TrendingUp className="w-4 h-4 text-green-400" />
              </div>
              <p className="text-3xl text-slate-100 mb-1">18</p>
              <p className="text-sm text-green-400">78% resolution rate</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-3">
                <p className="text-slate-400 text-sm">Avg Response Time</p>
                <TrendingDown className="w-4 h-4 text-green-400" />
              </div>
              <p className="text-3xl text-slate-100 mb-1">14m</p>
              <p className="text-sm text-green-400">-3m from last period</p>
            </CardContent>
          </Card>
        </div>

        {/* Department Performance Chart */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-100">Department Performance Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={departmentPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="department" stroke="#94a3b8" />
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
                <Bar dataKey="safety" fill="#f59e0b" name="Safety Score" />
                <Bar dataKey="cyber" fill="#3b82f6" name="Cyber Score" />
                <Bar dataKey="energy" fill="#10b981" name="Energy Score" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Incidents Table */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-slate-100">Incident Details</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              className="bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
            >
              <Download className="w-4 h-4 mr-2" />
              Download Report
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-800 hover:bg-slate-800/50">
                    <TableHead className="text-slate-300">ID</TableHead>
                    <TableHead className="text-slate-300">Date</TableHead>
                    <TableHead className="text-slate-300">Type</TableHead>
                    <TableHead className="text-slate-300">Department</TableHead>
                    <TableHead className="text-slate-300">Worker</TableHead>
                    <TableHead className="text-slate-300">Description</TableHead>
                    <TableHead className="text-slate-300">Severity</TableHead>
                    <TableHead className="text-slate-300">Risk Level</TableHead>
                    <TableHead className="text-slate-300">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {incidentsData.map((incident) => (
                    <TableRow key={incident.id} className="border-slate-800 hover:bg-slate-800/30">
                      <TableCell className="text-slate-100">{incident.id}</TableCell>
                      <TableCell className="text-slate-400">{incident.date}</TableCell>
                      <TableCell>
                        <Badge className={getTypeColor(incident.type)}>
                          {incident.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-400">{incident.department}</TableCell>
                      <TableCell className="text-slate-300">{incident.worker}</TableCell>
                      <TableCell className="text-slate-400">{incident.description}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getSeverityColor(incident.severity)}>
                          {incident.severity}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-slate-800 rounded-full h-2 overflow-hidden">
                            <div 
                              className={`h-full ${
                                incident.riskLevel >= 80 ? 'bg-red-500' :
                                incident.riskLevel >= 60 ? 'bg-amber-500' :
                                'bg-green-500'
                              }`}
                              style={{ width: `${incident.riskLevel}%` }}
                            />
                          </div>
                          <span className="text-slate-400 text-sm w-8">{incident.riskLevel}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getStatusColor(incident.status)}>
                          {incident.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
