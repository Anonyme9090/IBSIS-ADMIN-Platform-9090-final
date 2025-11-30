import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Shield, AlertCircle } from 'lucide-react';
import { User as UserType } from '../App';
import { authService } from '../lib/services';
import { Alert, AlertDescription } from './ui/alert';

interface LoginPageProps {
  onLogin: (user: UserType) => void;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validate input
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }
    
    setLoading(true);

    try {
      console.log('Attempting login with:', email);
      const response = await authService.login({ email, password });
      console.log('Login successful:', response.user);
      
      const user: UserType = {
        name: response.user.username,
        email: response.user.email,
        role: response.user.role.toLowerCase() as 'admin' | 'supervisor' | 'viewer',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop'
      };
      
      onLogin(user);
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }} />
      </div>

      {/* Glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl" />

      <Card className="w-full max-w-md mx-4 bg-slate-900/90 border-slate-800 backdrop-blur-sm relative z-10">
        <CardHeader className="space-y-4 text-center">
          <div className="flex justify-center">
            <div className="p-3 bg-blue-500/10 rounded-full">
              <Shield className="w-12 h-12 text-blue-400" />
            </div>
          </div>
          <div>
            <CardTitle className="text-slate-100">IBSIS Platform</CardTitle>
            <CardDescription className="text-slate-400 mt-2">
              Intelligent Behavioural & Safety Insight System
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-300">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@ibsis.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className="bg-slate-800/50 border-slate-700 text-slate-100 placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-slate-300">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="bg-slate-800/50 border-slate-700 text-slate-100 placeholder:text-slate-500"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </Button>

            <div className="mt-4 p-3 bg-slate-800/50 rounded-md border border-slate-700">
              <p className="text-xs text-slate-400 mb-2">Test Credentials:</p>
              <div className="space-y-1 text-xs text-slate-500">
                <div>Admin: admin@ibsis.com / admin123</div>
                <div>Supervisor: supervisor@ibsis.com / super123</div>
                <div>Viewer: viewer@ibsis.com / view123</div>
              </div>
            </div>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-800">
            <p className="text-xs text-center text-slate-500">
              Protected by enterprise-grade security • ISO 27001 Certified
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
