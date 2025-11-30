import { apiFetch, API_ENDPOINTS, setAuthToken, removeAuthToken, getStoredUser, getStoredPermissions } from './api';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  role: string;
  department?: string;
  is_active: boolean;
  created_at: string;
  last_login?: string;
}

export interface Permissions {
  canAcknowledge: boolean;
  canCommand: boolean;
  canManageUsers: boolean;
  canManageSettings: boolean;
  canGenerateReports: boolean;
  canViewAuditLogs: boolean;
}

export interface LoginResponse {
  user: User;
  permissions: Permissions;
  access_token: string;
  refresh_token: string;
}

// Auth Service
export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await apiFetch(API_ENDPOINTS.LOGIN, {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    // Store auth data
    setAuthToken(response.access_token);
    localStorage.setItem('refresh_token', response.refresh_token);
    localStorage.setItem('user', JSON.stringify(response.user));
    localStorage.setItem('permissions', JSON.stringify(response.permissions));
    
    return response;
  },
  
  async logout(): Promise<void> {
    try {
      await apiFetch(API_ENDPOINTS.LOGOUT, {
        method: 'POST',
      });
    } finally {
      removeAuthToken();
      localStorage.removeItem('refresh_token');
    }
  },
  
  async refreshToken(): Promise<string> {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }
    
    const response = await apiFetch(API_ENDPOINTS.REFRESH, {
      method: 'POST',
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    
    setAuthToken(response.access_token);
    return response.access_token;
  },
  
  async getCurrentUser(): Promise<{ user: User; permissions: Permissions }> {
    return await apiFetch(API_ENDPOINTS.ME);
  },
  
  isAuthenticated(): boolean {
    return !!localStorage.getItem('auth_token');
  },
  
  getUser(): User | null {
    return getStoredUser();
  },
  
  getPermissions(): Permissions | null {
    return getStoredPermissions();
  },
};

// Alert Service
export interface Alert {
  _id: string;
  alert_type: 'Safety' | 'Cyber' | 'Energy';
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  location?: string;
  worker_id?: string;
  description: string;
  status: 'Active' | 'Acknowledged' | 'Resolved';
  acknowledged_by?: string;
  acknowledged_at?: string;
  resolved_at?: string;
  created_at: string;
}

export const alertService = {
  async getAlerts(params?: {
    status?: string;
    severity?: string;
    alert_type?: string;
    date_from?: string;
    date_to?: string;
    location?: string;
    page?: number;
    limit?: number;
  }) {
    const queryParams = new URLSearchParams(params as any).toString();
    return await apiFetch(`${API_ENDPOINTS.ALERTS}?${queryParams}`);
  },
  
  async getAlert(id: string): Promise<Alert> {
    return await apiFetch(API_ENDPOINTS.ALERT_DETAIL(id));
  },
  
  async acknowledgeAlert(id: string): Promise<Alert> {
    return await apiFetch(API_ENDPOINTS.ALERT_ACKNOWLEDGE(id), {
      method: 'POST',
    });
  },
  
  async resolveAlert(id: string): Promise<Alert> {
    return await apiFetch(API_ENDPOINTS.ALERT_RESOLVE(id), {
      method: 'POST',
    });
  },
  
  async sendCommand(id: string, command: string): Promise<any> {
    return await apiFetch(API_ENDPOINTS.ALERT_COMMAND(id), {
      method: 'POST',
      body: JSON.stringify({ command }),
    });
  },
  
  async getStatistics(): Promise<any> {
    return await apiFetch(API_ENDPOINTS.ALERT_STATISTICS);
  },
};

// Worker Service
export interface Worker {
  _id: string;
  name: string;
  employee_id: string;
  department: string;
  position: string;
  bri_score: number;
  safety_score: number;
  cyber_score: number;
  energy_score: number;
  status: 'Active' | 'On Leave' | 'Suspended';
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export const workerService = {
  async getWorkers(params?: {
    search?: string;
    department?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) {
    const queryParams = new URLSearchParams(params as any).toString();
    return await apiFetch(`${API_ENDPOINTS.WORKERS}?${queryParams}`);
  },
  
  async getWorker(id: string): Promise<Worker> {
    return await apiFetch(API_ENDPOINTS.WORKER_DETAIL(id));
  },
  
  async createWorker(data: Partial<Worker>): Promise<Worker> {
    return await apiFetch(API_ENDPOINTS.WORKERS, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  
  async updateWorker(id: string, data: Partial<Worker>): Promise<Worker> {
    return await apiFetch(API_ENDPOINTS.WORKER_DETAIL(id), {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  
  async getWorkerHistory(id: string, days: number = 30): Promise<any> {
    return await apiFetch(`${API_ENDPOINTS.WORKER_HISTORY(id)}?days=${days}`);
  },
  
  async updateWorkerScores(id: string, scores: {
    bri_score?: number;
    safety_score?: number;
    cyber_score?: number;
    energy_score?: number;
  }): Promise<Worker> {
    return await apiFetch(API_ENDPOINTS.WORKER_SCORES(id), {
      method: 'PUT',
      body: JSON.stringify(scores),
    });
  },
  
  async getTopPerformers(limit: number = 10): Promise<{ workers: Worker[] }> {
    return await apiFetch(`${API_ENDPOINTS.TOP_PERFORMERS}?limit=${limit}`);
  },
  
  async getWorkerBadges(id: string): Promise<any> {
    return await apiFetch(API_ENDPOINTS.WORKER_BADGES(id));
  },
};

// KPI Service
export const kpiService = {
  async getCurrentKPIs(): Promise<any> {
    return await apiFetch(API_ENDPOINTS.KPI_CURRENT);
  },
  
  async getKPIHistory(metricType?: string, hours: number = 24): Promise<any> {
    const params = new URLSearchParams();
    if (metricType) params.append('metric_type', metricType);
    params.append('hours', hours.toString());
    return await apiFetch(`${API_ENDPOINTS.KPI_HISTORY}?${params.toString()}`);
  },
  
  async getKPITrends(): Promise<any> {
    return await apiFetch(API_ENDPOINTS.KPI_TRENDS);
  },
};

// Report Service
export interface Report {
  _id: string;
  report_type: 'Safety' | 'Cyber' | 'Energy' | 'Compliance';
  generated_by: string;
  date_range_start: string;
  date_range_end: string;
  format: 'PDF' | 'CSV';
  file_path?: string;
  status: string;
  created_at: string;
}

export const reportService = {
  async generateReport(data: {
    report_type: string;
    date_range_start: string;
    date_range_end: string;
    format: string;
  }): Promise<Report> {
    return await apiFetch(API_ENDPOINTS.REPORT_GENERATE, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  
  async getReports(params?: {
    report_type?: string;
    page?: number;
    limit?: number;
  }) {
    const queryParams = new URLSearchParams(params as any).toString();
    return await apiFetch(`${API_ENDPOINTS.REPORTS}?${queryParams}`);
  },
  
  async getReport(id: string): Promise<Report> {
    return await apiFetch(API_ENDPOINTS.REPORT_DETAIL(id));
  },
  
  async downloadReport(id: string): Promise<any> {
    return await apiFetch(API_ENDPOINTS.REPORT_DOWNLOAD(id));
  },
};

// Audit Log Service
export const auditService = {
  async getAuditLogs(params?: {
    user_id?: string;
    action_type?: string;
    date_from?: string;
    date_to?: string;
    page?: number;
    limit?: number;
  }) {
    const queryParams = new URLSearchParams(params as any).toString();
    return await apiFetch(`${API_ENDPOINTS.AUDIT_LOGS}?${queryParams}`);
  },
  
  async exportAuditLogs(): Promise<any> {
    return await apiFetch(API_ENDPOINTS.AUDIT_EXPORT);
  },
};

// Settings Service
export const settingsService = {
  async getThresholds(): Promise<any> {
    return await apiFetch(API_ENDPOINTS.SETTINGS_THRESHOLDS);
  },
  
  async updateThresholds(data: any): Promise<any> {
    return await apiFetch(API_ENDPOINTS.SETTINGS_THRESHOLDS, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  
  async getUsers(): Promise<{ users: User[] }> {
    return await apiFetch(API_ENDPOINTS.SETTINGS_USERS);
  },
  
  async createUser(data: {
    username: string;
    email: string;
    password: string;
    role: string;
    department?: string;
  }): Promise<User> {
    return await apiFetch(API_ENDPOINTS.SETTINGS_USERS, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  
  async changeUserRole(id: string, role: string): Promise<User> {
    return await apiFetch(API_ENDPOINTS.SETTINGS_USER_ROLE(id), {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  },
  
  async getSystemConfig(): Promise<any> {
    return await apiFetch(API_ENDPOINTS.SETTINGS_SYSTEM);
  },
};
