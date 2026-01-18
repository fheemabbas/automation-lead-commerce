export declare class RegisterTenantDto {
    tenantName: string;
    subdomain: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    logoUrl?: string;
    planId?: string;
}
export declare class LoginDto {
    email: string;
    password: string;
}
export declare class RefreshTokenDto {
    refreshToken: string;
}
export declare class ForgotPasswordDto {
    email: string;
}
export declare class ResetPasswordDto {
    token: string;
    newPassword: string;
}
