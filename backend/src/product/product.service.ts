import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto, UpdateProductDto, CreateCategoryDto } from './dto/product.dto';
import * as XLSX from 'xlsx';

@Injectable()
export class ProductService {
    constructor(private readonly prisma: PrismaService) { }

    /**
     * Create single product
     */
    async create(tenantId: string, dto: CreateProductDto) {
        // Check subscription limits
        await this.checkProductLimit(tenantId);

        // Handle brand
        let brandId = dto.brandId;
        if (!brandId && dto.newBrandName) {
            const brand = await this.getOrCreateBrand(tenantId, dto.newBrandName, dto.newBrandImageUrl);
            brandId = brand.id;
        }

        // Handle category
        let categoryId = dto.categoryId;
        if (!categoryId && dto.categoryName) {
            const category = await this.getOrCreateCategory(tenantId, dto.categoryName);
            categoryId = category.id;
        }

        // Handle price visibility
        const isPriceVisible = dto.isPriceVisible ?? true;
        if (isPriceVisible && dto.price === undefined) {
            throw new BadRequestException('Price is mandatory when it is visible');
        }

        // Generate SKU if not provided
        const sku = dto.sku || await this.generateSKU(tenantId);

        // Check SKU uniqueness per tenant
        const existing = await this.prisma.product.findUnique({
            where: {
                tenantId_sku: { tenantId, sku },
            },
        });

        if (existing) {
            throw new BadRequestException('SKU already exists');
        }

        // Generate slug from name
        const slug = dto.slug || this.generateSlug(dto.name);

        // Check slug uniqueness per tenant
        const existingSlug = await this.prisma.product.findUnique({
            where: {
                tenantId_slug: { tenantId, slug },
            },
        });

        if (existingSlug) {
            throw new BadRequestException('Product with similar name already exists');
        }

        const product = await this.prisma.product.create({
            data: {
                name: dto.name,
                sku,
                serialNumber: dto.serialNumber,
                description: dto.description,
                price: dto.price,
                isPriceVisible,
                categoryId,
                brandId,
                slug,
                metaTitle: dto.metaTitle || dto.name,
                metaDescription: dto.metaDescription || dto.description,
                keywords: dto.keywords,
                isLeadGeneration: dto.isLeadGeneration,
                isActive: dto.isActive ?? false, // Default to inactive
                imageUrls: dto.imageUrls || [],
                tenantId,
                shippingDays: dto.shippingDays,
                hasMoneyBackGuarantee: dto.hasMoneyBackGuarantee,
                moneyBackDays: dto.hasMoneyBackGuarantee ? dto.moneyBackDays : null,
                inStock: dto.inStock,
                stockUnits: dto.inStock ? (dto.stockUnits ?? 1) : 0,
            },
            include: { category: true, brand: true },
        });

        // Create audit log
        await this.prisma.auditLog.create({
            data: {
                tenantId,
                action: 'CREATE_PRODUCT',
                entity: 'Product',
                entityId: product.id,
                description: `Product ${product.name} created`,
            },
        });

        return product;
    }

