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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AdminService = class AdminService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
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
    async updatePlan(id, dto) {
        const plan = await this.prisma.plan.findUnique({
            where: { id },
        });
        if (!plan) {
            throw new common_1.NotFoundException('Plan not found');
        }
        return this.prisma.plan.update({
            where: { id },
            data: dto,
        });
    }
    async updateTenantStatus(id, status) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { id },
        });
        if (!tenant) {
            throw new common_1.NotFoundException('Tenant not found');
        }
        return this.prisma.tenant.update({
            where: { id },
            data: { status },
        });
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminService);
//# sourceMappingURL=admin.service.js.map