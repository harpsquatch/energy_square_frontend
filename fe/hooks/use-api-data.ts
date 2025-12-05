/**
 * React Hook for API Data
 * 
 * This hook provides easy access to backend data in your React components
 * without modifying your existing component structure.
 */

import { useState, useEffect } from 'react';
import { apiClient, CommunityDashboardData } from '@/lib/api-client';


// Community Dashboard Data Hook - single call gets all CSV data (includes trends and telemetry)
export function useCommunityDashboardData(trendsDays: number = 30) {
  const [data, setData] = useState<CommunityDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const result = await apiClient.getCommunityDashboardData(trendsDays) as CommunityDashboardData;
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
  }, [trendsDays]);

  const refresh = async () => {
    try {
      setLoading(true);
      const result = await apiClient.getCommunityDashboardData(trendsDays) as CommunityDashboardData;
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

// Model Status Hook - checks for configuration warnings
export function useModelStatus() {
  return useApiData(() => apiClient.getModelStatus());
}

// Debug Hooks (for development only)
export function useTestCommunityData() {
  return useApiData(() => apiClient.testCommunityData());
}

export function useDebugInfo() {
  return useApiData(() => apiClient.getDebugInfo());
}


// System Notices Hooks
export function useSystemNotices() {
  return useApiData(() => apiClient.getSystemNotices());
}

// User Dashboard Hook - single call gets all user data (optionally includes users list)
export function useUserDashboard(userId: string = 'user_001', includeUsers: boolean = false, autoRefresh: boolean = true) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const result = await apiClient.getUserDashboard(userId, includeUsers);
      setData(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch user dashboard data');
      console.error('User dashboard data fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    
    // Auto-refresh every 10 seconds if enabled
    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchData();
      }, 10000); // Refresh every 10 seconds
      
      return () => clearInterval(interval);
    }
  }, [userId, includeUsers, autoRefresh]);

  const refresh = async () => {
    await fetchData();
  };

  return { data, loading, error, refresh };
}
