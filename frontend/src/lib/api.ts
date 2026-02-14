// API Client for backend communication

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

interface ApiError {
  error: string;
  code?: string;
}

class ApiClient {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = API_BASE + endpoint;
    
    const config: RequestInit = {
      ...options,
      credentials: 'include', // Important for cookies
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    const response = await fetch(url, config);
    
    if (!response.ok) {
      const errorData: ApiError = await response.json().catch(() => ({
        error: 'حدث خطأ غير متوقع',
      }));
      throw new Error(errorData.error || 'Request failed');
    }

    return response.json();
  }

  // Auth endpoints
  async login(username: string, pin: string) {
    return this.request<{ user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, pin }),
    });
  }

  async logout() {
    return this.request<{ message: string }>('/auth/logout', {
      method: 'POST',
    });
  }

  async getMe() {
    return this.request<{ user: User; activeSiteId?: string }>('/auth/me');
  }

  async setSite(siteId: string) {
    return this.request<{ message: string; siteId: string }>('/auth/set-site', {
      method: 'POST',
      body: JSON.stringify({ siteId }),
    });
  }

  // Sites endpoints
  async getSites() {
    return this.request<SiteWithStatus[]>('/sites');
  }

  async getSite(siteId: string) {
    return this.request<Site>('/sites/' + siteId);
  }

  // Workforce endpoints
  async getWorkforceToday(siteId: string) {
    return this.request<WorkforceEntry | null>('/workforce/today?siteId=' + siteId);
  }

  async saveWorkforce(data: WorkforceInput) {
    return this.request<WorkforceEntry>('/workforce', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateWorkforce(id: string, data: Partial<WorkforceInput>) {
    return this.request<WorkforceEntry>('/workforce/' + id, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Tools endpoints
  async getTools(search?: string) {
    const params = search ? '?search=' + encodeURIComponent(search) : '';
    return this.request<Tool[]>('/tools' + params);
  }

  async getToolByCode(code: string) {
    return this.request<Tool>('/tools/code/' + code);
  }

  async getStock(siteId: string) {
    return this.request<StockItem[]>('/tools/stock?siteId=' + siteId);
  }

  // Transfers endpoints
  async getIncomingTransfers(siteId: string) {
    return this.request<Transfer[]>('/transfers/incoming?siteId=' + siteId);
  }

  async getOutgoingTransfers(siteId: string) {
    return this.request<Transfer[]>('/transfers/outgoing?siteId=' + siteId);
  }

  async createTransfer(data: TransferInput) {
    return this.request<Transfer>('/transfers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async receiveTransfer(transferId: string) {
    return this.request<{ message: string; transfer: Transfer }>('/transfers/' + transferId + '/receive', {
      method: 'POST',
    });
  }

  // Dashboard endpoints (admin)
  async getKPIs() {
    return this.request<DashboardKPIs>('/dashboard/kpis');
  }

  async getWorkforceReport(startDate?: string, endDate?: string) {
    let params = '';
    if (startDate) params += '?startDate=' + startDate;
    if (endDate) params += (params ? '&' : '?') + 'endDate=' + endDate;
    return this.request<WorkforceReportEntry[]>('/dashboard/workforce' + params);
  }

  async getStockReport() {
    return this.request<SiteStockReport[]>('/dashboard/stock');
  }

  async getTransferHistory(status?: string) {
    const params = status ? '?status=' + status : '';
    return this.request<Transfer[]>('/dashboard/transfers' + params);
  }
}

export const api = new ApiClient();

// Types
export interface User {
  id: string;
  username: string;
  role: 'ADMIN' | 'SITE_MANAGER';
}

export interface Site {
  id: string;
  name: string;
  address?: string;
  isActive: boolean;
}

export interface SiteWithStatus extends Site {
  hasWorkforceToday: boolean;
}

export interface WorkforceEntry {
  id: string;
  siteId: string;
  entryDate: string;
  workers: number;
  craftsmen: number;
  tradesJson?: TradesJson;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface TradesJson {
  electrician?: number;
  plumber?: number;
  carpenter?: number;
  welder?: number;
  mason?: number;
  painter?: number;
  hvac?: number;
  other?: number;
}

export interface WorkforceInput {
  siteId: string;
  workers: number;
  craftsmen: number;
  tradesJson?: TradesJson;
}

export interface Tool {
  id: string;
  code: string;
  name: string;
  category: string;
  serial?: string;
  status: 'OK' | 'MAINTENANCE' | 'LOST';
}

export interface StockItem {
  siteId: string;
  toolId: string;
  quantity: number;
  tool: Tool;
}

export interface Transfer {
  id: string;
  fromSiteId: string;
  toSiteId: string;
  status: 'PENDING' | 'RECEIVED' | 'CANCELLED';
  notes?: string;
  createdBy: string;
  receivedBy?: string;
  createdAt: string;
  receivedAt?: string;
  fromSite?: Site;
  toSite?: Site;
  items: TransferItem[];
  creator?: { username: string };
}

export interface TransferItem {
  id: string;
  transferId: string;
  toolId: string;
  quantity: number;
  tool?: Tool;
}

export interface TransferInput {
  fromSiteId: string;
  toSiteId: string;
  items: { toolId: string; quantity: number }[];
  notes?: string;
}

export interface DashboardKPIs {
  activeSites: number;
  todayWorkers: number;
  todayCraftsmen: number;
  recentTransfers: number;
  pendingTransfers: number;
  sitesWithWorkforce: number;
  sitesWithoutWorkforce: number;
}

export interface WorkforceReportEntry extends WorkforceEntry {
  site: { name: string };
}

export interface SiteStockReport {
  site: { id: string; name: string };
  items: { tool: Tool; quantity: number }[];
}
