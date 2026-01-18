import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ChangePlanDto } from './dto/subscription.dto';

@Injectable()
export class SubscriptionService {
    constructor(private readonly prisma: PrismaService) { }

    /**
     * Get all active subscription plans
     */
    async getPlans() {
        return this.prisma.plan.findMany({
            where: { isActive: true },
            orderBy: { monthlyPrice: 'asc' },
        });
    }

    /**
     * Get current subscription for a tenant
     */
    async getCurrentSubscription(tenantId: string) {
        const subscription = await this.prisma.subscription.findFirst({
            where: {
                tenantId,
                status: { in: ['trial', 'active'] },
            },
            include: { plan: true },
            orderBy: { createdAt: 'desc' },
        });

        if (!subscription) {
            throw new NotFoundException('No active subscription found');
        }

        return subscription;
    }

    /**
     * Change subscription plan
     */
    async changePlan(tenantId: string, dto: ChangePlanDto) {
        // Get new plan
        const newPlan = await this.prisma.plan.findUnique({
            where: { id: dto.planId },
        });

        if (!newPlan || !newPlan.isActive) {
            throw new BadRequestException('Invalid plan selected');
        }

        // Get current subscription
        const currentSubscription = await this.prisma.subscription.findFirst({
            where: {
                tenantId,
                status: { in: ['trial', 'active'] },
            },
            include: { plan: true },
            orderBy: { createdAt: 'desc' },
        });

        if (!currentSubscription) {
            throw new NotFoundException('No active subscription found');
        }

        // Check if it's the same plan
        if (currentSubscription.planId === dto.planId) {
            throw new BadRequestException('You are already on this plan');
        }

        // Check if downgrade is allowed (validate current usage)
        const isDowngrade = (newPlan.monthlyPrice || 0) < (currentSubscription.plan.monthlyPrice || 0);

        if (isDowngrade) {
            await this.validateDowngrade(tenantId, newPlan);
        }

        // Update subscription
        const billingCycle = dto.billingCycle || currentSubscription.billingCycle || 'monthly';
        const now = new Date();
        const endDate = new Date(now);
        endDate.setMonth(endDate.getMonth() + (billingCycle === 'yearly' ? 12 : 1));

        const updatedSubscription = await this.prisma.subscription.update({
            where: { id: currentSubscription.id },
            data: {
                planId: dto.planId,
                billingCycle,
                startDate: now,
                endDate,
            },
            include: { plan: true },
        });

        // Create audit log
        await this.prisma.auditLog.create({
            data: {
                tenantId,
                action: 'CHANGE_PLAN',
                entity: 'Subscription',
                entityId: updatedSubscription.id,
                description: `Plan changed from ${currentSubscription.plan.name} to ${newPlan.name}`,
            },
        });

        return updatedSubscription;
    }

    /**
     * Validate if downgrade is allowed based on current usage
     */
    private async validateDowngrade(tenantId: string, newPlan: any) {
        // Check active products count
        if (newPlan.maxProducts !== null) {
            const activeProductsCount = await this.prisma.product.count({
                where: { tenantId, isActive: true },
            });

            if (activeProductsCount > newPlan.maxProducts) {
                throw new BadRequestException(
                    `Cannot downgrade: You have ${activeProductsCount} active products, but the ${newPlan.name} plan only allows ${newPlan.maxProducts}. Please deactivate some products first.`
                );
            }
        }

        // Check users count
        if (newPlan.maxUsers !== null) {
            const usersCount = await this.prisma.user.count({
                where: { tenantId, isActive: true },
            });

            if (usersCount > newPlan.maxUsers) {
                throw new BadRequestException(
                    `Cannot downgrade: You have ${usersCount} users, but the ${newPlan.name} plan only allows ${newPlan.maxUsers}. Please remove some users first.`
                );
            }
        }
    }
}
