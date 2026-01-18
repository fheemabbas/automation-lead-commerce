import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    UseInterceptors,
    UploadedFile,
    ParseFilePipe,
    MaxFileSizeValidator,
    FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { BrandService } from './brand.service';
import { CreateBrandDto, UpdateBrandDto } from './dto/brand.dto';
import { GetTenantId } from '../common/decorators/tenant.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Controller('brands')
@UseGuards(AuthGuard('jwt'))
export class BrandController {
    constructor(
        private readonly brandService: BrandService,
        private readonly cloudinaryService: CloudinaryService
    ) { }

    @Post('upload-image')
    @UseInterceptors(FileInterceptor('file'))
    async uploadImage(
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
        // Brands go to a global directory as per user request: autoXcommerce/brand/
        const result = await this.cloudinaryService.uploadFile(file, 'brand', '');
        return { imageUrl: result.secure_url };
    }

    @Post()
    create(@GetTenantId() tenantId: string, @Body() dto: CreateBrandDto) {
        return this.brandService.create(tenantId, dto);
    }

    @Get()
    findAll(@GetTenantId() tenantId: string) {
        return this.brandService.findAll(tenantId);
    }

    @Get(':id')
    findOne(@Param('id') id: string, @GetTenantId() tenantId: string) {
        return this.brandService.findOne(id, tenantId);
    }

    @Patch(':id')
    @UseGuards(RolesGuard)
    @Roles('TENANT_ADMIN', 'STAFF')
    update(
        @Param('id') id: string,
        @GetTenantId() tenantId: string,
        @Body() dto: UpdateBrandDto,
    ) {
        return this.brandService.update(id, tenantId, dto);
    }

    @Delete(':id')
    @UseGuards(RolesGuard)
    @Roles('TENANT_ADMIN', 'STAFF')
    remove(@Param('id') id: string, @GetTenantId() tenantId: string) {
        return this.brandService.remove(id, tenantId);
    }
}
