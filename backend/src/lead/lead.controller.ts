import { Controller, Get, Post, Body, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { LeadService } from './lead.service';
import { CaptureLeadDto, UpdateLeadStatusDto } from './dto/lead.dto';
import { GetTenantId } from '../common/decorators/tenant.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@Controller('leads')
export class LeadController {
    constructor(private readonly leadService: LeadService) { }

    /**
     * Public endpoint - capture lead (works even if subscription expired)
     */
    @Post('capture')
    capturePublicLead(@Query('tenantId') tenantId: string | undefined, @Body() dto: CaptureLeadDto) {
        return this.leadService.capturePublicLead(tenantId, dto);
    }

    /**
     * Get all leads for tenant (protected)
     */
    @Get()
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles('TENANT_ADMIN', 'STAFF')
    findAll(@GetTenantId() tenantId: string) {
        return this.leadService.findAll(tenantId);
    }

    /**
     * Get hidden lead count
     */
    @Get('hidden-count')
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles('TENANT_ADMIN')
    getHiddenCount(@GetTenantId() tenantId: string) {
        return this.leadService.getHiddenLeadCount(tenantId);
    }

    /**
     * Get lead statistics
     */
    @Get('stats')
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles('TENANT_ADMIN')
    getStats(@GetTenantId() tenantId: string) {
        return this.leadService.getStats(tenantId);
    }

    /**
     * Update lead status
     */
    @Patch(':id/status')
    @UseGuards(AuthGuard('jwt'), RolesGuard)
    @Roles('TENANT_ADMIN', 'STAFF')
    updateStatus(
        @Param('id') id: string,
        @GetTenantId() tenantId: string,
        @Body() dto: UpdateLeadStatusDto,
    ) {
        return this.leadService.updateStatus(id, tenantId, dto);
    }
}
