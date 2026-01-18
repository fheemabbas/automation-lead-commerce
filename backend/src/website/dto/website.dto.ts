import { IsString, IsOptional, IsUrl, IsEmail, IsNumber, Min, IsBoolean } from 'class-validator';

export class UpdateWebsiteConfigDto {
    @IsString()
    @IsOptional()
    heroTitle?: string;

    @IsString()
    @IsOptional()
    heroSubtitle?: string;

    @IsString()
    @IsOptional()
    heroImageUrl?: string;

    @IsString()
    @IsOptional()
    aboutTitle?: string;

    @IsString()
    @IsOptional()
    aboutContent?: string;

    @IsString()
    @IsOptional()
    aboutImageUrl?: string;

    @IsEmail()
    @IsOptional()
    contactEmail?: string;

    @IsString()
    @IsOptional()
    contactPhone?: string;

    @IsString()
    @IsOptional()
    contactAddress?: string;

    @IsString()
    @IsOptional()
    googleMapsEmbed?: string;

    @IsString()
    @IsOptional()
    facebookUrl?: string;

    @IsString()
    @IsOptional()
    twitterUrl?: string;

    @IsString()
    @IsOptional()
    instagramUrl?: string;

    @IsString()
    @IsOptional()
    linkedinUrl?: string;
}

export class CreateWebsiteServiceDto {
    @IsString()
    title: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsString()
    @IsOptional()
    icon?: string;

    @IsString()
    @IsOptional()
    imageUrl?: string;

    @IsNumber()
    @IsOptional()
    order?: number;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}

export class UpdateWebsiteServiceDto {
    @IsString()
    @IsOptional()
    title?: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsString()
    @IsOptional()
    icon?: string;

    @IsString()
    @IsOptional()
    imageUrl?: string;

    @IsNumber()
    @IsOptional()
    order?: number;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}
