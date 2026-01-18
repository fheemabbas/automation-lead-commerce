import { AuthService } from './auth.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { RegisterTenantDto, LoginDto, RefreshTokenDto, ForgotPasswordDto, ResetPasswordDto } from './dto/auth.dto';
export declare class AuthController {
    private readonly authService;
    private readonly cloudinaryService;
    constructor(authService: AuthService, cloudinaryService: CloudinaryService);
    uploadOnboardingLogo(subdomain: string, file: Express.Multer.File): Promise<{
        logoUrl: any;
    }>;
    register(dto: RegisterTenantDto): Promise<{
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
    refresh(dto: RefreshTokenDto): Promise<{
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
}
