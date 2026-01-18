import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { SubscriptionService } from './subscription.service';
import { ChangePlanDto } from './dto/subscription.dto';
import { GetTenantId } from '../common/decorators/tenant.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@Controller('subscription')
export class SubscriptionController {
    constructor(private readonly subscriptionService: SubscriptionService) { }

    @Get('plans')
    getPlans() {
        return this.subscriptionService.getPlans();
    }

    @Get('current')
    @UseGuards(AuthGuard('jwt'))
    getCurrentSubscription(@GetTenantId() tenantId: string) {
        return this.subscriptionService.getCurrentSubscription(tenantId);
    }

    @Post('change-plan')
    @UseGuards(AuthGuard('jwt'))
    changePlan(@GetTenantId() tenantId: string, @Body() dto: ChangePlanDto) {
        return this.subscriptionService.changePlan(tenantId, dto);
    }
}
