
import { UserRole } from '../config/roles';


export const MOCK_USERS = [
    {
        id: 1,
        username: 'admin',
        password: 'admin123',
        role: UserRole.ADMIN,
        name: 'System Admin',
        email: 'admin@lps.com'
    },
    {
        id: 2,
        username: 'deo',
        password: 'password',
        role: UserRole.DEO,
        name: 'Data Entry Operator',
        email: 'deo@lps.com'
    },
    {
        id: 3,
        username: 'supervisor',
        password: 'password',
        role: UserRole.SUPERVISOR,
        name: 'Shop Supervisor',
        email: 'supervisor@lps.com'
    }
];

// Vehicles / Orders (Replacing old Jobs)
export const MOCK_VEHICLES = [
    {
        id: 101,
        vin: 'VIN-2024-001',
        shop_name: 'Body Shop',
        current_step: 'Welding',
        status: 'IN_PROGRESS',
        has_issues: false,
        priority: 'NORMAL',
        created_at: '2024-02-01T09:00:00Z',
        description: 'Thar Roxx - White - Diesel'
    },
    {
        id: 102,
        vin: 'VIN-2024-002',
        shop_name: 'Paint Shop',
        current_step: 'Top Coat',
        status: 'PENDING_VERIFICATION',
        has_issues: false,
        priority: 'HIGH',
        created_at: '2024-02-01T10:00:00Z',
        description: 'Scorpio N - Black - Petrol'
    }
];

export const MOCK_GCHART_DATA = [
    { model: 'Thar Roxx', plan: 10, actual: 8, efficiency: 80 },
    { model: 'Scorpio N', plan: 15, actual: 15, efficiency: 100 },
    { model: 'XUV 700', plan: 12, actual: 10, efficiency: 83.3 }
];

export const MOCK_SHOPS = [
    { id: 1, name: 'Body Shop', code: 'BODY' },
    { id: 2, name: 'Paint Shop', code: 'PAINT' },
    { id: 3, name: 'Assembly Shop', code: 'ASY' }
];

export const MOCK_CAR_MODELS = [
    { id: 1, name: 'Thar Roxx', model_code: 'TH-24' },
    { id: 2, name: 'Scorpio N', model_code: 'SN-24' },
    { id: 3, name: 'XUV 700', model_code: 'X7-24' },
    { id: 4, name: 'CURVV', model_code: 'CV-25' }
];
