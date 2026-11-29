import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - JWT token ekle
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - 401 hatası durumunda logout
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.startsWith('/auth/')) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse, ForgotPasswordRequest, ForgotPasswordResponse, ResetPasswordRequest, ResetPasswordResponse, DashboardStats, Server, User, Log, AbuseItem, Country, CountryResponse, City, CityResponse, AdminConnectionResponse, AppSettingsResponse } from '../types/api';

export type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse, ForgotPasswordRequest, ForgotPasswordResponse, ResetPasswordRequest, ResetPasswordResponse, DashboardStats, Server, User, Log, AbuseItem, Country, CountryResponse, City, CityResponse, AdminConnectionResponse, AppSettingsResponse };

export const apiService = {
  getMe: async (): Promise<{ user: LoginResponse['user'] }> => (await api.get('/auth/me')).data,
  // Auth
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<RegisterResponse> => {
    const response = await api.post<RegisterResponse>('/auth/register', data);
    return response.data;
  },

  requestPasswordReset: async (data: ForgotPasswordRequest): Promise<ForgotPasswordResponse> => {
    const response = await api.post<ForgotPasswordResponse>('/auth/forgot-password', data);
    return response.data;
  },

  resetPassword: async (data: ResetPasswordRequest): Promise<ResetPasswordResponse> => {
    const response = await api.post<ResetPasswordResponse>('/auth/reset-password', data);
    return response.data;
  },

  // Dashboard - Get stats from /admin/stats endpoint
  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await api.get('/admin/stats');
    return response.data.stats;
  },

  // App Settings
  getAppSettings: async (): Promise<AppSettingsResponse> => {
    const response = await api.get('/admin/settings');
    return response.data;
  },

  updateAppSettings: async (updates: {
    guestDataLimitBytes?: number;
    userMonthlyDataLimitBytes?: number;
    privacyLastAuditDate?: string;
    privacyFullReportText?: string;
    appVersionLabel?: string;
    updateLatestVersion?: string;
    updateLatestVersionAndroid?: string;
    updateLatestVersionIos?: string;
    updateLevelAndroid?: 'none' | 'optional' | 'force';
    updateLevelIos?: 'none' | 'optional' | 'force';
    updateLevel?: 'none' | 'optional' | 'force';
    updateTitle?: string;
    updateMessage?: string;
    updateStoreUrl?: string;
    updateStoreUrlAndroid?: string;
    updateStoreUrlIos?: string;
  }): Promise<AppSettingsResponse & { message?: string }> => {
    const response = await api.patch('/admin/settings', updates);
    return response.data;
  },

  // Servers
  getServers: async (): Promise<{ success: boolean; count: number; servers: Server[] }> => {
    const response = await api.get('/admin/servers');
    return response.data;
  },

  createServer: async (serverData: {
    country: string;
    city: string;
    ip: string;
    load: number;
    protocol: string;
    active?: boolean;
    publicKey?: string;
    ipRange?: string;
    port?: number;
    endpoint?: string;
    agentUrl?: string;
  }): Promise<{ success: boolean; message: string; server: Server }> => {
    const response = await api.post('/admin/servers', serverData);
    return response.data;
  },

  updateServer: async (serverId: string, serverData: {
    country?: string;
    city?: string;
    ip?: string;
    load?: number;
    protocol?: string;
    active?: boolean;
    publicKey?: string;
    ipRange?: string;
    port?: number;
    endpoint?: string;
    agentUrl?: string;
  }): Promise<{ success: boolean; message: string; server: Server }> => {
    const response = await api.patch(`/admin/servers/${serverId}`, serverData);
    return response.data;
  },

  deleteServer: async (serverId: string): Promise<{ success: boolean; message: string; server: any }> => {
    const response = await api.delete(`/admin/servers/${serverId}`);
    return response.data;
  },

  // Users
  getUsers: async (): Promise<{ success: boolean; count: number; users: User[] }> => {
    const response = await api.get('/admin/users');
    return response.data;
  },

  // Connections (users + guests)
  getConnections: async (): Promise<AdminConnectionResponse> => {
    const response = await api.get('/admin/connections');
    return response.data;
  },

  // Update user
  updateUser: async (userId: string, updates: {
    resetQuota?: boolean;
    multiLoginLimit?: number;
    premium?: boolean;
    premiumStartAt?: string | Date | null;
    premiumEndAt?: string | Date | null;
  }): Promise<{ success: boolean; message: string; user: any }> => {
    const response = await api.patch(`/admin/users/${userId}`, updates);
    return response.data;
  },

  // Ban user
  banUser: async (userId: string, duration?: string, reason?: string): Promise<any> => {
    const response = await api.post(`/admin/users/${userId}/ban`, { duration, reason });
    return response.data;
  },

  // Unban user
  unbanUser: async (userId: string): Promise<any> => {
    const response = await api.post(`/admin/users/${userId}/unban`);
    return response.data;
  },

  // Admin disconnect (user or guest)
  adminDisconnect: async (payload: {
    connectionId?: string;
    userId?: string;
    deviceId?: string;
    serverId?: string;
  }): Promise<{ success: boolean; message: string; connection?: any }> => {
    const response = await api.post('/admin/disconnect', payload);
    return response.data;
  },

  // Logs
  getLogs: async (params?: {
    userId?: string;
    ip?: string;
    startDate?: string;
    endDate?: string;
    action?: string;
    status?: string;
    endpoint?: string;
    logType?: 'general' | 'connection' | 'security' | 'all';
    page?: number;
    limit?: number;
  }): Promise<{
    success: boolean;
    pagination: {
      page: number;
      pageSize: number;
      totalCount: number;
      totalPages: number;
    };
    filters: any;
    logs: Log[];
  }> => {
    const response = await api.get('/admin/logs', { params });
    return response.data;
  },

  // Get user traffic details
  getUserTraffic: async (userId: string, params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<{
    success: boolean;
    user: any;
    statistics: any;
    connections: any[];
  }> => {
    const response = await api.get(`/admin/users/${userId}/traffic`, { params });
    return response.data;
  },

  // Abuse
  getAbuse: async (params?: {
    page?: number;
    limit?: number;
  }): Promise<{
    success: boolean;
    pagination: {
      page: number;
      pageSize: number;
      totalCount: number;
      totalPages: number;
    };
    items: AbuseItem[];
  }> => {
    const response = await api.get('/admin/abuse', { params });
    return response.data;
  },

  banAbuseItem: async (itemId: string, data: {
    duration?: string;
    reason?: string;
  }): Promise<{
    success: boolean;
    message: string;
    abuseItem: any;
  }> => {
    const response = await api.post(`/admin/abuse/ban/${itemId}`, data);
    return response.data;
  },

  unbanAbuseItem: async (itemId: string): Promise<{
    success: boolean;
    message: string;
    unban: any;
  }> => {
    const response = await api.post(`/admin/abuse/unban/${itemId}`);
    return response.data;
  },
};

