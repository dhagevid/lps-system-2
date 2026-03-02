import { localDB } from '../lib/localDatabase';
import type { ManagerSummary, GChartData } from '../types/dashboard';

/**
 * Industry-standard API client pattern.
 * Decouples technical implementation (localDB, axios, fetch) from business logic.
 */
export const apiClient = {
    manager: {
        getSummary: async (): Promise<ManagerSummary> => {
            // Simulating API latency
            await new Promise(resolve => setTimeout(resolve, 800));
            return {
                total_output: 840,
                plan_adherence: 94.5,
                daily_target: 45,
                active_shop: 'ASSEMBLY-01'
            };
        },
        getGChartData: async (): Promise<GChartData[]> => {
            // Using localDB for now, which returns any[]
            const rawData = await localDB.getGChartData();

            // Mapping raw data to strict GChartData interface
            return rawData.map((item: any) => ({
                model_name: item.model_name || 'UNKNOWN-MOD',
                days: item.days || []
            }));
        }
    },
    admin: {
        getSummary: async () => {
            return {
                oee: '84.5%',
                node_efficiency: '98.2%',
                production_units: '1,248',
                security_status: 'Verified'
            };
        }
    }
};
