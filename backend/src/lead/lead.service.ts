import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CaptureLeadDto, UpdateLeadStatusDto } from './dto/lead.dto';

@Injectable()
export class LeadService {
    constructor(private readonly prisma: PrismaService) { }

    /**
     * Capture lead (public endpoint - works even if subscription expired)
     */
    async capturePublicLead(tenantId: string | undefined, dto: CaptureLeadDto) {
        let resolvedTenantId = tenantId;

        // If product ID is provided, verify it and resolve tenantId if missing
        if (dto.productId) {
            const product = await this.prisma.product.findUnique({
                where: { id: dto.productId },
                select: { id: true, tenantId: true },
            });

            if (!product) {
                throw new NotFoundException('Product not found');
            }

            // If tenantId was missing, use the product's tenantId
            if (!resolvedTenantId) {
                resolvedTenantId = product.tenantId;
            } else if (resolvedTenantId !== product.tenantId) {
                // If both provided but mismatch, it's a suspicious request
                throw new BadRequestException('Product does not belong to the specified tenant');
            }
        }

        // Final check: do we have a tenant context?
        if (!resolvedTenantId) {
            throw new BadRequestException('Missing tenant context (tenantId query param or productId in body required)');
        }

        // Get subscription status
        const subscription = await this.prisma.subscription.findFirst({
            where: {
                tenantId: resolvedTenantId,
                status: { in: ['trial', 'active', 'expired'] },
            },
            include: { plan: true },
        });

        // Determine if lead should be hidden
        const isHiddenDueToExpiry = subscription
            ? subscription.status === 'expired'
            : false;

        // Create lead regardless of subscription status
        const lead = await this.prisma.lead.create({
            data: {
                ...dto,
                tenantId: resolvedTenantId,
                isHiddenDueToExpiry,
                status: 'new',
            },
        });

        // TODO: Send email notification to tenant about new lead
        // Even if subscription is expired, they should know leads are coming in
        console.log(`New lead captured for tenant ${tenantId}:`, lead.email);

        // Create audit log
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

    /**
     * Get leads for tenant (excludes hidden leads if subscription expired)
     */
    async findAll(tenantId: string, includeHidden: boolean = false) {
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
                // If subscription active or includeHidden, show all
                // Otherwise, only show non-hidden leads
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

    /**
     * Get hidden lead count (for renewal incentive)
     */
    async getHiddenLeadCount(tenantId: string): Promise<number> {
        return this.prisma.lead.count({
            where: {
                tenantId,
                isHiddenDueToExpiry: true,
            },
        });
    }

    /**
     * Unhide leads after subscription renewal
     */
    async unhideLeadsOnRenewal(tenantId: string) {
        const result = await this.prisma.lead.updateMany({
            where: {
                tenantId,
                isHiddenDueToExpiry: true,
            },
            data: {
                isHiddenDueToExpiry: false,
            },
        });

        // Create audit log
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

    /**
     * Update lead status
     */
    async updateStatus(id: string, tenantId: string, dto: UpdateLeadStatusDto) {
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

    /**
     * Get lead statistics
     */
    async getStats(tenantId: string) {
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
}
