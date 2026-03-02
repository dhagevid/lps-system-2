import { useState, useEffect } from 'react';
import { apiClient } from '../../../api/apiClient';
import type { ManagerSummary, GChartData } from '../../../types/dashboard';

/**
 * Industry-level custom hook pattern.
 * Encapsulates data fetching, state management, and side effects.
 */
export const useManagerDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [summary, setSummary] = useState<ManagerSummary | null>(null);
    const [gChartData, setGChartData] = useState<GChartData[]>([]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [sum, chart] = await Promise.all([
                apiClient.manager.getSummary(),
                apiClient.manager.getGChartData()
            ]);
            setSummary(sum);
            setGChartData(chart);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to synchronize production data'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    return {
        summary,
        gChartData,
        loading,
        error,
        refresh: fetchData
    };
};
