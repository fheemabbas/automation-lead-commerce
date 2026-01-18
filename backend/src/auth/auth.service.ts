import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { RegisterTenantDto, LoginDto, ForgotPasswordDto, ResetPasswordDto } from './dto/auth.dto';
import { randomBytes } from 'crypto';

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
    ) { }

    /**
     * Register new tenant with admin user
     */
    async registerTenant(dto: RegisterTenantDto) {
        // Check if subdomain already exists
        const existingTenant = await this.prisma.tenant.findUnique({
            where: { subdomain: dto.subdomain },
        });

        if (existingTenant) {
            throw new ConflictException('Subdomain already taken');
        }

        // Check if email already exists
        const existingUser = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if (existingUser) {
            throw new ConflictException('Email already registered');
        }

        // Get plan (default to Free plan)
        let planId = dto.planId;
        if (!planId) {
            const freePlan = await this.prisma.plan.findUnique({
                where: { name: 'Free' },
            });
            if (!freePlan) {
                throw new BadRequestException('Free plan not found');
            }
            planId = freePlan.id;
        }

        const plan = await this.prisma.plan.findUnique({
            where: { id: planId },
        });

        if (!plan) {
            throw new BadRequestException('Invalid plan selected');
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(dto.password, 10);

        // Create tenant, admin user, and subscription in transaction
        const result = await this.prisma.$transaction(async (tx) => {
            // Create tenant
            const tenant = await tx.tenant.create({
                data: {
                    name: dto.tenantName,
                    subdomain: dto.subdomain,
                    email: dto.email,
                    logoUrl: dto.logoUrl,
                    status: 'active',
                },
            });

            // Create admin user
            const user = await tx.user.create({
                data: {
                    email: dto.email,
                    password: hashedPassword,
                    firstName: dto.firstName,
                    lastName: dto.lastName,
                    phone: dto.phone,
                    tenantId: tenant.id,
                    isActive: true,
                },
            });

            // Assign TENANT_ADMIN role
            const tenantAdminRole = await tx.role.findUnique({
                where: { name: 'TENANT_ADMIN' },
            });

            if (!tenantAdminRole) {
                throw new BadRequestException('TENANT_ADMIN role not found');
            }

            await tx.userRole.create({
                data: {
                    userId: user.id,
                    roleId: tenantAdminRole.id,
                },
            });

            // Create subscription
            const trialEnds = plan.trialDays > 0
                ? new Date(Date.now() + plan.trialDays * 24 * 60 * 60 * 1000)
                : null;

            const subscription = await tx.subscription.create({
                data: {
                    tenantId: tenant.id,
                    planId: plan.id,
                    status: plan.name === 'Free' ? 'active' : 'trial',
                    trialEnds,
                },
            });

            // Create audit log
            await tx.auditLog.create({
                data: {
                    tenantId: tenant.id,
                    userId: user.id,
                    action: 'TENANT_REGISTERED',
                    entity: 'Tenant',
                    entityId: tenant.id,
                    description: `Tenant ${tenant.name} registered with ${plan.name} plan`,
                },
            });

            return { tenant, user, subscription, plan };
        });

        // Generate tokens
        const tokens = await this.generateTokens(result.user.id, result.tenant.id);

        return {
            message: 'Tenant registered successfully',
            tenant: {
                id: result.tenant.id,
                name: result.tenant.name,
                subdomain: result.tenant.subdomain,
            },
            user: {
                id: result.user.id,
                email: result.user.email,
                firstName: result.user.firstName,
                lastName: result.user.lastName,
            },
            subscription: {
                planName: result.plan.name,
                status: result.subscription.status,
                trialEnds: result.subscription.trialEnds,
            },
            ...tokens,
        };
    }

    /**
     * Login user
     */
    async login(dto: LoginDto) {
        // Find user
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
            include: {
                tenant: {
                    include: {
                        subscriptions: {
                            where: { status: { in: ['trial', 'active', 'expired'] } },
                            take: 1,
                            orderBy: { createdAt: 'desc' },
                            include: { plan: true },
                        },
                    },
                },
                userRoles: {
                    include: { role: true },
                },
            },
        });

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Check if user is active
        if (!user.isActive) {
            throw new UnauthorizedException('Account is deactivated');
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(dto.password, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Generate tokens
        const tokens = await this.generateTokens(user.id, user.tenantId || '');

        return {
            message: 'Login successful',
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                roles: user.userRoles.map((ur) => ur.role.name),
            },
            tenant: user.tenant ? {
                id: user.tenant.id,
                name: user.tenant.name,
                subdomain: user.tenant.subdomain,
                subscription: user.tenant.subscriptions[0] ? {
                    planName: user.tenant.subscriptions[0].plan.name,
                    status: user.tenant.subscriptions[0].status,
                } : null,
            } : null,
            ...tokens,
        };
    }

    /**
     * Refresh access token
     */
    async refreshToken(refreshToken: string) {
        try {
            const payload = this.jwtService.verify(refreshToken, {
                secret: process.env.JWT_REFRESH_SECRET,
            });

            const user = await this.prisma.user.findUnique({
                where: { id: payload.sub },
            });

            if (!user || !user.isActive) {
                throw new UnauthorizedException('Invalid token');
            }

            const tokens = await this.generateTokens(user.id, user.tenantId || '');
            return tokens;
        } catch (error) {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }

    /**
     * Request password reset
     */
    async forgotPassword(dto: ForgotPasswordDto) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });

        if (!user) {
            // Don't reveal if email exists
            return { message: 'If email exists, password reset link has been sent' };
        }

        // Generate reset token
        const resetToken = randomBytes(32).toString('hex');
        const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

        await this.prisma.user.update({
            where: { id: user.id },
            data: {
                resetToken,
                resetTokenExpiry,
            },
        });

        // TODO: Send email with reset link
        // For now, return token (in production, this would be sent via email)
        console.log(`Password reset token for ${user.email}: ${resetToken}`);

        return {
            message: 'If email exists, password reset link has been sent',
            // Remove this in production:
            resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined,
        };
    }

    /**
     * Reset password with token
     */
    async resetPassword(dto: ResetPasswordDto) {
        const user = await this.prisma.user.findFirst({
            where: {
                resetToken: dto.token,
                resetTokenExpiry: { gt: new Date() },
            },
        });

        if (!user) {
            throw new BadRequestException('Invalid or expired reset token');
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

        // Update password and clear reset token
        await this.prisma.user.update({
            where: { id: user.id },
            data: {
                password: hashedPassword,
                resetToken: null,
                resetTokenExpiry: null,
            },
        });

        return { message: 'Password reset successfully' };
    }

    /**
     * Validate user (used by JWT strategy)
     */
    async validateUser(userId: string) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: {
                tenant: true,
                userRoles: {
                    include: { role: true },
                },
            },
        });

        if (!user || !user.isActive) {
            return null;
        }

        return user;
    }

    /**
     * Generate JWT tokens
     */
    private async generateTokens(userId: string, tenantId: string) {
        const payload = { sub: userId, tenantId };

        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                secret: process.env.JWT_SECRET || 'default-secret',
                expiresIn: '15m',
            } as any),
            this.jwtService.signAsync(payload, {
                secret: process.env.JWT_REFRESH_SECRET || 'default-refresh-secret',
                expiresIn: '7d',
            } as any),
        ]);

        return {
            accessToken,
            refreshToken,
        };
    }
}
