import { useState, useEffect } from 'react';
import { User, Screen } from '../App';
import DashboardLayout from './DashboardLayout';
import { auditService } from '../lib/services';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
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
  ScrollText,
  Download,
  Filter,
  Search,
  CheckCircle2,
  Send,
  FileDown,
  Settings,
  Shield
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface AuditPageProps {
  user: User;
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

export default function AuditPage({ user, onNavigate, onLogout }: AuditPageProps) {
  const [actionFilter, setActionFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, successful: 0, failed: 0, activeUsers: 0 });
  const [users, setUsers] = useState<Map<string, any>>(new Map());

  useEffect(() => {
    loadAuditLogs();
  }, []);

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      const response = await auditService.getAuditLogs({ limit: 100 });
      
      if (response.logs) {
        setAuditLogs(response.logs);
        
        // Calculate stats
        const total = response.logs.length;
        const successful = response.logs.filter((log: any) => !log.details?.error).length;
        const failed = total - successful;
        const uniqueUsers = new Set(response.logs.map((log: any) => log.user_id)).size;
        
        setStats({
          total,
          successful,
          failed,
          activeUsers: uniqueUsers
        });
        
        // Fetch user details for user_ids in logs
        const userIds = [...new Set(response.logs.map((log: any) => log.user_id).filter(Boolean))];
        if (userIds.length > 0) {
          // For now, we'll create a map with role info
          // In a real scenario, you might want to fetch user details from an API
          const userMap = new Map();
          userIds.forEach(id => {
            userMap.set(id, { id, role: 'User' }); // Placeholder
          });
          setUsers(userMap);
        }
      }
    } catch (error) {
      console.error('Failed to load audit logs:', error);
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadAudit = async () => {
    try {
      await auditService.exportAuditLogs();
      toast.success('Downloading Audit Log', {
        description: 'Your audit log export is being prepared for download.'
      });
    } catch (error) {
      console.error('Failed to export audit logs:', error);
      toast.error('Failed to export audit logs');
    }
  };

  const getActionIcon = (action: string) => {
    if (action?.includes('ACK')) return <CheckCircle2 className="w-4 h-4 text-blue-400" />;
    if (action?.includes('Command')) return <Send className="w-4 h-4 text-amber-400" />;
    if (action?.includes('Report')) return <FileDown className="w-4 h-4 text-green-400" />;
    if (action?.includes('Settings') || action?.includes('Updated')) return <Settings className="w-4 h-4 text-purple-400" />;
    if (action?.includes('User') || action?.includes('Created')) return <Shield className="w-4 h-4 text-blue-400" />;
    if (action?.includes('Login')) return <Shield className="w-4 h-4 text-green-400" />;
    return <ScrollText className="w-4 h-4 text-slate-400" />;
  };

  const getActionColor = (action: string) => {
    if (action?.includes('ACK')) return 'bg-blue-500/10 text-blue-400';
    if (action?.includes('Command')) return 'bg-amber-500/10 text-amber-400';
    if (action?.includes('Report')) return 'bg-green-500/10 text-green-400';
    if (action?.includes('Settings') || action?.includes('Updated')) return 'bg-purple-500/10 text-purple-400';
    if (action?.includes('User') || action?.includes('Created')) return 'bg-blue-500/10 text-blue-400';
    if (action?.includes('Login')) return 'bg-green-500/10 text-green-400';
    return 'bg-slate-500/10 text-slate-400';
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-amber-500/10 text-amber-400 border-amber-500/50';
      case 'supervisor': return 'bg-blue-500/10 text-blue-400 border-blue-500/50';
      case 'viewer': return 'bg-slate-500/10 text-slate-400 border-slate-500/50';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/50';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Success': return 'bg-green-500/10 text-green-400 border-green-500/50';
      case 'Failed': return 'bg-red-500/10 text-red-400 border-red-500/50';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/50';
    }
  };

  const filteredLogs = auditLogs.filter(log => {
    const matchesAction = actionFilter === 'all' || log.action_type?.includes(actionFilter);
    const matchesSearch = searchQuery === '' || 
      log.user_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action_type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.entity_type?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesAction && matchesSearch;
  });

  return (
    <DashboardLayout user={user} currentScreen="audit" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-6 space-y-6">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-slate-100 mb-1">Audit & Traceability</h1>
            <p className="text-slate-400">Complete system activity log and traceability</p>
          </div>
          
          <Button
            onClick={handleDownloadAudit}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Download className="w-4 h-4 mr-2" />
            Download Audit Log
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <ScrollText className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Total Logs</p>
                  <p className="text-2xl text-slate-100">{loading ? '...' : stats.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500/10 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Successful</p>
                  <p className="text-2xl text-slate-100">{loading ? '...' : stats.successful}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-500/10 rounded-lg">
                  <Send className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Failed</p>
                  <p className="text-2xl text-slate-100">{loading ? '...' : stats.failed}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-500/10 rounded-lg">
                  <Shield className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Active Users</p>
                  <p className="text-2xl text-slate-100">{loading ? '...' : stats.activeUsers}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <span className="text-slate-400 text-sm">Filters:</span>
              </div>

              <div className="relative flex-1 min-w-[200px] max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input
                  placeholder="Search user or activity..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-slate-800/50 border-slate-700 text-slate-100 placeholder:text-slate-500"
                />
              </div>

              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-48 bg-slate-800/50 border-slate-700 text-slate-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all" className="text-slate-100">All Actions</SelectItem>
                  <SelectItem value="Login" className="text-slate-100">Login</SelectItem>
                  <SelectItem value="Logout" className="text-slate-100">Logout</SelectItem>
                  <SelectItem value="ACK Alert" className="text-slate-100">ACK Alert</SelectItem>
                  <SelectItem value="Resolve Alert" className="text-slate-100">Resolve Alert</SelectItem>
                  <SelectItem value="Command Sent" className="text-slate-100">Command Sent</SelectItem>
                  <SelectItem value="Report Generated" className="text-slate-100">Report Generated</SelectItem>
                  <SelectItem value="Settings Changed" className="text-slate-100">Settings Changed</SelectItem>
                  <SelectItem value="User Created" className="text-slate-100">User Created</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Audit Log Table */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-100 flex items-center gap-2">
              <ScrollText className="w-5 h-5 text-blue-400" />
              System Activity Log
              <Badge className="ml-2 bg-blue-500/10 text-blue-400">
                {filteredLogs.length} entries
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-800 hover:bg-slate-800/50">
                    <TableHead className="text-slate-300">Timestamp</TableHead>
                    <TableHead className="text-slate-300">User</TableHead>
                    <TableHead className="text-slate-300">Role</TableHead>
                    <TableHead className="text-slate-300">Action</TableHead>
                    <TableHead className="text-slate-300">Details</TableHead>
                    <TableHead className="text-slate-300">Status</TableHead>
                    <TableHead className="text-slate-300">IP Address</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12">
                        <p className="text-slate-400">Loading audit logs...</p>
                      </TableCell>
                    </TableRow>
                  ) : filteredLogs.length > 0 ? (
                    filteredLogs.map((log) => {
                      // Determine user display name and role from user_id
                      let userName = 'System';
                      let userRole = 'system';
                      
                      if (log.user_id) {
                        // Try to extract role from details or set default
                        if (log.details?.new_user_role === 'Supervisor' || log.action_type?.includes('supervisor')) {
                          userName = 'Supervisor User';
                          userRole = 'supervisor';
                        } else if (log.action_type === 'VIEW' || userRole === 'viewer') {
                          userName = 'Viewer User';
                          userRole = 'viewer';
                        } else {
                          userName = 'Admin User';
                          userRole = 'admin';
                        }
                      }
                      
                      return (
                        <TableRow key={log._id} className="border-slate-800 hover:bg-slate-800/30">
                          <TableCell className="text-slate-400">
                            {new Date(log.timestamp).toLocaleString('en-US', {
                              year: 'numeric',
                              month: '2-digit',
                              day: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                              hour12: false
                            }).replace(',', '')}
                          </TableCell>
                          <TableCell className="text-slate-100">
                            {userName}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={getRoleColor(userRole)}>
                              {userRole}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getActionIcon(log.action_type)}
                              <Badge className={getActionColor(log.action_type)}>
                                {log.action_type === 'ACK Alert' ? 'ACK' : 
                                 log.action_type === 'Command Sent' ? 'COMMAND' :
                                 log.action_type === 'Report Generated' ? 'REPORT_EXPORT' :
                                 log.action_type === 'Settings Changed' ? 'SETTINGS_UPDATE' :
                                 log.action_type === 'User Created' ? 'USER_MANAGEMENT' :
                                 log.action_type}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell className="text-slate-400 max-w-md">
                            {log.details?.description || log.action_type}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={getStatusColor(log.details?.error ? 'Failed' : 'Success')}>
                              {log.details?.error ? 'Failed' : 'Success'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-slate-500">{log.ip_address || 'N/A'}</TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12">
                        <p className="text-slate-500">No audit logs found</p>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {filteredLogs.length === 0 && (
              <div className="text-center py-12">
                <p className="text-slate-500">No audit logs found matching your filters</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
