import { useState } from 'react';
import { User, Screen, UserRole } from '../App';
import DashboardLayout from './DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Slider } from './ui/slider';
import { Badge } from './ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { 
  Settings,
  Users,
  Shield,
  Bell,
  Save,
  UserPlus,
  Trash2,
  Edit
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

interface SettingsPageProps {
  user: User;
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

// Mock users data
const mockUsers = [
  {
    id: 1,
    name: 'Admin User',
    email: 'admin@ibsis.com',
    role: 'admin' as UserRole,
    status: 'Active',
    lastLogin: '2024-11-02 14:25:32'
  },
  {
    id: 2,
    name: 'Supervisor User',
    email: 'supervisor@ibsis.com',
    role: 'supervisor' as UserRole,
    status: 'Active',
    lastLogin: '2024-11-02 14:10:15'
  },
  {
    id: 3,
    name: 'Viewer User',
    email: 'viewer@ibsis.com',
    role: 'viewer' as UserRole,
    status: 'Active',
    lastLogin: '2024-11-02 11:15:45'
  },
  {
    id: 4,
    name: 'User 1',
    email: 'supervisor1@ibsis.com',
    role: 'supervisor' as UserRole,
    status: 'Active',
    lastLogin: '2024-11-01 16:30:22'
  }
];

export default function SettingsPage({ user, onNavigate, onLogout }: SettingsPageProps) {
  const [safetyThreshold, setSafetyThreshold] = useState([70]);
  const [cyberThreshold, setCyberThreshold] = useState([75]);
  const [energyThreshold, setEnergyThreshold] = useState([80]);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [showAddUserDialog, setShowAddUserDialog] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('viewer');

  const handleSaveThresholds = () => {
    toast.success('Settings Saved', {
      description: 'BRI threshold values have been updated successfully.'
    });
  };

  const handleSaveNotifications = () => {
    toast.success('Notifications Updated', {
      description: 'Your notification preferences have been saved.'
    });
  };

  const handleAddUser = () => {
    if (!newUserName || !newUserEmail) {
      toast.error('Required Fields', {
        description: 'Please fill in all required fields.'
      });
      return;
    }

    toast.success('User Created', {
      description: `${newUserName} has been added to the system.`
    });
    setShowAddUserDialog(false);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserRole('viewer');
  };

  const handleDeleteUser = (userName: string) => {
    toast.success('User Removed', {
      description: `${userName} has been removed from the system.`
    });
  };

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case 'admin': return 'bg-amber-500/10 text-amber-400 border-amber-500/50';
      case 'supervisor': return 'bg-blue-500/10 text-blue-400 border-blue-500/50';
      case 'viewer': return 'bg-slate-500/10 text-slate-400 border-slate-500/50';
    }
  };

  const isAdmin = user.role === 'admin';

  return (
    <DashboardLayout user={user} currentScreen="settings" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-6 space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-slate-100 mb-1">System Settings</h1>
          <p className="text-slate-400">Manage users, roles, and system configurations</p>
        </div>

        {/* User & Role Management */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-slate-100 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-400" />
                  User & Role Management
                </CardTitle>
                <CardDescription className="text-slate-400 mt-1">
                  Manage user accounts and their access permissions
                </CardDescription>
              </div>
              {isAdmin && (
                <Button
                  onClick={() => setShowAddUserDialog(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Add User
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-800 hover:bg-slate-800/50">
                    <TableHead className="text-slate-300">Name</TableHead>
                    <TableHead className="text-slate-300">Email</TableHead>
                    <TableHead className="text-slate-300">Role</TableHead>
                    <TableHead className="text-slate-300">Status</TableHead>
                    <TableHead className="text-slate-300">Last Login</TableHead>
                    {isAdmin && <TableHead className="text-slate-300">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockUsers.map((userItem) => (
                    <TableRow key={userItem.id} className="border-slate-800 hover:bg-slate-800/30">
                      <TableCell className="text-slate-100">{userItem.name}</TableCell>
                      <TableCell className="text-slate-400">{userItem.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getRoleColor(userItem.role)}>
                          {userItem.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className="bg-green-500/10 text-green-400">
                          {userItem.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-400">{userItem.lastLogin}</TableCell>
                      {isAdmin && (
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-slate-400 hover:text-blue-400"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-slate-400 hover:text-red-400"
                              onClick={() => handleDeleteUser(userItem.name)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {!isAdmin && (
              <div className="mt-4 p-4 bg-slate-800/30 rounded-lg">
                <p className="text-sm text-slate-400 text-center">
                  Only administrators can manage users and roles
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Role Permissions */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-100 flex items-center gap-2">
              <Shield className="w-5 h-5 text-amber-400" />
              Role Permissions
            </CardTitle>
            <CardDescription className="text-slate-400">
              Configure access permissions for each role
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Admin Role */}
                <div className="p-4 bg-slate-800/30 border border-slate-700 rounded-lg">
                  <div className="flex items-center gap-2 mb-4">
                    <Shield className="w-4 h-4 text-amber-400" />
                    <h3 className="text-slate-100">Admin</h3>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Acknowledge Alerts</span>
                      <Switch checked={true} disabled={!isAdmin} />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Send Commands</span>
                      <Switch checked={true} disabled={!isAdmin} />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Generate Reports</span>
                      <Switch checked={true} disabled={!isAdmin} />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Manage Users</span>
                      <Switch checked={true} disabled={!isAdmin} />
                    </div>
                  </div>
                </div>

                {/* Supervisor Role */}
                <div className="p-4 bg-slate-800/30 border border-slate-700 rounded-lg">
                  <div className="flex items-center gap-2 mb-4">
                    <Shield className="w-4 h-4 text-blue-400" />
                    <h3 className="text-slate-100">Supervisor</h3>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Acknowledge Alerts</span>
                      <Switch checked={true} disabled={!isAdmin} />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Send Commands</span>
                      <Switch checked={false} disabled={!isAdmin} />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Generate Reports</span>
                      <Switch checked={true} disabled={!isAdmin} />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Manage Users</span>
                      <Switch checked={false} disabled={!isAdmin} />
                    </div>
                  </div>
                </div>

                {/* Viewer Role */}
                <div className="p-4 bg-slate-800/30 border border-slate-700 rounded-lg">
                  <div className="flex items-center gap-2 mb-4">
                    <Shield className="w-4 h-4 text-slate-400" />
                    <h3 className="text-slate-100">Viewer</h3>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Acknowledge Alerts</span>
                      <Switch checked={false} disabled={!isAdmin} />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Send Commands</span>
                      <Switch checked={false} disabled={!isAdmin} />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Generate Reports</span>
                      <Switch checked={true} disabled={!isAdmin} />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">Manage Users</span>
                      <Switch checked={false} disabled={!isAdmin} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* BRI Threshold Settings */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-100 flex items-center gap-2">
              <Settings className="w-5 h-5 text-blue-400" />
              BRI Threshold Values
            </CardTitle>
            <CardDescription className="text-slate-400">
              Adjust alert sensitivity and threshold values for each category
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-slate-300">Safety Risk Threshold</Label>
                  <span className="text-slate-100">{safetyThreshold[0]}</span>
                </div>
                <Slider
                  value={safetyThreshold}
                  onValueChange={setSafetyThreshold}
                  min={0}
                  max={100}
                  step={5}
                  className="w-full"
                  disabled={!isAdmin}
                />
                <p className="text-xs text-slate-500 mt-1">
                  Alerts triggered when safety score falls below this value
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-slate-300">Cyber Behaviour Threshold</Label>
                  <span className="text-slate-100">{cyberThreshold[0]}</span>
                </div>
                <Slider
                  value={cyberThreshold}
                  onValueChange={setCyberThreshold}
                  min={0}
                  max={100}
                  step={5}
                  className="w-full"
                  disabled={!isAdmin}
                />
                <p className="text-xs text-slate-500 mt-1">
                  Alerts triggered when cyber score falls below this value
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-slate-300">Energy Efficiency Threshold</Label>
                  <span className="text-slate-100">{energyThreshold[0]}</span>
                </div>
                <Slider
                  value={energyThreshold}
                  onValueChange={setEnergyThreshold}
                  min={0}
                  max={100}
                  step={5}
                  className="w-full"
                  disabled={!isAdmin}
                />
                <p className="text-xs text-slate-500 mt-1">
                  Alerts triggered when energy efficiency falls below this value
                </p>
              </div>
            </div>

            {isAdmin && (
              <Button
                onClick={handleSaveThresholds}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Threshold Settings
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-100 flex items-center gap-2">
              <Bell className="w-5 h-5 text-amber-400" />
              Notification Preferences
            </CardTitle>
            <CardDescription className="text-slate-400">
              Configure how you receive alerts and notifications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-800/30 rounded-lg">
                <div>
                  <p className="text-slate-100">Email Notifications</p>
                  <p className="text-sm text-slate-500">Receive alerts via email</p>
                </div>
                <Switch
                  checked={emailNotifications}
                  onCheckedChange={setEmailNotifications}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-800/30 rounded-lg">
                <div>
                  <p className="text-slate-100">SMS Notifications</p>
                  <p className="text-sm text-slate-500">Receive critical alerts via SMS</p>
                </div>
                <Switch
                  checked={smsNotifications}
                  onCheckedChange={setSmsNotifications}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-800/30 rounded-lg">
                <div>
                  <p className="text-slate-100">Push Notifications</p>
                  <p className="text-sm text-slate-500">Browser push notifications for real-time alerts</p>
                </div>
                <Switch
                  checked={pushNotifications}
                  onCheckedChange={setPushNotifications}
                />
              </div>
            </div>

            <Button
              onClick={handleSaveNotifications}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Notification Preferences
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Add User Dialog */}
      <Dialog open={showAddUserDialog} onOpenChange={setShowAddUserDialog}>
        <DialogContent className="bg-slate-900 border-slate-700 text-slate-100">
          <DialogHeader>
            <DialogTitle className="text-slate-100">Add New User</DialogTitle>
            <DialogDescription className="text-slate-400">
              Create a new user account and assign their role
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="userName" className="text-slate-300">Full Name</Label>
              <Input
                id="userName"
                placeholder="John Doe"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                className="bg-slate-800/50 border-slate-700 text-slate-100 placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="userEmail" className="text-slate-300">Email Address</Label>
              <Input
                id="userEmail"
                type="email"
                placeholder="john.doe@ibsis.com"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                className="bg-slate-800/50 border-slate-700 text-slate-100 placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="userRole" className="text-slate-300">Role</Label>
              <Select value={newUserRole} onValueChange={(value) => setNewUserRole(value as UserRole)}>
                <SelectTrigger className="bg-slate-800/50 border-slate-700 text-slate-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="admin" className="text-slate-100">Admin</SelectItem>
                  <SelectItem value="supervisor" className="text-slate-100">Supervisor</SelectItem>
                  <SelectItem value="viewer" className="text-slate-100">Viewer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowAddUserDialog(false)}
              className="bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddUser}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Add User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
