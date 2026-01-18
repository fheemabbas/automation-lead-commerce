import { PrismaService } from '../prisma/prisma.service';
export declare class TenantService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    resolvePublicTenant(tenantId?: string, subdomain?: string): Promise<{
        id: string;
        name: string;
        subdomain: string;
        themeMode: string;
        primaryColor: string;
        secondaryColor: string;
        logoUrl: string | null;
    } | null>;
    updateLogo(tenantId: string, logoUrl: string): Promise<{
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
    findAll(): Promise<({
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
    findOne(id: string): Promise<{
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
    }>;
}
