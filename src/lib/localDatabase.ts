
import {
    MOCK_USERS,
    MOCK_VEHICLES,
    MOCK_SHOPS,
    MOCK_CAR_MODELS
} from './mockData';

const DB_KEY = 'lps_system_local_db';
const DB_VERSION = 'v1.6_role_update'; // Bumping to force schema update

export interface OrderEmail {
    id: string;
    sender: string;       // e.g. "Ratan Tata"
    sender_email: string; // e.g. "procurement@tatamotors.com"
    subject: string;      // e.g. "Order Request: 500 Units of Thar Roxx"
    body: string;         // The simulated email text
    received_date: string;
    is_read: boolean;
    is_starred: boolean;
    status: 'PENDING' | 'PROCESSED' | 'REJECTED';
    // Parsed Data (Hidden metadata for the system to 'understand' the email)
    parsed_model?: string;
    parsed_quantity?: number;
    parsed_date?: string;
    parsed_priority?: 'HIGH' | 'MEDIUM' | 'LOW';
    auto_reply?: {
        message: string;
        sent_date: string;
        status: 'SUCCESS' | 'FAILURE';
    };
}



class LocalDatabase {
    private db: any = {};

    constructor() {
        this.load();
    }

    private load() {
        const stored = localStorage.getItem(DB_KEY);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                // Auto-migration: If version mismatch, force reset to get new credentials
                if (parsed.version !== DB_VERSION) {
                    console.log('Database version mismatch. Resetting...');
                    this.reset();
                    return;
                }
                this.db = parsed;
                return;
            } catch (e) {
                console.error('Failed to parse local DB', e);
            }
        }
        this.reset();
    }

    reset() {
        this.db = {
            version: DB_VERSION,
            users: [...MOCK_USERS],
            vehicles: [...MOCK_VEHICLES],
            shops: [...MOCK_SHOPS],
            models: [...MOCK_CAR_MODELS],
            hourlyLogs: [],
            demands: [
                {
                    id: 1,
                    formatted_id: 'DEM-001',
                    model_id: '1',
                    model_name: 'Thar Roxx',
                    quantity: 1200,
                    start_date: '2025-04-01',
                    end_date: '2025-04-30',
                    status: 'PENDING',
                    line: 'T4-LINE',
                    manager: 'Manoj Singh',
                    customer: 'Mahindra & Mahindra',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 2,
                    formatted_id: 'DEM-002',
                    model_id: '3',
                    model_name: 'XUV 700',
                    quantity: 1500,
                    start_date: '2025-02-01',
                    end_date: '2025-02-28',
                    status: 'IN_PROGRESS',
                    line: 'Z101',
                    manager: 'Rajesh Sharma',
                    customer: 'Export Division',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 100,
                    formatted_id: 'DEM-READY-001',
                    model_id: '4',
                    model_name: 'ALTROZ RACER',
                    quantity: 850,
                    start_date: '2025-01-10',
                    end_date: '2025-02-15',
                    status: 'COMPLETED',
                    line: 'PAINT SHOP 2',
                    manager: 'Suresh Raina',
                    customer: 'Domestic Sales',
                    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString() // 5 days ago
                },
                {
                    id: 200,
                    formatted_id: 'DEM-003',
                    model_id: '4',
                    model_name: 'CURVV',
                    quantity: 1000,
                    start_date: '2025-03-01',
                    end_date: '2025-03-31',
                    status: 'PENDING',
                    line: 'BODY SHOP 1',
                    manager: 'Rajesh Sharma',
                    customer: 'Domestic Sales',
                    createdAt: new Date().toISOString()
                }
            ],
            emails: [
                {
                    id: 'MSG-TEST-001',
                    sender: 'Test Caller',
                    sender_email: '98165mkm@gmail.com',
                    subject: 'New Car Design Request',
                    body: 'Hello Admin,\n\nI want to place an order for a new car design model "LPS-Special".\nQuantity: 50 units.\n\nPlease confirm availability.',
                    received_date: new Date().toISOString(), // Just now
                    is_read: false,
                    is_starred: true,
                    status: 'PENDING',
                    parsed_model: 'LPS-Special',
                    parsed_quantity: 50,
                    parsed_date: '2025-02-28',
                    parsed_priority: 'HIGH'
                },
                {
                    id: 'MSG-001',
                    sender: 'Rajesh Kumar',
                    sender_email: 'procurement@tatamotors.com',
                    subject: 'Order for 500 XUVs - Feb Production',
                    body: 'Dear Team, Please process an order for 500 units of XUV model.\nWe need delivery by end of February. Regards, Rajesh',
                    received_date: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 mins ago
                    is_read: true,
                    is_starred: false,
                    status: 'PENDING',
                    parsed_model: 'XUV 700',
                    parsed_quantity: 500,
                    parsed_date: '2025-02-28',
                    parsed_priority: 'HIGH'
                },
                {
                    id: 'MSG-002',
                    sender: 'Sarah Williams',
                    sender_email: 'sarah@mahindra.com',
                    subject: 'Urgent: New Demand for Bolero',
                    body: 'Hi Admin, Attaching requirements for 200 Bolero units. Please confirm receipt and schedule.',
                    received_date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
                    is_read: true,
                    is_starred: false,
                    status: 'PENDING',
                    parsed_model: 'Bolero',
                    parsed_quantity: 200,
                    parsed_date: '2025-03-01',
                    parsed_priority: 'MEDIUM'
                },
                {
                    id: 'MSG-003',
                    sender: 'Sarah Jenkins',
                    sender_email: 'imports@global-auto.com',
                    subject: 'Inquiry: Scorpio N Export Batch',
                    body: 'Hello,\n\nWe constitute a request for 300 Scorpio N units for the export market.\n\nLet us know the timeline.',
                    received_date: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
                    is_read: true,
                    is_starred: false,
                    status: 'PROCESSED',
                    parsed_model: 'Scorpio N',
                    parsed_quantity: 300,
                    parsed_date: '2025-03-15',
                    parsed_priority: 'LOW'
                }
            ]
        };
        this.save();
    }

    save() {
        localStorage.setItem(DB_KEY, JSON.stringify(this.db));
    }

    getUserByUsername(username: string) {
        return (this.db.users || []).find((u: any) => u.username.toLowerCase() === username.toLowerCase());
    }

    getUsers() {
        return this.db.users || [];
    }

    addUser(user: any) {
        if (!this.db.users) this.db.users = [];
        // Ensure unique username
        if (this.getUserByUsername(user.username)) {
            throw new Error('Username already exists');
        }
        const newUser = { ...user, id: Date.now() };
        this.db.users.push(newUser);
        this.save();
        return newUser;
    }

    deleteUser(id: number) {
        if (!this.db.users) return;
        this.db.users = this.db.users.filter((u: any) => u.id !== id);
        this.save();
    }

    updateUser(id: number, updates: any) {
        if (!this.db.users) return;

        const userIndex = this.db.users.findIndex((u: any) => u.id === id);
        if (userIndex === -1) throw new Error('User not found');

        const existingUser = this.db.users[userIndex];

        // Check for username collision if username is being changed
        if (updates.username && updates.username !== existingUser.username) {
            if (this.getUserByUsername(updates.username)) {
                throw new Error('Username already exists');
            }
        }

        const updatedUser = { ...existingUser, ...updates };
        this.db.users[userIndex] = updatedUser;
        this.save();
        return updatedUser;
    }

    getVehicles() {
        return this.db.vehicles || [];
    }

    getShops() {
        return this.db.shops || [];
    }

    addHourlyLog(log: any) {
        if (!this.db.hourlyLogs) this.db.hourlyLogs = [];
        const newLog = { ...log, id: Date.now(), createdAt: new Date().toISOString() };
        this.db.hourlyLogs.push(newLog);
        this.save();
        return newLog;
    }

    getGChartData() {
        // Return monthly g-chart data
        return [
            {
                model_name: 'Thar Roxx',
                days: Array.from({ length: 31 }, (_, i) => ({ plan: 5, actual: i < 15 ? (Math.random() > 0.2 ? 5 : 4) : 0 }))
            },
            {
                model_name: 'Scorpio N',
                days: Array.from({ length: 31 }, (_, i) => ({ plan: 6, actual: i < 15 ? 6 : 0 }))
            },
            {
                model_name: 'XUV 700',
                days: Array.from({ length: 31 }, (_, i) => ({ plan: 4, actual: i < 15 ? (Math.random() > 0.3 ? 4 : 3) : 0 }))
            }
        ];
    }

    getDemands() {
        return this.db.demands || [];
    }

    addDemand(demand: any) {
        if (!this.db.demands) this.db.demands = [];

        // Generate formatted ID
        const count = this.db.demands.length + 1;
        const formatted_id = `DEM-${String(count).padStart(3, '0')}`;

        const newDemand = {
            ...demand,
            id: Date.now(),
            formatted_id,
            status: demand.status || 'PENDING',
            createdAt: new Date().toISOString()
        };
        this.db.demands.push(newDemand);
        this.save();
        return newDemand;
    }

    updateDemandStatus(id: number, status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED') {
        if (!this.db.demands) return;
        const demand = this.db.demands.find((d: any) => d.id === id);
        if (demand) {
            demand.status = status;
            this.save();
        }
    }

    deleteDemand(id: number) {
        if (!this.db.demands) return;
        this.db.demands = this.db.demands.filter((d: any) => d.id !== id);
        this.save();
    }

    updateDemand(id: number, updates: any) {
        if (!this.db.demands) return;
        const index = this.db.demands.findIndex((d: any) => d.id === id);
        if (index !== -1) {
            this.db.demands[index] = { ...this.db.demands[index], ...updates };
            this.save();
        }
    }

    getCarModels() {
        return this.db.models || [];
    }

    getProductionLines() {
        return ['T4-LINE', 'Z101', 'BODY-SHOP', 'PAINT-SHOP', 'ASSEMBLY-1'];
    }

    getManagers() {
        return (this.db.users || []).filter((u: any) =>
            u.role === 'Supervisor' ||
            u.role === 'Admin'
        );
    }

    addModel(model: any) {
        if (!this.db.models) this.db.models = [];
        const newModel = {
            ...model,
            id: Date.now(),
            createdAt: new Date().toISOString()
        };
        this.db.models.push(newModel);
        this.save();
        return newModel;
    }


    // --- Email Inbox ---
    getEmails(): OrderEmail[] {
        return this.db.emails || [];
    }

    markEmailAsRead(id: string) {
        if (!this.db.emails) return;
        const email = this.db.emails.find((e: any) => e.id === id);
        if (email) {
            email.is_read = true;
            this.save();
        }
    }

    updateEmailStatus(id: string, status: 'PROCESSED' | 'REJECTED') {
        if (!this.db.emails) return;
        const email = this.db.emails.find((e: any) => e.id === id);
        if (email) {
            email.status = status;
            this.save();
        }
    }

    /**
     * Simulation of an Order Email being RECEIVED.
     * Triggers the "Auto Agent" logic to process and schedule.
     */
    simulateIncomingOrder(emailData: Partial<OrderEmail>) {
        const id = `MSG-NEW-${Date.now()}`;
        const newEmail: OrderEmail = {
            id,
            sender: emailData.sender || 'Unknown Sender',
            sender_email: emailData.sender_email || 'client@example.com',
            subject: emailData.subject || 'New Digital Order',
            body: emailData.body || 'Order text content...',
            received_date: new Date().toISOString(),
            is_read: false,
            is_starred: false,
            status: 'PENDING',
            parsed_model: emailData.parsed_model,
            parsed_quantity: emailData.parsed_quantity,
            parsed_date: emailData.parsed_date || new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
            parsed_priority: emailData.parsed_priority || 'MEDIUM'
        };

        if (!this.db.emails) this.db.emails = [];
        this.db.emails.unshift(newEmail); // Add to top
        this.save();

        // Trigger Auto Agent
        return this.autoScheduleAgent(id);
    }

    private autoScheduleAgent(emailId: string) {
        const email = this.db.emails.find((e: any) => e.id === emailId);
        if (!email) return;

        // 1. Check if model exists
        const models = this.getCarModels();
        const modelExists = models.some((m: any) =>
            m.name.toLowerCase().includes(email.parsed_model?.toLowerCase() || '')
        );

        if (modelExists) {
            // AUTO SCHEDULE: Create a Demand automatically
            const newDemand = this.addDemand({
                model_name: email.parsed_model,
                quantity: email.parsed_quantity || 10,
                start_date: email.parsed_date.split('T')[0],
                end_date: new Date(new Date(email.parsed_date).getTime() + 1000 * 60 * 60 * 24 * 30).toISOString().split('T')[0],
                line: 'T4-LINE', // Default auto-selected line
                manager: 'Manoj Singh',
                customer: email.sender,
                status: 'PENDING'
            });

            // Update Email with SUCCESS Auto Reply
            email.auto_reply = {
                message: `AUTOBOT: Order for ${email.parsed_quantity} units of ${email.parsed_model} has been RECEIVED and AUTO-SCHEDULED (Ref: ${newDemand.formatted_id}). Production starts on ${newDemand.start_date}.`,
                sent_date: new Date().toISOString(),
                status: 'SUCCESS'
            };
            email.status = 'PROCESSED';
        } else {
            // Update Email with FAILURE Auto Reply
            email.auto_reply = {
                message: `AUTOBOT: Order RECEIVED but the model "${email.parsed_model}" is NOT REGISTERED in our system. Order Rejected. Please contact the administrator.`,
                sent_date: new Date().toISOString(),
                status: 'FAILURE'
            };
            email.status = 'REJECTED';
        }

        this.save();
        return email;
    }
}

export const localDB = new LocalDatabase();
