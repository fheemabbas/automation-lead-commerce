import { IsString, IsNumber, IsBoolean, IsOptional, IsArray, Min } from 'class-validator';

export class CreateProductDto {
    @IsString()
    name: string;

    @IsString()
    @IsOptional()
    sku?: string; // Will be auto-generated if not provided

    @IsString()
    @IsOptional()
    serialNumber?: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsNumber()
    @Min(0)
    @IsOptional()
    price?: number; // In paise

    @IsBoolean()
    @IsOptional()
    isPriceVisible?: boolean;

    @IsString()
    @IsOptional()
    categoryId?: string | null;

    @IsString()
    @IsOptional()
    brandId?: string | null;

    @IsString()
    @IsOptional()
    newBrandName?: string; // For creating new brand by name

    @IsString()
    @IsOptional()
    newBrandImageUrl?: string; // For creating new brand image

    @IsString()
    @IsOptional()
    categoryName?: string; // For creating new category by name

    @IsString()
    @IsOptional()
    slug?: string; // Will be auto-generated from name if not provided

    @IsString()
    @IsOptional()
    metaTitle?: string;

    @IsString()
    @IsOptional()
    metaDescription?: string;

    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    keywords?: string[];

    @IsBoolean()
    @IsOptional()
    isLeadGeneration?: boolean;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;

    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    imageUrls?: string[];

    @IsNumber()
    @IsOptional()
    shippingDays?: number;

    @IsBoolean()
    @IsOptional()
    hasMoneyBackGuarantee?: boolean;

    @IsNumber()
    @IsOptional()
    moneyBackDays?: number;

    @IsBoolean()
    @IsOptional()
    inStock?: boolean;

    @IsNumber()
    @IsOptional()
    stockUnits?: number;
}

export class UpdateProductDto {
    @IsString()
    @IsOptional()
    name?: string;

    @IsString()
    @IsOptional()
    sku?: string;

    @IsString()
    @IsOptional()
    serialNumber?: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsNumber()
    @Min(0)
    @IsOptional()
    price?: number;

    @IsBoolean()
    @IsOptional()
    isPriceVisible?: boolean;

    @IsString()
    @IsOptional()
    categoryId?: string;

    @IsString()
    @IsOptional()
    brandId?: string;

    @IsString()
    @IsOptional()
    metaTitle?: string;

    @IsString()
    @IsOptional()
    metaDescription?: string;

    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    keywords?: string[];

    @IsBoolean()
    @IsOptional()
    isLeadGeneration?: boolean;

    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    imageUrls?: string[];

    @IsNumber()
    @IsOptional()
    shippingDays?: number;

    @IsBoolean()
    @IsOptional()
    hasMoneyBackGuarantee?: boolean;

    @IsNumber()
    @IsOptional()
    moneyBackDays?: number;

    @IsBoolean()
    @IsOptional()
    inStock?: boolean;

    @IsNumber()
    @IsOptional()
    stockUnits?: number;
}

export class ToggleProductStatusDto {
    @IsBoolean()
    isActive: boolean;
}

export class CreateCategoryDto {
    @IsString()
    name: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsString()
    @IsOptional()
    parentId?: string;
}
