import { IsString, IsEnum, IsOptional } from 'class-validator';

export class ChangePlanDto {
    @IsString()
    planId: string;

    @IsEnum(['monthly', 'yearly'])
    @IsOptional()
    billingCycle?: 'monthly' | 'yearly';
}
