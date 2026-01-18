import { PrismaService } from '../prisma/prisma.service';
import { ChangePlanDto } from './dto/subscription.dto';
export declare class SubscriptionService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getPlans(): Promise<{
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
    getCurrentSubscription(tenantId: string): Promise<{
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
    }>;
    changePlan(tenantId: string, dto: ChangePlanDto): Promise<{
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
    }>;
    private validateDowngrade;
}
