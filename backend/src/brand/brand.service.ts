import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBrandDto, UpdateBrandDto } from './dto/brand.dto';

@Injectable()
export class BrandService {
    constructor(private readonly prisma: PrismaService) { }

    async create(tenantId: string, dto: CreateBrandDto) {
        const existing = await this.prisma.brand.findUnique({
            where: {
                tenantId_name: { tenantId, name: dto.name },
            },
        });

        if (existing) {
            throw new ConflictException('Brand with this name already exists');
        }

        return this.prisma.brand.create({
            data: {
                ...dto,
                tenantId,
            },
        });
    }

    async findAll(tenantId: string) {
        return this.prisma.brand.findMany({
            where: { tenantId },
            include: {
                _count: { select: { products: true } },
            },
            orderBy: { name: 'asc' },
        });
    }

    async findOne(id: string, tenantId: string) {
        const brand = await this.prisma.brand.findFirst({
            where: { id, tenantId },
        });

        if (!brand) {
            throw new NotFoundException('Brand not found');
        }

        return brand;
    }

    async update(id: string, tenantId: string, dto: UpdateBrandDto) {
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
                throw new ConflictException('Brand with this name already exists');
            }
        }

        return this.prisma.brand.update({
            where: { id },
            data: dto,
        });
    }

    async remove(id: string, tenantId: string) {
        await this.findOne(id, tenantId);

        await this.prisma.brand.delete({
            where: { id },
        });

        return { message: 'Brand deleted successfully' };
    }
}
