export declare class CreateProductDto {
    name: string;
    sku?: string;
    serialNumber?: string;
    description?: string;
    price?: number;
    isPriceVisible?: boolean;
    categoryId?: string | null;
    brandId?: string | null;
    newBrandName?: string;
    newBrandImageUrl?: string;
    categoryName?: string;
    slug?: string;
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
    isLeadGeneration?: boolean;
    isActive?: boolean;
    imageUrls?: string[];
    shippingDays?: number;
    hasMoneyBackGuarantee?: boolean;
    moneyBackDays?: number;
    inStock?: boolean;
    stockUnits?: number;
}
export declare class UpdateProductDto {
    name?: string;
    sku?: string;
    serialNumber?: string;
    description?: string;
    price?: number;
    isPriceVisible?: boolean;
    categoryId?: string;
    brandId?: string;
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
    isLeadGeneration?: boolean;
    imageUrls?: string[];
    shippingDays?: number;
    hasMoneyBackGuarantee?: boolean;
    moneyBackDays?: number;
    inStock?: boolean;
    stockUnits?: number;
}
export declare class ToggleProductStatusDto {
    isActive: boolean;
}
export declare class CreateCategoryDto {
    name: string;
    description?: string;
    parentId?: string;
}
