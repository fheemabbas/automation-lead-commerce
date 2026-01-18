import {
    Injectable,
    CanActivate,
    ExecutionContext,
    ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SubscriptionGuard implements CanActivate {
    constructor(private readonly prisma: PrismaService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const tenant = request.tenant;

        // Allow requests without tenant (public endpoints)
        if (!tenant) {
            return true;
        }

        // Check if endpoint is public (product views, lead capture, etc.)
        const isPublicEndpoint = this.isPublicPath(request.path);
        if (isPublicEndpoint) {
            return true;
        }

        // Get active subscription
        const subscription = await this.prisma.subscription.findFirst({
            where: {
                tenantId: tenant.id,
                status: { in: ['trial', 'active'] },
            },
            include: { plan: true },
        });

        // If no active subscription, block access to protected routes
        if (!subscription || subscription.status === 'expired') {
            // Get hidden lead count for incentive
            const hiddenLeadCount = await this.prisma.lead.count({
                where: {
                    tenantId: tenant.id,
                    isHiddenDueToExpiry: true,
                },
            });

            throw new ForbiddenException({
                message: 'Subscription expired',
                statusCode: 403,
                error: 'Forbidden',
                hiddenLeadCount,
                renewalUrl: '/billing/renew',
                businessStillActive: true,
            });
        }

        // Check if trial has expired
        if (
            subscription.status === 'trial' &&
            subscription.trialEnds &&
            new Date() > subscription.trialEnds
        ) {
            // Update subscription status to expired
            await this.prisma.subscription.update({
                where: { id: subscription.id },
                data: { status: 'expired' },
            });

            throw new ForbiddenException({
                message: 'Trial period expired',
                statusCode: 403,
                error: 'Forbidden',
                renewalUrl: '/billing/renew',
            });
        }

        return true;
    }

    private isPublicPath(path: string): boolean {
        const publicPaths = [
            '/products', // Public product viewing
            '/leads', // Public lead capture (POST only)
            '/auth',
            '/health',
        ];

        return publicPaths.some((publicPath) => path.startsWith(publicPath));
    }
}
