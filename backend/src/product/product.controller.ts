import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Query,
    UseGuards,
    UseInterceptors,
    UploadedFile,
    ParseFilePipe,
    MaxFileSizeValidator,
    FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { ProductService } from './product.service';
import { CreateProductDto, UpdateProductDto, ToggleProductStatusDto, CreateCategoryDto } from './dto/product.dto';
import { GetTenantId } from '../common/decorators/tenant.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Controller('products')
export class ProductController {
    constructor(
        private readonly productService: ProductService,
        private readonly cloudinaryService: CloudinaryService
    ) { }

    @Post('upload-image')
    @UseGuards(AuthGuard('jwt'))
    @UseInterceptors(FileInterceptor('file'))
    async uploadImage(
        @GetTenantId() tenantId: string,
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
                    new FileTypeValidator({ fileType: 'image/*' }),
                ],
            }),
        )
        file: Express.Multer.File,
    ) {
        // We need the subdomain for the folder path
        const tenant = await this.productService.getTenantInfo(tenantId);
        return this.cloudinaryService.uploadFile(file, tenant.subdomain);
    }

    @Post()
    @UseGuards(AuthGuard('jwt'))
    create(@GetTenantId() tenantId: string, @Body() dto: CreateProductDto) {
        return this.productService.create(tenantId, dto);
    }

    @Post('bulk-import')
    @UseGuards(AuthGuard('jwt'))
    @UseInterceptors(FileInterceptor('file'))
    bulkImport(
        @GetTenantId() tenantId: string,
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB
                    new FileTypeValidator({
                        fileType: /(application\/vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet|application\/vnd\.ms-excel)/
                    }),
                ],
            }),
        )
        file: Express.Multer.File,
    ) {
        return this.productService.bulkImport(tenantId, file);
    }

    @Get()
    findAll(
        @GetTenantId() tenantId: string,
        @Query('search') search?: string,
        @Query('categoryId') categoryId?: string,
        @Query('isActive') isActive?: string,
        @Query('tenantId') publicTenantId?: string,
    ) {
        const isActiveBool = isActive === 'true' ? true : isActive === 'false' ? false : undefined;
        // Use authenticated tenant ID if available, otherwise use public tenant ID from query
        const effectiveTenantId = tenantId || publicTenantId;
        return this.productService.findAll(effectiveTenantId, search, categoryId, isActiveBool);
    }

    @Get('slug/:slug')
    findBySlug(
        @Param('slug') slug: string,
        @GetTenantId() tenantIdFromReq?: string,
        @Query('tenantId') tenantIdQuery?: string,
    ) {
        const tenantId = tenantIdFromReq || tenantIdQuery;
        return this.productService.findBySlug(slug, tenantId);
    }

    @Get(':id')
    @UseGuards(AuthGuard('jwt'))
    findOne(@Param('id') id: string, @GetTenantId() tenantId: string) {
        return this.productService.findOne(id, tenantId);
    }

    @Patch(':id')
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles('TENANT_ADMIN', 'STAFF')
    update(
        @Param('id') id: string,
        @GetTenantId() tenantId: string,
        @Body() dto: UpdateProductDto,
    ) {
        return this.productService.update(id, tenantId, dto);
    }

    @Patch(':id/toggle-status')
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles('TENANT_ADMIN', 'STAFF')
    toggleStatus(
        @Param('id') id: string,
        @GetTenantId() tenantId: string,
        @Body() dto: ToggleProductStatusDto,
    ) {
        return this.productService.toggleStatus(id, tenantId, dto.isActive);
    }

    @Delete(':id')
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles('TENANT_ADMIN', 'STAFF')
    remove(@Param('id') id: string, @GetTenantId() tenantId: string) {
        return this.productService.remove(id, tenantId);
    }

    // Category endpoints
    @Post('categories')
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles('TENANT_ADMIN', 'STAFF')
    createCategory(@GetTenantId() tenantId: string, @Body() dto: CreateCategoryDto) {
        return this.productService.createCategory(tenantId, dto);
    }

    @Get('categories/list')
    @UseGuards(AuthGuard('jwt'))
    findAllCategories(@GetTenantId() tenantId: string) {
        return this.productService.findAllCategories(tenantId);
    }
}
