import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TenantService {
    constructor(private readonly prisma: PrismaService) { }

    async resolvePublicTenant(tenantId?: string, subdomain?: string) {
        if (!tenantId && !subdomain) {
            return null;
        }

        const tenant = await this.prisma.tenant.findFirst({
            where: {
                OR: [
                    ...(tenantId ? [{ id: tenantId }] : []),
                    ...(subdomain ? [{ subdomain }] : []),
                ],
                status: 'active',
            },
            select: {
                id: true,
                name: true,
                subdomain: true,
                themeMode: true,
                primaryColor: true,
                secondaryColor: true,
                logoUrl: true,
            },
        });

        if (tenantId && !tenant) {
            throw new NotFoundException('Tenant not found');
        }

        return tenant;
    }

    async updateLogo(tenantId: string, logoUrl: string) {
        return this.prisma.tenant.update({
            where: { id: tenantId },
            data: { logoUrl },
        });
    }

    async findAll() {
        return this.prisma.tenant.findMany({
            include: {
                subscriptions: {
                    include: { plan: true },
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(id: string) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { id },
            include: {
                subscriptions: {
                    include: { plan: true },
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                },
            },
        });

        if (!tenant) {
            throw new NotFoundException('Tenant not found');
        }

        return tenant;
    }
}
