import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from '../../prisma/prisma.service';

// Extend Express Request to include tenant
declare global {
    namespace Express {
        interface Request {
            tenant?: any;
            tenantId?: string;
        }
    }
}

@Injectable()
export class TenantMiddleware implements NestMiddleware {
    constructor(private readonly prisma: PrismaService) { }

    async use(req: Request, res: Response, next: NextFunction) {
        let tenantId: string | null = null;

        // Strategy 1: Extract from subdomain
        const host = req.get('host') || '';
        const subdomain = this.extractSubdomain(host);

        if (subdomain && subdomain !== 'www' && subdomain !== 'api') {
            const tenant = await this.prisma.tenant.findUnique({
                where: { subdomain },
                include: {
                    subscriptions: {
                        where: { status: { in: ['trial', 'active'] } },
                        take: 1,
                        include: { plan: true },
                    },
                },
            });

            if (tenant) {
                req.tenant = tenant;
                req.tenantId = tenant.id;
                tenantId = tenant.id;
            }
        }

        // Strategy 2: Extract from JWT payload (if present in authorization header)
        const authHeader = req.get('authorization');
        if (!tenantId && authHeader && authHeader.startsWith('Bearer ')) {
            try {
                const token = authHeader.split(' ')[1];
                const jwt = require('jsonwebtoken');
                const decoded = jwt.decode(token);
                if (decoded && decoded.tenantId) {
                    const tenant = await this.prisma.tenant.findUnique({
                        where: { id: decoded.tenantId },
                        include: {
                            subscriptions: {
                                where: { status: { in: ['trial', 'active'] } },
                                take: 1,
                                include: { plan: true },
                            },
                        },
                    });

                    if (tenant) {
                        req.tenant = tenant;
                        req.tenantId = tenant.id;
                        tenantId = tenant.id;
                    }
                }
            } catch (error) {
                // Ignore decoding errors, Strategy 3 will be fallback
            }
        }

        // Strategy 3: Custom header (for API testing)
        const tenantHeader = req.get('x-tenant-id');
        if (!tenantId && tenantHeader) {
            const tenant = await this.prisma.tenant.findUnique({
                where: { id: tenantHeader },
                include: {
                    subscriptions: {
                        where: { status: { in: ['trial', 'active'] } },
                        take: 1,
                        include: { plan: true },
                    },
                },
            });

            if (tenant) {
                req.tenant = tenant;
                req.tenantId = tenant.id;
                tenantId = tenant.id;
            }
        }

        // Strategy 4: Query parameters (for local testing/marketplace)
        const tenantIdQuery = req.query.tenantId as string;
        const subdomainQuery = req.query.subdomain as string;

        if (!tenantId && (tenantIdQuery || subdomainQuery)) {
            const tenant = await this.prisma.tenant.findFirst({
                where: {
                    OR: [
                        ...(tenantIdQuery ? [{ id: tenantIdQuery }] : []),
                        ...(subdomainQuery ? [{ subdomain: subdomainQuery }] : []),
                    ],
                },
                include: {
                    subscriptions: {
                        where: { status: { in: ['trial', 'active'] } },
                        take: 1,
                        include: { plan: true },
                    },
                },
            });

            if (tenant) {
                req.tenant = tenant;
                req.tenantId = tenant.id;
            }
        }

        next();
    }

    private extractSubdomain(host: string): string | null {
        // Remove port if present
        const hostWithoutPort = host.split(':')[0];

        // Split by dots
        const parts = hostWithoutPort.split('.');

        // If localhost or IP, no subdomain
        if (hostWithoutPort === 'localhost' || /^\d+\.\d+\.\d+\.\d+$/.test(hostWithoutPort)) {
            return null;
        }

        // If only one part (domain.com), no subdomain
        if (parts.length <= 2) {
            return null;
        }

        // Return first part as subdomain
        return parts[0];
    }
}
