import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateWebsiteConfigDto, CreateWebsiteServiceDto, UpdateWebsiteServiceDto } from './dto/website.dto';
import { CreateWebsiteSectionDto, UpdateWebsiteSectionDto, ReorderSectionsDto } from './dto/section.dto';

@Injectable()
export class WebsiteService {
    constructor(private prisma: PrismaService) { }

    async getConfig(tenantId: string) {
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

    async updateConfig(tenantId: string, dto: UpdateWebsiteConfigDto) {
        return this.prisma.websiteConfig.upsert({
            where: { tenantId },
            update: dto,
            create: { ...dto, tenantId },
        });
    }

    async getServices(tenantId: string) {
        return this.prisma.websiteService.findMany({
            where: { tenantId },
            orderBy: { order: 'asc' },
        });
    }

    async createService(tenantId: string, dto: CreateWebsiteServiceDto) {
        return this.prisma.websiteService.create({
            data: { ...dto, tenantId },
        });
    }

    async updateService(id: string, tenantId: string, dto: UpdateWebsiteServiceDto) {
        const service = await this.prisma.websiteService.findFirst({
            where: { id, tenantId },
        });

        if (!service) {
            throw new NotFoundException('Service not found');
        }

        return this.prisma.websiteService.update({
            where: { id },
            data: dto,
        });
    }

    async deleteService(id: string, tenantId: string) {
        const service = await this.prisma.websiteService.findFirst({
            where: { id, tenantId },
        });

        if (!service) {
            throw new NotFoundException('Service not found');
        }

        return this.prisma.websiteService.delete({
            where: { id },
        });
    }

    // --- Website Sections (Block Builder) ---

    async getSections(tenantId: string) {
        return this.prisma.websiteSection.findMany({
            where: { tenantId },
            orderBy: { order: 'asc' },
        });
    }

    async createSection(tenantId: string, dto: CreateWebsiteSectionDto) {
        // If order not provided, put at the end
        const order = dto.order ?? (await this.prisma.websiteSection.count({ where: { tenantId } }));

        return this.prisma.websiteSection.create({
            data: { ...dto, tenantId, order },
        });
    }

    async updateSection(id: string, tenantId: string, dto: UpdateWebsiteSectionDto) {
        const section = await this.prisma.websiteSection.findFirst({
            where: { id, tenantId },
        });

        if (!section) {
            throw new NotFoundException('Section not found');
        }

        return this.prisma.websiteSection.update({
            where: { id },
            data: dto,
        });
    }

    async deleteSection(id: string, tenantId: string) {
        const section = await this.prisma.websiteSection.findFirst({
            where: { id, tenantId },
        });

        if (!section) {
            throw new NotFoundException('Section not found');
        }

        return this.prisma.websiteSection.delete({
            where: { id },
        });
    }

    async reorderSections(tenantId: string, dto: ReorderSectionsDto) {
        const updates = dto.sections.map((s) =>
            this.prisma.websiteSection.update({
                where: { id: s.id, tenantId },
                data: { order: s.order },
            }),
        );
        return await Promise.all(updates);
    }

    async getPublicWebsiteData(subdomain: string) {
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
            throw new NotFoundException('Tenant not found');
        }

        // Fetch some featured products for the home page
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

    async getPublicBrands(subdomain: string) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { subdomain },
            select: { id: true }
        });

        if (!tenant) throw new NotFoundException('Tenant not found');

        return this.prisma.brand.findMany({
            where: { tenantId: tenant.id },
            orderBy: { name: 'asc' },
        });
    }

    async getPublicCategories(subdomain: string) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { subdomain },
            select: { id: true }
        });

        if (!tenant) throw new NotFoundException('Tenant not found');

        return this.prisma.category.findMany({
            where: { tenantId: tenant.id },
            orderBy: { name: 'asc' },
        });
    }
}
