import { IsString, IsInt, IsBoolean, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateWebsiteSectionDto {
    @ApiProperty({ example: 'HERO', description: 'Type of the section (HERO, ABOUT, PRODUCTS, BRANDS, etc.)' })
    @IsString()
    type: string;

    @ApiProperty({ example: { title: 'Welcome' }, description: 'JSON content specific to the section type' })
    @IsObject()
    content: any;

    @ApiProperty({ example: 0, description: 'Display order of the section' })
    @IsInt()
    @IsOptional()
    order?: number;

    @ApiProperty({ example: true, description: 'Whether the section is active' })
    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}

export class UpdateWebsiteSectionDto {
    @ApiProperty({ example: { title: 'New title' }, required: false })
    @IsObject()
    @IsOptional()
    content?: any;

    @ApiProperty({ example: 1, required: false })
    @IsInt()
    @IsOptional()
    order?: number;

    @ApiProperty({ example: true, required: false })
    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}

export class ReorderSectionsDto {
    @ApiProperty({ example: [{ id: 'uuid', order: 0 }], description: 'List of section IDs and their new order' })
    @IsObject({ each: true })
    sections: { id: string; order: number }[];
}
