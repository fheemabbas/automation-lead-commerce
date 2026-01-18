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
exports.LeadService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let LeadService = class LeadService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async capturePublicLead(tenantId, dto) {
        let resolvedTenantId = tenantId;
        if (dto.productId) {
            const product = await this.prisma.product.findUnique({
                where: { id: dto.productId },
                select: { id: true, tenantId: true },
            });
            if (!product) {
                throw new common_1.NotFoundException('Product not found');
            }
            if (!resolvedTenantId) {
                resolvedTenantId = product.tenantId;
            }
            else if (resolvedTenantId !== product.tenantId) {
                throw new common_1.BadRequestException('Product does not belong to the specified tenant');
            }
        }
        if (!resolvedTenantId) {
            throw new common_1.BadRequestException('Missing tenant context (tenantId query param or productId in body required)');
        }
        const subscription = await this.prisma.subscription.findFirst({
            where: {
                tenantId: resolvedTenantId,
                status: { in: ['trial', 'active', 'expired'] },
            },
            include: { plan: true },
        });
        const isHiddenDueToExpiry = subscription
            ? subscription.status === 'expired'
            : false;
        const lead = await this.prisma.lead.create({
            data: {
                ...dto,
                tenantId: resolvedTenantId,
                isHiddenDueToExpiry,
                status: 'new',
            },
        });
        console.log(`New lead captured for tenant ${tenantId}:`, lead.email);
        await this.prisma.auditLog.create({
            data: {
                tenantId,
                action: 'LEAD_CAPTURED',
                entity: 'Lead',
                entityId: lead.id,
                description: `Lead from ${lead.email} captured${isHiddenDueToExpiry ? ' (subscription expired)' : ''}`,
            },
        });
        return {
            message: 'Thank you for your interest! We will contact you soon.',
            leadId: lead.id,
        };
    }
    async findAll(tenantId, includeHidden = false) {
        const subscription = await this.prisma.subscription.findFirst({
            where: {
                tenantId,
                status: { in: ['trial', 'active'] },
            },
        });
        const isSubscriptionActive = !!subscription;
        return this.prisma.lead.findMany({
            where: {
                tenantId,
                ...(isSubscriptionActive || includeHidden
                    ? {}
                    : { isHiddenDueToExpiry: false }),
            },
            include: {
                product: {
                    select: {
                        name: true,
                        sku: true,
                        _count: {
                            select: { productViews: true }
                        }
                    }
                },
            },
            orderBy: { capturedAt: 'desc' },
        });
    }
    async getHiddenLeadCount(tenantId) {
        return this.prisma.lead.count({
            where: {
                tenantId,
                isHiddenDueToExpiry: true,
            },
        });
    }
    async unhideLeadsOnRenewal(tenantId) {
        const result = await this.prisma.lead.updateMany({
            where: {
                tenantId,
                isHiddenDueToExpiry: true,
            },
            data: {
                isHiddenDueToExpiry: false,
            },
        });
        await this.prisma.auditLog.create({
            data: {
                tenantId,
                action: 'LEADS_UNHIDDEN',
                entity: 'Lead',
                description: `${result.count} leads unhidden after subscription renewal`,
            },
        });
        return {
            message: `${result.count} leads are now visible`,
            count: result.count,
        };
    }
    async updateStatus(id, tenantId, dto) {
        const lead = await this.prisma.lead.findFirst({
            where: { id, tenantId },
        });
        if (!lead) {
            throw new Error('Lead not found');
        }
        return this.prisma.lead.update({
            where: { id },
            data: { status: dto.status },
        });
    }
    async getStats(tenantId) {
        const [total, hidden, byStatus] = await Promise.all([
            this.prisma.lead.count({ where: { tenantId } }),
            this.prisma.lead.count({ where: { tenantId, isHiddenDueToExpiry: true } }),
            this.prisma.lead.groupBy({
                by: ['status'],
                where: {
                    tenantId,
                    isHiddenDueToExpiry: false,
                },
                _count: true,
            }),
        ]);
        return {
            total,
            hidden,
            visible: total - hidden,
            byStatus,
        };
    }
};
exports.LeadService = LeadService;
exports.LeadService = LeadService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LeadService);
//# sourceMappingURL=lead.service.js.map