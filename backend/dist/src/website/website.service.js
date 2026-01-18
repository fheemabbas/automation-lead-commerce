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
exports.WebsiteService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let WebsiteService = class WebsiteService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getConfig(tenantId) {
        let config = await this.prisma.websiteConfig.findUnique({
            where: { tenantId },
        });
        if (!config) {
            config = await this.prisma.websiteConfig.create({
                data: { tenantId },
            });
        }
        return config;
    }
    async updateConfig(tenantId, dto) {
        return this.prisma.websiteConfig.upsert({
            where: { tenantId },
            update: dto,
            create: { ...dto, tenantId },
        });
    }
    async getServices(tenantId) {
        return this.prisma.websiteService.findMany({
            where: { tenantId },
            orderBy: { order: 'asc' },
        });
    }
    async createService(tenantId, dto) {
        return this.prisma.websiteService.create({
            data: { ...dto, tenantId },
        });
    }
    async updateService(id, tenantId, dto) {
        const service = await this.prisma.websiteService.findFirst({
            where: { id, tenantId },
        });
        if (!service) {
            throw new common_1.NotFoundException('Service not found');
        }
        return this.prisma.websiteService.update({
            where: { id },
            data: dto,
        });
    }
    async deleteService(id, tenantId) {
        const service = await this.prisma.websiteService.findFirst({
            where: { id, tenantId },
        });
        if (!service) {
            throw new common_1.NotFoundException('Service not found');
        }
        return this.prisma.websiteService.delete({
            where: { id },
        });
    }
    async getSections(tenantId) {
        return this.prisma.websiteSection.findMany({
            where: { tenantId },
            orderBy: { order: 'asc' },
        });
    }
    async createSection(tenantId, dto) {
        const order = dto.order ?? (await this.prisma.websiteSection.count({ where: { tenantId } }));
        return this.prisma.websiteSection.create({
            data: { ...dto, tenantId, order },
        });
    }
    async updateSection(id, tenantId, dto) {
        const section = await this.prisma.websiteSection.findFirst({
            where: { id, tenantId },
        });
        if (!section) {
            throw new common_1.NotFoundException('Section not found');
        }
        return this.prisma.websiteSection.update({
            where: { id },
            data: dto,
        });
    }
    async deleteSection(id, tenantId) {
        const section = await this.prisma.websiteSection.findFirst({
            where: { id, tenantId },
        });
        if (!section) {
            throw new common_1.NotFoundException('Section not found');
        }
        return this.prisma.websiteSection.delete({
            where: { id },
        });
    }
    async reorderSections(tenantId, dto) {
        const updates = dto.sections.map((s) => this.prisma.websiteSection.update({
            where: { id: s.id, tenantId },
            data: { order: s.order },
        }));
        return await Promise.all(updates);
    }
    async getPublicWebsiteData(subdomain) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { subdomain },
            include: {
                websiteConfig: true,
                sections: {
                    where: { isActive: true },
                    orderBy: { order: 'asc' },
                },
                services: {
                    where: { isActive: true },
                    orderBy: { order: 'asc' },
                },
                _count: {
                    select: {
                        products: { where: { isActive: true } },
                        brands: true,
                        categories: true,
                    }
                }
            },
        });
        if (!tenant) {
            throw new common_1.NotFoundException('Tenant not found');
        }
        const featuredProducts = await this.prisma.product.findMany({
            where: { tenantId: tenant.id, isActive: true },
            take: 4,
            orderBy: { createdAt: 'desc' },
            include: { brand: true, category: true },
        });
        return {
            tenant: {
                id: tenant.id,
                name: tenant.name,
                subdomain: tenant.subdomain,
                logoUrl: tenant.logoUrl,
                primaryColor: tenant.primaryColor,
                secondaryColor: tenant.secondaryColor,
            },
            config: tenant.websiteConfig,
            sections: tenant.sections,
            services: tenant.services,
            featuredProducts,
            counts: tenant._count,
        };
    }
    async getPublicBrands(subdomain) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { subdomain },
            select: { id: true }
        });
        if (!tenant)
            throw new common_1.NotFoundException('Tenant not found');
        return this.prisma.brand.findMany({
            where: { tenantId: tenant.id },
            orderBy: { name: 'asc' },
        });
    }
    async getPublicCategories(subdomain) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { subdomain },
            select: { id: true }
        });
        if (!tenant)
            throw new common_1.NotFoundException('Tenant not found');
        return this.prisma.category.findMany({
            where: { tenantId: tenant.id },
            orderBy: { name: 'asc' },
        });
    }
};
exports.WebsiteService = WebsiteService;
exports.WebsiteService = WebsiteService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], WebsiteService);
//# sourceMappingURL=website.service.js.map