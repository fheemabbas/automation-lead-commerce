import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { WebsiteService } from './website.service';
import { UpdateWebsiteConfigDto, CreateWebsiteServiceDto, UpdateWebsiteServiceDto } from './dto/website.dto';
import { CreateWebsiteSectionDto, UpdateWebsiteSectionDto, ReorderSectionsDto } from './dto/section.dto';
import { GetTenantId } from '../common/decorators/tenant.decorator';

@Controller('website')
export class WebsiteController {
    constructor(private readonly websiteService: WebsiteService) { }

    @Get('config')
    @UseGuards(AuthGuard('jwt'))
    async getConfig(@GetTenantId() tenantId: string) {
        return this.websiteService.getConfig(tenantId);
    }

    @Patch('config')
    @UseGuards(AuthGuard('jwt'))
    async updateConfig(
        @GetTenantId() tenantId: string,
        @Body() dto: UpdateWebsiteConfigDto,
    ) {
        return this.websiteService.updateConfig(tenantId, dto);
    }

    @Get('services')
    @UseGuards(AuthGuard('jwt'))
    async getServices(@GetTenantId() tenantId: string) {
        return this.websiteService.getServices(tenantId);
    }

    @Post('services')
    @UseGuards(AuthGuard('jwt'))
    async createService(
        @GetTenantId() tenantId: string,
        @Body() dto: CreateWebsiteServiceDto,
    ) {
        return this.websiteService.createService(tenantId, dto);
    }

    @Patch('services/:id')
    @UseGuards(AuthGuard('jwt'))
    async updateService(
        @Param('id') id: string,
        @GetTenantId() tenantId: string,
        @Body() dto: UpdateWebsiteServiceDto,
    ) {
        return this.websiteService.updateService(id, tenantId, dto);
    }

    @Delete('services/:id')
    @UseGuards(AuthGuard('jwt'))
    async deleteService(
        @Param('id') id: string,
        @GetTenantId() tenantId: string,
    ) {
        return this.websiteService.deleteService(id, tenantId);
    }

    // --- Website Sections (Block Builder) ---

    @Get('sections')
    @UseGuards(AuthGuard('jwt'))
    async getSections(@GetTenantId() tenantId: string) {
        return this.websiteService.getSections(tenantId);
    }

    @Post('sections')
    @UseGuards(AuthGuard('jwt'))
    async createSection(
        @GetTenantId() tenantId: string,
        @Body() dto: CreateWebsiteSectionDto,
    ) {
        return this.websiteService.createSection(tenantId, dto);
    }

    @Patch('sections/:id')
    @UseGuards(AuthGuard('jwt'))
    async updateSection(
        @Param('id') id: string,
        @GetTenantId() tenantId: string,
        @Body() dto: UpdateWebsiteSectionDto,
    ) {
        return this.websiteService.updateSection(id, tenantId, dto);
    }

    @Delete('sections/:id')
    @UseGuards(AuthGuard('jwt'))
    async deleteSection(
        @Param('id') id: string,
        @GetTenantId() tenantId: string,
    ) {
        return this.websiteService.deleteSection(id, tenantId);
    }

    @Post('sections/reorder')
    @UseGuards(AuthGuard('jwt'))
    async reorderSections(
        @GetTenantId() tenantId: string,
        @Body() dto: ReorderSectionsDto,
    ) {
        return this.websiteService.reorderSections(tenantId, dto);
    }

    @Get('public/:subdomain')
    async getPublicWebsiteData(@Param('subdomain') subdomain: string) {
        return this.websiteService.getPublicWebsiteData(subdomain);
    }

    @Get('public/:subdomain/brands')
    async getPublicBrands(@Param('subdomain') subdomain: string) {
        return this.websiteService.getPublicBrands(subdomain);
    }

    @Get('public/:subdomain/categories')
    async getPublicCategories(@Param('subdomain') subdomain: string) {
        return this.websiteService.getPublicCategories(subdomain);
    }
}
