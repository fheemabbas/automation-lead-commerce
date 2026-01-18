import { Controller, Get, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminService } from './admin.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@Controller('admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('SUPER_ADMIN')
export class AdminController {
    constructor(private readonly adminService: AdminService) { }

    @Get('stats')
    getStats() {
        return this.adminService.getStats();
    }

    @Get('tenants')
    findAllTenants() {
        return this.adminService.findAllTenants();
    }

    @Get('plans')
    findAllPlans() {
        return this.adminService.findAllPlans();
    }

    @Patch('plans/:id')
    updatePlan(@Param('id') id: string, @Body() dto: any) {
        return this.adminService.updatePlan(id, dto);
    }

    @Patch('tenants/:id/status')
    updateTenantStatus(@Param('id') id: string, @Body('status') status: string) {
        return this.adminService.updateTenantStatus(id, status);
    }
}
