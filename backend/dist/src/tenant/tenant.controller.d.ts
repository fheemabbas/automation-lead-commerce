import { TenantService } from './tenant.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
export declare class TenantController {
    private readonly tenantService;
    private readonly cloudinaryService;
    constructor(tenantService: TenantService, cloudinaryService: CloudinaryService);
    uploadLogo(tenantId: string, file: Express.Multer.File): Promise<{
        logoUrl: any;
    }>;
    resolvePublicTenant(tenantIdFromReq?: string, tenantIdQuery?: string, subdomain?: string): Promise<{
        id: string;
        name: string;
        subdomain: string;
        themeMode: string;
        primaryColor: string;
        secondaryColor: string;
        logoUrl: string | null;
    } | null>;
}
