import { localDB } from '../../lib/localDatabase';

export async function getGChartData() {
    return localDB.getGChartData();
}

export async function getManagerSummary() {
    return {
        total_output: 840,
        plan_adherence: 94.5,
        daily_target: 45,
        active_shop: 'ASSEMBLY-01'
    };
}
