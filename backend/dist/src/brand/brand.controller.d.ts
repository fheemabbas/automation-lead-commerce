import { BrandService } from './brand.service';
import { CreateBrandDto, UpdateBrandDto } from './dto/brand.dto';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
export declare class BrandController {
    private readonly brandService;
    private readonly cloudinaryService;
    constructor(brandService: BrandService, cloudinaryService: CloudinaryService);
    uploadImage(file: Express.Multer.File): Promise<{
        imageUrl: any;
    }>;
    create(tenantId: string, dto: CreateBrandDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        imageUrl: string | null;
    }>;
    findAll(tenantId: string): Promise<({
        _count: {
            products: number;
        };
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        imageUrl: string | null;
    })[]>;
    findOne(id: string, tenantId: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        imageUrl: string | null;
    }>;
    update(id: string, tenantId: string, dto: UpdateBrandDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        imageUrl: string | null;
    }>;
    remove(id: string, tenantId: string): Promise<{
        message: string;
    }>;
}
