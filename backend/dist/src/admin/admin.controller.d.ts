import { AdminService } from './admin.service';
export declare class AdminController {
    private readonly adminService;
    constructor(adminService: AdminService);
    getStats(): Promise<{
        totalTenants: number;
        activeTenants: number;
        totalProducts: number;
        totalLeads: number;
        totalViews: number;
    }>;
    findAllTenants(): Promise<({
        subscriptions: ({
            plan: {
                id: string;
                name: string;
                description: string | null;
                monthlyPrice: number;
                yearlyPrice: number;
                currency: string;
                maxUsers: number | null;
                maxProducts: number | null;
                maxLeadsPerMonth: number | null;
                customBranding: boolean;
                advancedAnalytics: boolean;
                apiAccess: string;
                supportLevel: string;
                ssoEnabled: boolean;
                trialDays: number;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            status: string;
            startDate: Date;
            endDate: Date | null;
            trialEnds: Date | null;
            billingCycle: string;
            planId: string;
        })[];
        _count: {
            users: number;
            products: number;
            leads: number;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        subdomain: string;
        themeMode: string;
        primaryColor: string;
        secondaryColor: string;
        logoUrl: string | null;
        status: string;
    })[]>;
    findAllPlans(): Promise<{
        id: string;
        name: string;
        description: string | null;
        monthlyPrice: number;
        yearlyPrice: number;
        currency: string;
        maxUsers: number | null;
        maxProducts: number | null;
        maxLeadsPerMonth: number | null;
        customBranding: boolean;
        advancedAnalytics: boolean;
        apiAccess: string;
        supportLevel: string;
        ssoEnabled: boolean;
        trialDays: number;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    updatePlan(id: string, dto: any): Promise<{
        id: string;
        name: string;
        description: string | null;
        monthlyPrice: number;
        yearlyPrice: number;
        currency: string;
        maxUsers: number | null;
        maxProducts: number | null;
        maxLeadsPerMonth: number | null;
        customBranding: boolean;
        advancedAnalytics: boolean;
        apiAccess: string;
        supportLevel: string;
        ssoEnabled: boolean;
        trialDays: number;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updateTenantStatus(id: string, status: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        subdomain: string;
        themeMode: string;
        primaryColor: string;
        secondaryColor: string;
        logoUrl: string | null;
        status: string;
    }>;
}
