import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterTenantDto, LoginDto, ForgotPasswordDto, ResetPasswordDto } from './dto/auth.dto';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    registerTenant(dto: RegisterTenantDto): Promise<{
        accessToken: string;
        refreshToken: string;
        message: string;
        tenant: {
            id: string;
            name: string;
            subdomain: string;
        };
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
        };
        subscription: {
            planName: string;
            status: string;
            trialEnds: Date | null;
        };
    }>;
    login(dto: LoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
        message: string;
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
            roles: string[];
        };
        tenant: {
            id: string;
            name: string;
            subdomain: string;
            subscription: {
                planName: string;
                status: string;
            } | null;
        } | null;
    }>;
    refreshToken(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    forgotPassword(dto: ForgotPasswordDto): Promise<{
        message: string;
        resetToken?: undefined;
    } | {
        message: string;
        resetToken: string | undefined;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    validateUser(userId: string): Promise<({
        userRoles: ({
            role: {
                id: string;
                name: string;
                description: string | null;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            roleId: string;
        })[];
        tenant: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            email: string;
            subdomain: string;
            themeMode: string;
            primaryColor: string;
            secondaryColor: string;
            logoUrl: string | null;
            status: string;
        } | null;
    } & {
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        password: string;
        firstName: string;
        lastName: string;
        phone: string | null;
        tenantId: string | null;
        resetToken: string | null;
        resetTokenExpiry: Date | null;
    }) | null>;
    private generateTokens;
}
