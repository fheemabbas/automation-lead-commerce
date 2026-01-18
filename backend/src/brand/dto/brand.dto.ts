import { IsString, IsOptional, IsUrl } from 'class-validator';

export class CreateBrandDto {
    @IsString()
    name: string;

    @IsString()
    @IsOptional()
    imageUrl?: string;
}

export class UpdateBrandDto {
    @IsString()
    @IsOptional()
    name?: string;

    @IsString()
    @IsOptional()
    imageUrl?: string;
}
