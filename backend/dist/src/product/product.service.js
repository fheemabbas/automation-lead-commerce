"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const XLSX = __importStar(require("xlsx"));
let ProductService = class ProductService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(tenantId, dto) {
        await this.checkProductLimit(tenantId);
        let brandId = dto.brandId;
        if (!brandId && dto.newBrandName) {
            const brand = await this.getOrCreateBrand(tenantId, dto.newBrandName, dto.newBrandImageUrl);
            brandId = brand.id;
        }
        let categoryId = dto.categoryId;
        if (!categoryId && dto.categoryName) {
            const category = await this.getOrCreateCategory(tenantId, dto.categoryName);
            categoryId = category.id;
        }
        const isPriceVisible = dto.isPriceVisible ?? true;
        if (isPriceVisible && dto.price === undefined) {
            throw new common_1.BadRequestException('Price is mandatory when it is visible');
        }
        const sku = dto.sku || await this.generateSKU(tenantId);
        const existing = await this.prisma.product.findUnique({
            where: {
                tenantId_sku: { tenantId, sku },
            },
        });
        if (existing) {
            throw new common_1.BadRequestException('SKU already exists');
        }
        const slug = dto.slug || this.generateSlug(dto.name);
        const existingSlug = await this.prisma.product.findUnique({
            where: {
                tenantId_slug: { tenantId, slug },
            },
        });
        if (existingSlug) {
            throw new common_1.BadRequestException('Product with similar name already exists');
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
                isActive: dto.isActive ?? false,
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
    async findAll(tenantId, search, categoryId, isActive) {
        const where = {};
        if (tenantId) {
            where.tenantId = tenantId;
            if (isActive !== undefined) {
                where.isActive = isActive;
            }
        }
        else {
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
    async findBySlug(slug, tenantId) {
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
            throw new common_1.NotFoundException('Product not found');
        }
        await this.prisma.productView.create({
            data: {
                tenantId: product.tenantId,
                productId: product.id,
            },
        });
        return product;
    }
    async findOne(id, tenantId) {
        const product = await this.prisma.product.findFirst({
            where: { id, tenantId },
            include: { category: true, brand: true },
        });
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        return product;
    }
    async update(id, tenantId, dto) {
        const product = await this.findOne(id, tenantId);
        let slug = product.slug;
        if (dto.name && dto.name !== product.name) {
            slug = this.generateSlug(dto.name);
            const existingSlug = await this.prisma.product.findFirst({
                where: {
                    tenantId,
                    slug,
                    id: { not: id },
                },
            });
            if (existingSlug) {
                throw new common_1.BadRequestException('Product with similar name already exists');
            }
        }
        if (dto.sku && dto.sku !== product.sku) {
            const existingSKU = await this.prisma.product.findFirst({
                where: {
                    tenantId,
                    sku: dto.sku,
                    id: { not: id },
                },
            });
            if (existingSKU) {
                throw new common_1.BadRequestException('SKU already exists');
            }
        }
        const isPriceVisible = dto.isPriceVisible !== undefined ? dto.isPriceVisible : product.isPriceVisible;
        const price = dto.price !== undefined ? dto.price : product.price;
        if (isPriceVisible && price === null) {
            throw new common_1.BadRequestException('Price is mandatory when it is visible');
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
    async toggleStatus(id, tenantId, isActive) {
        const product = await this.findOne(id, tenantId);
        if (isActive && !product.isActive) {
            await this.checkProductLimit(tenantId);
        }
        return this.prisma.product.update({
            where: { id },
            data: { isActive },
        });
    }
    async remove(id, tenantId) {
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
    async bulkImport(tenantId, file) {
        const workbook = XLSX.read(file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(worksheet);
        const results = {
            success: 0,
            failed: 0,
            errors: [],
        };
        for (const [index, row] of data.entries()) {
            try {
                const rowData = row;
                if (!rowData['Product Name'] || !rowData['Price']) {
                    throw new Error('Missing required fields: Product Name, Price');
                }
                let categoryId = null;
                if (rowData['Category']) {
                    const category = await this.getOrCreateCategory(tenantId, rowData['Category']);
                    categoryId = category.id;
                }
                const price = Math.round(parseFloat(rowData['Price']) * 100);
                const keywords = rowData['Keywords']
                    ? rowData['Keywords'].split(',').map((k) => k.trim())
                    : [];
                let imageUrls = [];
                if (rowData['Images']) {
                    imageUrls = rowData['Images'].split(',').map((u) => u.trim());
                }
                else if (rowData['Image 1'] || rowData['Image 2'] || rowData['Image 3']) {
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
                    isActive: false,
                });
                results.success++;
            }
            catch (error) {
                results.failed++;
                results.errors.push({
                    row: index + 2,
                    error: error.message,
                    data: row,
                });
            }
        }
        return results;
    }
    async createCategory(tenantId, dto) {
        const slug = this.generateSlug(dto.name);
        const existing = await this.prisma.category.findUnique({
            where: {
                tenantId_slug: { tenantId, slug },
            },
        });
        if (existing) {
            throw new common_1.BadRequestException('Category already exists');
        }
        return this.prisma.category.create({
            data: {
                ...dto,
                tenantId,
                slug,
            },
        });
    }
    async findAllCategories(tenantId) {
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
    async checkProductLimit(tenantId) {
        const subscription = await this.prisma.subscription.findFirst({
            where: {
                tenantId,
                status: { in: ['trial', 'active'] },
            },
            include: { plan: true },
        });
        if (!subscription) {
            throw new common_1.ForbiddenException('No active subscription');
        }
        const { plan } = subscription;
        if (plan.maxProducts === null) {
            return;
        }
        const activeCount = await this.prisma.product.count({
            where: { tenantId, isActive: true },
        });
        if (activeCount >= plan.maxProducts) {
            const plans = await this.prisma.plan.findMany({
                where: { isActive: true },
                orderBy: { monthlyPrice: 'asc' },
            });
            const currentPlanIndex = plans.findIndex((p) => p.id === plan.id);
            const nextPlan = plans[currentPlanIndex + 1];
            throw new common_1.ForbiddenException({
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
    async generateSKU(tenantId) {
        const count = await this.prisma.product.count({ where: { tenantId } });
        return `PRD-${Date.now()}-${count + 1}`;
    }
    generateSlug(name) {
        return name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }
    async getOrCreateCategory(tenantId, categoryName) {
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
    async getOrCreateBrand(tenantId, name, imageUrl) {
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
    async getTenantInfo(tenantId) {
        const tenant = await this.prisma.tenant.findUnique({
            where: { id: tenantId },
            select: { name: true, subdomain: true },
        });
        if (!tenant) {
            throw new common_1.NotFoundException('Tenant not found');
        }
        return tenant;
    }
};
exports.ProductService = ProductService;
exports.ProductService = ProductService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProductService);
//# sourceMappingURL=product.service.js.map