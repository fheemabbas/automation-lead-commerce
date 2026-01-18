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
exports.TenantMiddleware = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let TenantMiddleware = class TenantMiddleware {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async use(req, res, next) {
        let tenantId = null;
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
            }
            catch (error) {
            }
        }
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
        const tenantIdQuery = req.query.tenantId;
        const subdomainQuery = req.query.subdomain;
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
    extractSubdomain(host) {
        const hostWithoutPort = host.split(':')[0];
        const parts = hostWithoutPort.split('.');
        if (hostWithoutPort === 'localhost' || /^\d+\.\d+\.\d+\.\d+$/.test(hostWithoutPort)) {
            return null;
        }
        if (parts.length <= 2) {
            return null;
        }
        return parts[0];
    }
};
exports.TenantMiddleware = TenantMiddleware;
exports.TenantMiddleware = TenantMiddleware = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TenantMiddleware);
//# sourceMappingURL=tenant.middleware.js.map