import { useState } from 'react';
import LoginPage from './components/LoginPage';
import DashboardPage from './components/DashboardPage';
import WorkerDetailPage from './components/WorkerDetailPage';
import WorkersPage from './components/WorkersPage';
import ReportsPage from './components/ReportsPage';
import AuditPage from './components/AuditPage';
import SettingsPage from './components/SettingsPage';
import { Toaster } from './components/ui/sonner';

export type UserRole = 'admin' | 'supervisor' | 'viewer';
export type Screen = 'login' | 'dashboard' | 'workers' | 'worker-detail' | 'reports' | 'audit' | 'settings';

export interface User {
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
}

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedWorkerId, setSelectedWorkerId] = useState<number | null>(null);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setCurrentScreen('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentScreen('login');
  };

  const navigateTo = (screen: Screen, workerId?: number) => {
    setCurrentScreen(screen);
    if (workerId !== undefined) {
      setSelectedWorkerId(workerId);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {currentScreen === 'login' && (
        <LoginPage onLogin={handleLogin} />
      )}
      
      {currentScreen === 'dashboard' && currentUser && (
        <DashboardPage 
          user={currentUser} 
          onNavigate={navigateTo}
          onLogout={handleLogout}
        />
      )}
      
      {currentScreen === 'worker-detail' && currentUser && selectedWorkerId && (
        <WorkerDetailPage 
          user={currentUser}
          workerId={selectedWorkerId}
          onNavigate={navigateTo}
          onLogout={handleLogout}
        />
      )}
      
      {currentScreen === 'workers' && currentUser && (
        <WorkersPage 
          user={currentUser}
          onNavigate={navigateTo}
          onLogout={handleLogout}
        />
      )}
      
      {currentScreen === 'reports' && currentUser && (
        <ReportsPage 
          user={currentUser}
          onNavigate={navigateTo}
          onLogout={handleLogout}
        />
      )}
      
      {currentScreen === 'audit' && currentUser && (
        <AuditPage 
          user={currentUser}
          onNavigate={navigateTo}
          onLogout={handleLogout}
        />
      )}
      
      {currentScreen === 'settings' && currentUser && (
        <SettingsPage 
          user={currentUser}
          onNavigate={navigateTo}
          onLogout={handleLogout}
        />
      )}
      
      <Toaster />
    </div>
  );
}

export default App;