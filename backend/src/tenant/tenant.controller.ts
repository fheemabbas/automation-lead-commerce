import { Controller, Get, Post, Query, UploadedFile, UseGuards, UseInterceptors, ParseFilePipe, MaxFileSizeValidator, FileTypeValidator } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { TenantService } from './tenant.service';
import { GetTenantId } from '../common/decorators/tenant.decorator';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Controller('tenants')
export class TenantController {
    constructor(
        private readonly tenantService: TenantService,
        private readonly cloudinaryService: CloudinaryService
    ) { }

    @Post('logo')
    @UseGuards(AuthGuard('jwt'))
    @UseInterceptors(FileInterceptor('file'))
    async uploadLogo(
        @GetTenantId() tenantId: string,
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 }), // 2MB
                    new FileTypeValidator({ fileType: 'image/*' }),
                ],
            }),
        )
        file: Express.Multer.File,
    ) {
        const tenant = await this.tenantService.findOne(tenantId);
        const result = await this.cloudinaryService.uploadLogo(file, tenant.subdomain);
        await this.tenantService.updateLogo(tenantId, result.secure_url);
        return { logoUrl: result.secure_url };
    }

    @Get('public/resolve')
    async resolvePublicTenant(
        @GetTenantId() tenantIdFromReq?: string,
        @Query('tenantId') tenantIdQuery?: string,
        @Query('subdomain') subdomain?: string,
    ) {
        const tenantId = tenantIdFromReq || tenantIdQuery;
        return this.tenantService.resolvePublicTenant(tenantId, subdomain);
    }
}
