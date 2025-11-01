/**
 * API Client for Energy Square Backend
 * 
 * This service provides methods to fetch real data from the FastAPI backend
 * without modifying your existing frontend components.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  // Community Dashboard Data - single call gets all CSV data (includes trends and telemetry in grid_interaction)
  async getCommunityDashboardData(trendsDays: number = 30) {
    return this.request(`/community-dashboard/presentation/community-dashboard?include_trends=true&trends_days=${trendsDays}`);
  }

  // Debug Endpoints (for development only)
  async testCommunityData() {
    return this.request('/community-dashboard/test-community');
  }

  async getDebugInfo() {
    return this.request('/community-dashboard/debug');
  }


  // System Notices
  async getSystemNotices() {
    return this.request('/system/system-notices');
  }
  async createSystemNotice(payload: any) {
    return this.request('/system/system-notices', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  // User Dashboard - single call gets all user data (optionally includes users list)
  async getUserDashboard(userId: string = 'user_001', includeUsers: boolean = false) {
    return this.request(`/user/user-dashboard?user_id=${userId}&include_users=${includeUsers}`);
  }

  async initializeSampleUsers() {
    return this.request('/user/initialize-sample-users', {
      method: 'POST'
    });
  }

  // Health Check
  async healthCheck() {
    return this.request('/health');
  }
}

// Export singleton instance
export const apiClient = new ApiClient();

// Export types for TypeScript

export interface CommunityDashboardData {
  total_energy_flow: {
    generation: {
      live: number;
      history_24h: number;
    };
    consumption: {
      live: number;
      history_24h: number;
    };
    net: number;
    source_breakdown: {
      solar: number;
      wind: number;
      grid: number;
      battery: number;
    };
  };
  storage_network: {
    total_capacity: number;
    aggregate_soc: number;
    distribution: {
      north: number;
      south: number;
      center: number;
    };
    critical_alerts: any[];
  };
  grid_interaction: {
    stability_index: number;
    import_rate: number;
    export_rate: number;
    outage_zones: any[];
  };
  participation_summary: {
    active_members: number;
    contribution_tiers: {
      gold: number;
      silver: number;
      bronze: number;
    };
    demand_response_engagement: number;
  };
  carbon_metrics: {
    total_offset_kg: number;
    baseline_comparison: number;
    regional_rank: number;
  };
  marketplace_activity: {
    volume_traded_kwh: number;
    volume_traded_currency: number;
    number_of_trades: number;
    price_fluctuation: number;
    top_traders: Array<{
      name: string;
      volume: number;
      rank: number;
    }>;
  };
  alerts_system_notices: Array<{
    type: string;
    severity: string;
    message: string;
    affected_users: number;
  }>;
  leaderboards: {
    top_producers: Array<{
      name: string;
      production: number;
      rank: number;
    }>;
    most_efficient: Array<{
      name: string;
      efficiency: number;
      rank: number;
    }>;
    carbon_offsetters: Array<{
      name: string;
      offset: number;
      rank: number;
    }>;
  };
}


