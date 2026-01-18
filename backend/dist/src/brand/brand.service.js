"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrandService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let BrandService = class BrandService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(tenantId, dto) {
        const existing = await this.prisma.brand.findUnique({
            where: {
                tenantId_name: { tenantId, name: dto.name },
            },
        });
        if (existing) {
            throw new common_1.ConflictException('Brand with this name already exists');
        }
        return this.prisma.brand.create({
            data: {
                ...dto,
                tenantId,
            },
        });
    }
    async findAll(tenantId) {
        return this.prisma.brand.findMany({
            where: { tenantId },
            include: {
                _count: { select: { products: true } },
            },
            orderBy: { name: 'asc' },
        });
    }
    async findOne(id, tenantId) {
        const brand = await this.prisma.brand.findFirst({
            where: { id, tenantId },
        });
        if (!brand) {
            throw new common_1.NotFoundException('Brand not found');
        }
        return brand;
    }
    async update(id, tenantId, dto) {
        await this.findOne(id, tenantId);
        if (dto.name) {
            const existing = await this.prisma.brand.findFirst({
                where: {
                    tenantId,
                    name: dto.name,
                    id: { not: id },
                },
            });
            if (existing) {
                throw new common_1.ConflictException('Brand with this name already exists');
            }
        }
        return this.prisma.brand.update({
            where: { id },
            data: dto,
        });
    }
    async remove(id, tenantId) {
        await this.findOne(id, tenantId);
        await this.prisma.brand.delete({
            where: { id },
        });
        return { message: 'Brand deleted successfully' };
    }
};
exports.BrandService = BrandService;
exports.BrandService = BrandService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BrandService);
//# sourceMappingURL=brand.service.js.map