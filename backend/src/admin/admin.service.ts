import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
    constructor(private readonly prisma: PrismaService) { }

    async getStats() {
        const [totalTenants, activeTenants, totalProducts, totalLeads, totalViews] = await Promise.all([
            this.prisma.tenant.count(),
            this.prisma.tenant.count({ where: { status: 'active' } }),
            this.prisma.product.count(),
            this.prisma.lead.count(),
            this.prisma.productView.count(),
        ]);

        return {
            totalTenants,
            activeTenants,
            totalProducts,
            totalLeads,
            totalViews,
        };
    }

    async findAllTenants() {
        return this.prisma.tenant.findMany({
            include: {
                subscriptions: {
                    include: { plan: true },
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                },
                _count: {
                    select: {
                        products: true,
                        leads: true,
                        users: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findAllPlans() {
        return this.prisma.plan.findMany({
            orderBy: { monthlyPrice: 'asc' },
        });
    }

    async updatePlan(id: string, dto: any) {
        const plan = await this.prisma.plan.findUnique({
            where: { id },
        });

        if (!plan) {
            throw new NotFoundException('Plan not found');
        }

        return this.prisma.plan.update({
            where: { id },
            data: dto,
        });
    }

    async updateTenantStatus(id: string, status: string) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { id },
        });

        if (!tenant) {
            throw new NotFoundException('Tenant not found');
        }

        return this.prisma.tenant.update({
            where: { id },
            data: { status },
        });
    }
}
