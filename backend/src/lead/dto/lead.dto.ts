import { IsString, IsEmail, IsOptional, IsEnum } from 'class-validator';

export class CaptureLeadDto {
    @IsString()
    name: string;

    @IsEmail()
    email: string;

    @IsString()
    @IsOptional()
    phone?: string;

    @IsString()
    @IsOptional()
    message?: string;

    @IsString()
    @IsOptional()
    productId?: string;

    @IsString()
    @IsOptional()
    source?: string; // e.g., 'website', 'marketplace'
}

export class UpdateLeadStatusDto {
    @IsEnum(['new', 'contacted', 'qualified', 'converted', 'lost'])
    status: string;
}
