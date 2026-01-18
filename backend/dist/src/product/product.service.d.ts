import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto, UpdateProductDto, CreateCategoryDto } from './dto/product.dto';
export declare class ProductService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(tenantId: string, dto: CreateProductDto): Promise<{
        category: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            slug: string;
            parentId: string | null;
        } | null;
        brand: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            imageUrl: string | null;
        } | null;
    } & {
        id: string;
        name: string;
        description: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        slug: string;
        sku: string;
        serialNumber: string | null;
        price: number | null;
        isPriceVisible: boolean;
        metaTitle: string | null;
        metaDescription: string | null;
        keywords: string[];
        isLeadGeneration: boolean;
        shippingDays: number | null;
        hasMoneyBackGuarantee: boolean;
        moneyBackDays: number | null;
        inStock: boolean;
        stockUnits: number | null;
        imageUrls: string[];
        categoryId: string | null;
        brandId: string | null;
    }>;
    findAll(tenantId: string | undefined, search?: string, categoryId?: string, isActive?: boolean): Promise<({
        tenant: {
            name: string;
            subdomain: string;
        };
        category: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            slug: string;
            parentId: string | null;
        } | null;
        brand: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            imageUrl: string | null;
        } | null;
        _count: {
            productViews: number;
        };
    } & {
        id: string;
        name: string;
        description: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        slug: string;
        sku: string;
        serialNumber: string | null;
        price: number | null;
        isPriceVisible: boolean;
        metaTitle: string | null;
        metaDescription: string | null;
        keywords: string[];
        isLeadGeneration: boolean;
        shippingDays: number | null;
        hasMoneyBackGuarantee: boolean;
        moneyBackDays: number | null;
        inStock: boolean;
        stockUnits: number | null;
        imageUrls: string[];
        categoryId: string | null;
        brandId: string | null;
    })[]>;
    findBySlug(slug: string, tenantId?: string): Promise<{
        tenant: {
            name: string;
            subdomain: string;
            logoUrl: string | null;
        };
        category: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            slug: string;
            parentId: string | null;
        } | null;
        brand: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            imageUrl: string | null;
        } | null;
    } & {
        id: string;
        name: string;
        description: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        slug: string;
        sku: string;
        serialNumber: string | null;
        price: number | null;
        isPriceVisible: boolean;
        metaTitle: string | null;
        metaDescription: string | null;
        keywords: string[];
        isLeadGeneration: boolean;
        shippingDays: number | null;
        hasMoneyBackGuarantee: boolean;
        moneyBackDays: number | null;
        inStock: boolean;
        stockUnits: number | null;
        imageUrls: string[];
        categoryId: string | null;
        brandId: string | null;
    }>;
    findOne(id: string, tenantId: string): Promise<{
        category: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            slug: string;
            parentId: string | null;
        } | null;
        brand: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            imageUrl: string | null;
        } | null;
    } & {
        id: string;
        name: string;
        description: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        slug: string;
        sku: string;
        serialNumber: string | null;
        price: number | null;
        isPriceVisible: boolean;
        metaTitle: string | null;
        metaDescription: string | null;
        keywords: string[];
        isLeadGeneration: boolean;
        shippingDays: number | null;
        hasMoneyBackGuarantee: boolean;
        moneyBackDays: number | null;
        inStock: boolean;
        stockUnits: number | null;
        imageUrls: string[];
        categoryId: string | null;
        brandId: string | null;
    }>;
    update(id: string, tenantId: string, dto: UpdateProductDto): Promise<{
        category: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            slug: string;
            parentId: string | null;
        } | null;
        brand: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            imageUrl: string | null;
        } | null;
    } & {
        id: string;
        name: string;
        description: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        slug: string;
        sku: string;
        serialNumber: string | null;
        price: number | null;
        isPriceVisible: boolean;
        metaTitle: string | null;
        metaDescription: string | null;
        keywords: string[];
        isLeadGeneration: boolean;
        shippingDays: number | null;
        hasMoneyBackGuarantee: boolean;
        moneyBackDays: number | null;
        inStock: boolean;
        stockUnits: number | null;
        imageUrls: string[];
        categoryId: string | null;
        brandId: string | null;
    }>;
    toggleStatus(id: string, tenantId: string, isActive: boolean): Promise<{
        id: string;
        name: string;
        description: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        slug: string;
        sku: string;
        serialNumber: string | null;
        price: number | null;
        isPriceVisible: boolean;
        metaTitle: string | null;
        metaDescription: string | null;
        keywords: string[];
        isLeadGeneration: boolean;
        shippingDays: number | null;
        hasMoneyBackGuarantee: boolean;
        moneyBackDays: number | null;
        inStock: boolean;
        stockUnits: number | null;
        imageUrls: string[];
        categoryId: string | null;
        brandId: string | null;
    }>;
    remove(id: string, tenantId: string): Promise<{
        message: string;
    }>;
    bulkImport(tenantId: string, file: Express.Multer.File): Promise<{
        success: number;
        failed: number;
        errors: any[];
    }>;
    createCategory(tenantId: string, dto: CreateCategoryDto): Promise<{
        id: string;
        name: string;
        description: string | null;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        slug: string;
        parentId: string | null;
    }>;
    findAllCategories(tenantId: string): Promise<({
        parent: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            slug: string;
            parentId: string | null;
        } | null;
        children: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            tenantId: string;
            slug: string;
            parentId: string | null;
        }[];
        _count: {
            products: number;
        };
    } & {
        id: string;
        name: string;
        description: string | null;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        slug: string;
        parentId: string | null;
    })[]>;
    private checkProductLimit;
    private generateSKU;
    private generateSlug;
    private getOrCreateCategory;
    private getOrCreateBrand;
    getTenantInfo(tenantId: string): Promise<{
        name: string;
        subdomain: string;
    }>;
}
