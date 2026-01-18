"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let SubscriptionService = class SubscriptionService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getPlans() {
        return this.prisma.plan.findMany({
            where: { isActive: true },
            orderBy: { monthlyPrice: 'asc' },
        });
    }
    async getCurrentSubscription(tenantId) {
        const subscription = await this.prisma.subscription.findFirst({
            where: {
                tenantId,
                status: { in: ['trial', 'active'] },
            },
            include: { plan: true },
            orderBy: { createdAt: 'desc' },
        });
        if (!subscription) {
            throw new common_1.NotFoundException('No active subscription found');
        }
        return subscription;
    }
    async changePlan(tenantId, dto) {
        const newPlan = await this.prisma.plan.findUnique({
            where: { id: dto.planId },
        });
        if (!newPlan || !newPlan.isActive) {
            throw new common_1.BadRequestException('Invalid plan selected');
        }
        const currentSubscription = await this.prisma.subscription.findFirst({
            where: {
                tenantId,
                status: { in: ['trial', 'active'] },
            },
            include: { plan: true },
            orderBy: { createdAt: 'desc' },
        });
        if (!currentSubscription) {
            throw new common_1.NotFoundException('No active subscription found');
        }
        if (currentSubscription.planId === dto.planId) {
            throw new common_1.BadRequestException('You are already on this plan');
        }
        const isDowngrade = (newPlan.monthlyPrice || 0) < (currentSubscription.plan.monthlyPrice || 0);
        if (isDowngrade) {
            await this.validateDowngrade(tenantId, newPlan);
        }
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
    async validateDowngrade(tenantId, newPlan) {
        if (newPlan.maxProducts !== null) {
            const activeProductsCount = await this.prisma.product.count({
                where: { tenantId, isActive: true },
            });
            if (activeProductsCount > newPlan.maxProducts) {
                throw new common_1.BadRequestException(`Cannot downgrade: You have ${activeProductsCount} active products, but the ${newPlan.name} plan only allows ${newPlan.maxProducts}. Please deactivate some products first.`);
            }
        }
        if (newPlan.maxUsers !== null) {
            const usersCount = await this.prisma.user.count({
                where: { tenantId, isActive: true },
            });
            if (usersCount > newPlan.maxUsers) {
                throw new common_1.BadRequestException(`Cannot downgrade: You have ${usersCount} users, but the ${newPlan.name} plan only allows ${newPlan.maxUsers}. Please remove some users first.`);
            }
        }
    }
};
exports.SubscriptionService = SubscriptionService;
exports.SubscriptionService = SubscriptionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SubscriptionService);
//# sourceMappingURL=subscription.service.js.map