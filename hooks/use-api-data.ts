/**
 * React Hook for API Data
 * 
 * This hook provides easy access to backend data in your React components
 * without modifying your existing component structure.
 */

import { useState, useEffect } from 'react';
import { apiClient, CommunityDashboardData } from '@/lib/api-client';


// Community Dashboard Data Hook
export function useCommunityDashboardData() {
  const [data, setData] = useState<CommunityDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const result = await apiClient.getCommunityDashboardData() as CommunityDashboardData;
        setData(result);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch community dashboard data');
        console.error('Community dashboard data fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const refresh = async () => {
    try {
      setLoading(true);
      const result = await apiClient.getCommunityDashboardData() as CommunityDashboardData;
      setData(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh community dashboard data');
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, refresh };
}


// Generic API Data Hook
export function useApiData<T>(
  fetchFunction: () => Promise<T>,
  dependencies: any[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const result = await fetchFunction();
        setData(result);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch data');
        console.error('API data fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, dependencies);

  const refresh = async () => {
    try {
      setLoading(true);
      const result = await fetchFunction();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh data');
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, refresh };
}

// Energy Trends Hook
export function useEnergyTrends(days: number = 30) {
  return useApiData(() => apiClient.getEnergyTrends(days), [days]);
}

// Debug Hooks
export function useTestCommunityData() {
  return useApiData(() => apiClient.testCommunityData());
}

export function useDebugInfo() {
  return useApiData(() => apiClient.getDebugInfo());
}

// Demand Response Hook
export function useDemandResponse() {
  return useApiData(() => apiClient.getDemandResponse());
}

// Grid Telemetry Hook
export function useGridTelemetry() {
  return useApiData(() => apiClient.getGridTelemetry());
}

// DR Programs Hooks (scaffold)
export function useDRPrograms() {
  return useApiData(() => apiClient.getDRPrograms());
}

// System Notices Hooks
export function useSystemNotices() {
  return useApiData(() => apiClient.getSystemNotices());
}

// User Dashboard Hook
export function useUserDashboard(userId: string = 'demo') {
  return useApiData(() => apiClient.getUserDashboard(userId), [userId]);
}
