export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';
export type Lifecycle = 'DRAFT' | 'PUBLISHED' | 'DEPRECATED' | 'RETIRED';
export type KeyStatus = 'ACTIVE' | 'REVOKED' | 'EXPIRED';

export interface EndpointItem {
  id: string;
  method: HttpMethod;
  path: string;
  summary: string;
  requiredScope: string;
}

export interface ApiVersionItem {
  id: string;
  versionTag: string;
  lifecycle: Lifecycle;
  endpoints: EndpointItem[];
  diffAdded?: string[];
  diffRemoved?: string[];
}

export interface ServiceItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  upstreamUrl: string;
  visibility: 'PUBLIC' | 'PRIVATE';
  versions: ApiVersionItem[];
}

export interface ConsumerItem {
  id: string;
  name: string;
  email: string;
  status: 'ACTIVE' | 'SUSPENDED';
  quotaUsed: number;
  quotaLimit: number;
}

export interface ApiKeyItem {
  id: string;
  name: string;
  consumerId: string;
  prefix: string;
  scopes: string[];
  rateLimitLabel: string;
  status: KeyStatus;
  createdAt: string;
}

export interface PolicyItem {
  id: string;
  name: string;
  type: 'RATE_LIMIT' | 'QUOTA';
  rule: string;
  usagePct: number;
}

export interface RequestLogItem {
  id: string;
  requestId: string;
  method: HttpMethod;
  statusCode: number;
  serviceSlug: string;
  path: string;
  latencyMs: number;
  overheadMs: number;
  threat: 'NONE' | 'MEDIUM' | 'HIGH';
  timestamp: string;
  headers: Record<string, string>;
  errorType?: string;
  errorDetail?: string;
}

export interface AuditLogItem {
  id: string;
  action: string;
  actor: string;
  resource: string;
  timestamp: string;
}

export interface OrganizationData {
  id: string;
  slug: string;
  name: string;
  totalRequests: number;
  requestsPerMin: number;
  p95OverheadMs: number;
  healthScore: {
    overall: number;
    grade: 'A' | 'B' | 'C' | 'D' | 'F';
    design: number;
    security: number;
    performance: number;
  };
  services: ServiceItem[];
  consumers: ConsumerItem[];
  apiKeys: ApiKeyItem[];
  policies: PolicyItem[];
  recentRequests: RequestLogItem[];
  auditLogs: AuditLogItem[];
}
