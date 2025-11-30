// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

// API endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/api/auth/login',
  LOGOUT: '/api/auth/logout',
  REFRESH: '/api/auth/refresh',
  ME: '/api/auth/me',
  
  // Alerts
  ALERTS: '/api/alerts',
  ALERT_DETAIL: (id: string) => `/api/alerts/${id}`,
  ALERT_ACKNOWLEDGE: (id: string) => `/api/alerts/${id}/acknowledge`,
  ALERT_RESOLVE: (id: string) => `/api/alerts/${id}/resolve`,
  ALERT_COMMAND: (id: string) => `/api/alerts/${id}/command`,
  ALERT_STATISTICS: '/api/alerts/statistics',
  
  // Workers
  WORKERS: '/api/workers',
  WORKER_DETAIL: (id: string) => `/api/workers/${id}`,
  WORKER_HISTORY: (id: string) => `/api/workers/${id}/history`,
  WORKER_SCORES: (id: string) => `/api/workers/${id}/scores`,
  WORKER_BADGES: (id: string) => `/api/workers/${id}/badges`,
  TOP_PERFORMERS: '/api/workers/top-performers',
  
  // KPIs
  KPI_CURRENT: '/api/kpis/current',
  KPI_HISTORY: '/api/kpis/history',
  KPI_TRENDS: '/api/kpis/trends',
  
  // Reports
  REPORTS: '/api/reports',
  REPORT_GENERATE: '/api/reports/generate',
  REPORT_DETAIL: (id: string) => `/api/reports/${id}`,
  REPORT_DOWNLOAD: (id: string) => `/api/reports/${id}/download`,
  
  // Audit Logs
  AUDIT_LOGS: '/api/audit-logs',
  AUDIT_EXPORT: '/api/audit-logs/export',
  
  // Settings
  SETTINGS_THRESHOLDS: '/api/settings/thresholds',
  SETTINGS_USERS: '/api/settings/users',
  SETTINGS_USER_ROLE: (id: string) => `/api/settings/users/${id}/role`,
  SETTINGS_SYSTEM: '/api/settings/system',
};

// Helper function to get auth token
export const getAuthToken = (): string | null => {
  return localStorage.getItem('auth_token');
};

// Helper function to set auth token
export const setAuthToken = (token: string): void => {
  localStorage.setItem('auth_token', token);
};

// Helper function to remove auth token
export const removeAuthToken = (): void => {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user');
  localStorage.removeItem('permissions');
};

// Helper function to get user from storage
export const getStoredUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};

// Helper function to get permissions from storage
export const getStoredPermissions = () => {
  const permissions = localStorage.getItem('permissions');
  return permissions ? JSON.parse(permissions) : null;
};

// API fetch wrapper with auth
export const apiFetch = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<any> => {
  const token = getAuthToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const config: RequestInit = {
    ...options,
    headers,
  };
  
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    // Handle 401 Unauthorized
    if (response.status === 401) {
      removeAuthToken();
      window.location.href = '/login';
      throw new Error('Unauthorized');
    }
    
    // Parse response
    const data = await response.json();
    
    if (!response.ok) {
      const errorMessage = data.error || data.message || `API request failed with status ${response.status}`;
      console.error('API Error Response:', data);
      throw new Error(errorMessage);
    }
    
    return data;
  } catch (error: any) {
    console.error('API Error:', error);
    // If it's a network error, provide a better message
    if (error.message === 'Failed to fetch') {
      throw new Error('Cannot connect to server. Please make sure the backend is running.');
    }
    throw error;
  }
};

export default API_BASE_URL;
