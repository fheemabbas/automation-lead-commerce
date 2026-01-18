import { IsEmail, IsString, MinLength, Matches, IsOptional } from 'class-validator';

export class RegisterTenantDto {
    // Tenant Info
    @IsString()
    tenantName: string;

    @IsString()
    @Matches(/^[a-z0-9-]+$/, {
        message: 'Subdomain must contain only lowercase letters, numbers, and hyphens',
    })
    subdomain: string;

    // Admin User Info
    @IsEmail()
    email: string;

    @IsString()
    @MinLength(8)
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        {
            message:
                'Password must contain uppercase, lowercase, number and special character',
        },
    )
    password: string;

    @IsString()
    firstName: string;

    @IsString()
    lastName: string;

    @IsString()
    @IsOptional()
    phone?: string;

    @IsString()
    @IsOptional()
    logoUrl?: string;

    // Plan selection (defaults to Free)
    @IsString()
    @IsOptional()
    planId?: string;
}

export class LoginDto {
    @IsEmail()
    email: string;

    @IsString()
    password: string;
}

export class RefreshTokenDto {
    @IsString()
    refreshToken: string;
}

export class ForgotPasswordDto {
    @IsEmail()
    email: string;
}

export class ResetPasswordDto {
    @IsString()
    token: string;

    @IsString()
    @MinLength(8)
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        {
            message:
                'Password must contain uppercase, lowercase, number and special character',
        },
    )
    newPassword: string;
}