    /**
     * Find all products (tenant-scoped or all for marketplace)
     */
    async findAll(
        tenantId: string | undefined,
        search?: string,
        categoryId?: string,
        isActive?: boolean,
    ) {
        const where: any = {};

        if (tenantId) {
            where.tenantId = tenantId;
            if (isActive !== undefined) {
                where.isActive = isActive;
            }
        } else {
            // Marketplace mode: Only show active products from all tenants
            where.isActive = true;
        }

        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { sku: { contains: search, mode: 'insensitive' } },
                { serialNumber: { contains: search, mode: 'insensitive' } },
                { keywords: { has: search.toLowerCase() } },
            ];
        }

        if (categoryId) {
            where.categoryId = categoryId;
        }

        return this.prisma.product.findMany({
            where,
            include: {
                category: true,
                brand: true,
                tenant: { select: { name: true, subdomain: true } },
                _count: {
                    select: { productViews: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    /**
     * Find product by slug (SEO-friendly)
     */
    async findBySlug(slug: string, tenantId?: string) {
        const product = await this.prisma.product.findFirst({
            where: {
                slug,
                ...(tenantId && { tenantId }),
            },
            include: {
                category: true,
                brand: true,
                tenant: { select: { name: true, subdomain: true, logoUrl: true } },
            },
        });

        if (!product) {
            throw new NotFoundException('Product not found');
        }

        // Track product view (analytics)
        await this.prisma.productView.create({
            data: {
                tenantId: product.tenantId,
                productId: product.id,
            },
        });

        return product;
    }

    /**
     * Find product by ID
     */
    async findOne(id: string, tenantId: string) {
        const product = await this.prisma.product.findFirst({
            where: { id, tenantId },
            include: { category: true, brand: true },
        });

        if (!product) {
            throw new NotFoundException('Product not found');
        }

        return product;
    }

    /**
     * Update product
     */
    async update(id: string, tenantId: string, dto: UpdateProductDto) {
        const product = await this.findOne(id, tenantId);

        // If name changed, regenerate slug
        let slug = product.slug;
        if (dto.name && dto.name !== product.name) {
            slug = this.generateSlug(dto.name);

            // Check slug uniqueness
            const existingSlug = await this.prisma.product.findFirst({
                where: {
                    tenantId,
                    slug,
                    id: { not: id },
                },
            });

            if (existingSlug) {
                throw new BadRequestException('Product with similar name already exists');
            }
        }

        // If SKU changed, check uniqueness
        if (dto.sku && dto.sku !== product.sku) {
            const existingSKU = await this.prisma.product.findFirst({
                where: {
                    tenantId,
                    sku: dto.sku,
                    id: { not: id },
                },
            });

            if (existingSKU) {
                throw new BadRequestException('SKU already exists');
            }
        }

        // Check price visibility logic on update
        const isPriceVisible = dto.isPriceVisible !== undefined ? dto.isPriceVisible : product.isPriceVisible;
        const price = dto.price !== undefined ? dto.price : product.price;

        if (isPriceVisible && price === null) {
            throw new BadRequestException('Price is mandatory when it is visible');
        }

        const updated = await this.prisma.product.update({
            where: { id },
            data: {
                ...dto,
                slug,
            },
            include: { category: true, brand: true },
        });

        await this.prisma.auditLog.create({
            data: {
                tenantId,
                action: 'UPDATE_PRODUCT',
                entity: 'Product',
                entityId: id,
                description: `Product ${updated.name} updated`,
            },
        });

        return updated;
    }

    /**
     * Toggle product active status
     */
    async toggleStatus(id: string, tenantId: string, isActive: boolean) {
        const product = await this.findOne(id, tenantId);

        // If trying to activate, check limit
        if (isActive && !product.isActive) {
            await this.checkProductLimit(tenantId);
        }

        return this.prisma.product.update({
            where: { id },
            data: { isActive },
        });
    }

    /**
     * Delete product
     */
    async remove(id: string, tenantId: string) {
        await this.findOne(id, tenantId);

        await this.prisma.product.delete({
            where: { id },
        });

        await this.prisma.auditLog.create({
            data: {
                tenantId,
                action: 'DELETE_PRODUCT',
                entity: 'Product',
                entityId: id,
                description: `Product deleted`,
            },
        });

        return { message: 'Product deleted successfully' };
    }

    /**
     * Bulk import from Excel
     */
    async bulkImport(tenantId: string, file: Express.Multer.File) {
        const workbook = XLSX.read(file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(worksheet);

        const results = {
            success: 0,
            failed: 0,
            errors: [] as any[],
        };

        for (const [index, row] of data.entries()) {
            try {
                const rowData = row as any;

                // Validate required fields
                if (!rowData['Product Name'] || !rowData['Price']) {
                    throw new Error('Missing required fields: Product Name, Price');
                }

                // Get or create category
                let categoryId: string | null = null;
                if (rowData['Category']) {
                    const category = await this.getOrCreateCategory(
                        tenantId,
                        rowData['Category'],
                    );
                    categoryId = category.id;
                }

                // Parse price (assume it's in rupees, convert to paise)
                const price = Math.round(parseFloat(rowData['Price']) * 100);

                // Parse keywords
                const keywords = rowData['Keywords']
                    ? rowData['Keywords'].split(',').map((k: string) => k.trim())
                    : [];

                // Parse multiple images (comma separated URLs OR separate columns)
                let imageUrls: string[] = [];
                if (rowData['Images']) {
                    imageUrls = rowData['Images'].split(',').map((u: string) => u.trim());
                } else if (rowData['Image 1'] || rowData['Image 2'] || rowData['Image 3']) {
                    imageUrls = [
                        rowData['Image 1'],
                        rowData['Image 2'],
                        rowData['Image 3'],
                    ].filter(Boolean).map(u => String(u).trim());
                }
                imageUrls = imageUrls.slice(0, 3);

                await this.create(tenantId, {
                    name: rowData['Product Name'],
                    sku: rowData['SKU'],
                    serialNumber: rowData['Serial Number'],
                    description: rowData['Description'],
                    price,
                    categoryId,
                    keywords,
                    imageUrls,
                    isLeadGeneration: rowData['Lead Generation'] === 'Yes',
                    isActive: false, // Imported products are inactive by default
                });

                results.success++;
            } catch (error) {
                results.failed++;
                results.errors.push({
                    row: index + 2, // +2 because Excel is 1-indexed and we have header
                    error: error.message,
                    data: row,
                });
            }
        }

        return results;
    }

    /**
     * Category Management
     */
    async createCategory(tenantId: string, dto: CreateCategoryDto) {
        const slug = this.generateSlug(dto.name);

        const existing = await this.prisma.category.findUnique({
            where: {
                tenantId_slug: { tenantId, slug },
            },
        });

        if (existing) {
            throw new BadRequestException('Category already exists');
        }

        return this.prisma.category.create({
            data: {
                ...dto,
                tenantId,
                slug,
            },
        });
    }

    async findAllCategories(tenantId: string) {
        return this.prisma.category.findMany({
            where: { tenantId },
            include: {
                _count: { select: { products: true } },
                children: true,
                parent: true,
            },
            orderBy: { name: 'asc' },
        });
    }

    /**
     * Helpers
     */
    private async checkProductLimit(tenantId: string) {
        const subscription = await this.prisma.subscription.findFirst({
            where: {
                tenantId,
                status: { in: ['trial', 'active'] },
            },
            include: { plan: true },
        });

        if (!subscription) {
            throw new ForbiddenException('No active subscription');
        }

        const { plan } = subscription;

        // Check if unlimited
        if (plan.maxProducts === null) {
            return;
        }

        // Count active products
        const activeCount = await this.prisma.product.count({
            where: { tenantId, isActive: true },
        });

        if (activeCount >= plan.maxProducts) {
            // Get next plan for upgrade suggestion
            const plans = await this.prisma.plan.findMany({
                where: { isActive: true },
                orderBy: { monthlyPrice: 'asc' },
            });

            const currentPlanIndex = plans.findIndex((p) => p.id === plan.id);
            const nextPlan = plans[currentPlanIndex + 1];

            throw new ForbiddenException({
                message: 'Product limit reached for your plan',
                currentLimit: plan.maxProducts,
                activeProducts: activeCount,
                upgradeRequired: true,
                suggestedPlan: nextPlan ? {
                    name: nextPlan.name,
                    maxProducts: nextPlan.maxProducts,
                    price: nextPlan.monthlyPrice,
                } : null,
            });
        }
    }

    private async generateSKU(tenantId: string): Promise<string> {
        const count = await this.prisma.product.count({ where: { tenantId } });
        return `PRD-${Date.now()}-${count + 1}`;
    }

    private generateSlug(name: string): string {
        return name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    private async getOrCreateCategory(tenantId: string, categoryName: string) {
        const slug = this.generateSlug(categoryName);

        let category = await this.prisma.category.findUnique({
            where: {
                tenantId_slug: {
                    tenantId: tenantId,
                    slug: slug,
                },
            },
        });

        if (!category) {
            category = await this.prisma.category.create({
                data: {
                    tenantId,
                    name: categoryName,
                    slug,
                },
            });
        }

        return category;
    }

    private async getOrCreateBrand(tenantId: string, name: string, imageUrl?: string) {
        let brand = await this.prisma.brand.findUnique({
            where: {
                tenantId_name: {
                    tenantId,
                    name,
                },
            },
        });

        if (!brand) {
            brand = await this.prisma.brand.create({
                data: {
                    tenantId,
                    name,
                    imageUrl,
                },
            });
        }

        return brand;
    }

    async getTenantInfo(tenantId: string) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { id: tenantId },
            select: { name: true, subdomain: true },
        });

        if (!tenant) {
            throw new NotFoundException('Tenant not found');
        }

        return tenant;
    }
}