// Country Management
export const getCountries = async (): Promise<CountryResponse> => {
  const response = await api.get<CountryResponse>('/admin/countries');
  const data = response.data;
  return {
    ...data,
    countries: (data.countries || []).map((country: any) => ({
      ...country,
      id: country.id || country._id,
    })),
  };
};

export const createCountry = async (data: { name: string; code: string; flag?: string; active?: boolean }): Promise<{ success: boolean; country: Country }> => {
  const response = await api.post<{ success: boolean; country: Country }>('/admin/countries', data);
  return response.data;
};

export const updateCountry = async (id: string, data: { name?: string; code?: string; flag?: string; active?: boolean }): Promise<{ success: boolean; country: Country }> => {
  const response = await api.patch<{ success: boolean; country: Country }>(`/admin/countries/${id}`, data);
  return response.data;
};

export const deleteCountry = async (id: string): Promise<{ success: boolean; message: string }> => {
  const response = await api.delete<{ success: boolean; message: string }>(`/admin/countries/${id}`);
  return response.data;
};

// City Management
export const getCities = async (countryId?: string): Promise<CityResponse> => {
  const params = countryId ? { country: countryId } : {};
  const response = await api.get<CityResponse>('/admin/cities', { params });
  const data = response.data;
  return {
    ...data,
    cities: (data.cities || []).map((city: any) => ({
      ...city,
      id: city.id || city._id,
      country: typeof city.country === 'object'
        ? { ...city.country, id: city.country.id || city.country._id }
        : city.country,
    })),
  };
};

export const createCity = async (data: { name: string; country: string; active?: boolean; coordinates?: { latitude: number; longitude: number } }): Promise<{ success: boolean; city: City }> => {
  const response = await api.post<{ success: boolean; city: City }>('/admin/cities', data);
  return response.data;
};

export const updateCity = async (id: string, data: { name?: string; country?: string; active?: boolean; coordinates?: { latitude: number; longitude: number } }): Promise<{ success: boolean; city: City }> => {
  const response = await api.patch<{ success: boolean; city: City }>(`/admin/cities/${id}`, data);
  return response.data;
};

export const deleteCity = async (id: string): Promise<{ success: boolean; message: string }> => {
  const response = await api.delete<{ success: boolean; message: string }>(`/admin/cities/${id}`);
  return response.data;
};

// WireGuard Status
export interface WireGuardStatus {
  success: boolean;
  status: 'up' | 'down';
  interface: string;
  port: number | null;
  peers: number;
  lastHandshake: string | null;
  error?: string;
}

export const getWireGuardStatus = async (): Promise<WireGuardStatus> => {
  const response = await api.get<WireGuardStatus>('/admin/wireguard/status');
  return response.data;
};

export default api;

export interface SshDetails {
  host: string; port: number; username: string; password?: string;
  privateKey?: string; passphrase?: string; fingerprint?: string;
}
export interface ProvisionJob {
  _id: string; server: string; state: 'queued' | 'installing' | 'ready' | 'failed';
  stage: string; error?: string; createdAt: string;
  events: { stage: string; at: string }[];
}
export const provisioningApi = {
  probe: async (ssh: SshDetails): Promise<{ success: boolean; fingerprint: string }> =>
    (await api.post('/admin/provisioning/probe', { ssh }, { timeout: 20000 })).data,
  create: async (payload: { ssh: SshDetails; countryId: string; cityId: string; wgPort: number; ipRange: string; mtu: number }): Promise<{ job: ProvisionJob }> =>
    (await api.post('/admin/provisioning', payload, { timeout: 45000 })).data,
  jobs: async (): Promise<{ jobs: ProvisionJob[] }> => (await api.get('/admin/provisioning')).data,
  retry: async (id: string): Promise<{ job: ProvisionJob }> => (await api.post(`/admin/provisioning/${id}/retry`)).data,
};
