// Authentication
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  token: string;
  user: {
    id: string;
    email: string;
    role?: 'user' | 'admin';
  };
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  token: string;
  user: {
    id: string;
    email: string;
    emailVerified: boolean;
  };
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  success: boolean;
  message: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  password: string;
}

export interface ResetPasswordResponse {
  success: boolean;
  message: string;
}

// User
export interface User {
  emailVerified?: boolean;
  id: string;
  email: string;
  premium: boolean;
  premiumStartAt?: Date | string | null;
  premiumEndAt?: Date | string | null;
  dataLimit: number;
  dataUsed: number;
  dailyDataLimit: number;
  dailyDataUsed: number;
  activeConnections: number;
  isBanned: boolean;
  banUntil?: Date;
  multiLoginLimit: number;
  createdAt: Date;
}

export interface UserResponse {
  success: boolean;
  count: number;
  users: User[];
}

export interface AdminConnection {
  id: string;
  type: 'user' | 'guest';
  userId: string | null;
  email: string | null;
  guestDeviceId: string | null;
  server: {
    id: string;
    country: string;
    city: string;
    ip: string;
  } | null;
  protocol: string;
  connectedAt: Date;
  clientIP: string | null;
  publicKey: string | null;
}

export interface AdminConnectionResponse {
  success: boolean;
  count: number;
  connections: AdminConnection[];
}

// Server
export interface Server {
  management?: 'agent' | 'ssh';
  metrics?: { memoryUsedMb?: number; memoryTotalMb?: number; loadPercent?: number; checkedAt?: string; error?: string };
  id: string;
  country: string | { id: string; name: string; code: string; flag?: string };
  city: string | { id: string; name: string; coordinates?: { latitude: number; longitude: number } };
  ip: string;
  load: number;
  protocol: string;
  active: boolean;
  status: string;
  activeConnections: number;
  totalConnections: number;
  activePeers?: number;
  lastHeartbeat?: Date;
  port?: number;
  ipRange?: string;
  endpoint?: string;
  agentUrl?: string;
  publicKey?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ServerResponse {
  success: boolean;
  count: number;
  servers: Server[];
}

// Log
export interface Log {
  id: string;
  type: string;
  userId?: string;
  userEmail?: string;
  email?: string;
  ip: string;
  endpoint: string;
  action: string;
  timestamp: Date;
  status: string;
  details?: any;
}

export interface LogResponse {
  success: boolean;
  count: number;
  logs: Log[];
  total: number;
  page: number;
  totalPages: number;
}

// Abuse
export interface AbuseItem {
  banned?: boolean;
  banUntil?: string | null;
  id: string;
  type: string;
  category: string;
  identifier: string;
  userEmail?: string;
  count: number;
  severity: string;
  lastOccurrence: Date;
  status: string;
}

export interface AbuseResponse {
  success: boolean;
  count: number;
  items: AbuseItem[];
  total: number;
  page: number;
  totalPages: number;
}

// Dashboard Stats
export interface DashboardStats {
  totalUsers: number;
  activeConnections: number;
  totalServers: number;
  averageServerLoad: number;
  monthlyTraffic: {
    bytes: number;
    formatted: string;
    connections: number;
  };
  serverLoads: Array<{ id: string; country: string; city: string; protocol: string; activeConnections: number; load: number }>;
  charts: {
    traffic: Array<{ date: string; dataUsed: number; connections: number }>;
    connections: Array<{ date: string; total: number; active: number }>;
  };
}

export interface DashboardStatsResponse {
  success: boolean;
  stats: DashboardStats;
}

export interface AppSettings {
  guestDataLimitBytes: number;
  userMonthlyDataLimitBytes: number;
  privacyLastAuditDate: string;
  privacyFullReportText: string;
  appVersionLabel: string;
  updateLatestVersion: string;
  updateLatestVersionAndroid?: string;
  updateLatestVersionIos?: string;
  updateLevelAndroid?: 'none' | 'optional' | 'force';
  updateLevelIos?: 'none' | 'optional' | 'force';
  updateLevel: 'none' | 'optional' | 'force';
  updateTitle: string;
  updateMessage: string;
  updateStoreUrl: string;
  updateStoreUrlAndroid?: string;
  updateStoreUrlIos?: string;
}

export interface AppSettingsResponse {
  success: boolean;
  settings: AppSettings;
}

// Country
export interface Country {
  id: string;
  name: string;
  code: string;
  flag?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CountryResponse {
  success: boolean;
  count: number;
  countries: Country[];
}

// City
export interface City {
  id: string;
  name: string;
  country: string | { id: string; name: string; code: string };
  active: boolean;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface CityResponse {
  success: boolean;
  count: number;
  cities: City[];
}

export interface UserTrafficDetail {
  success: boolean;
  user: User;
  statistics: {
    totalConnections: number; activeConnections: number; totalDataUsed: number;
    quotaUsage: Record<'monthly' | 'daily', { used: number; limit: number; percentage: string }>;
  };
  connections: { id: string; server: { country: string; city: string } | null; country: string; protocol: string; connectedAt: string; duration: number; dataUsed: number; active: boolean }[];
}
