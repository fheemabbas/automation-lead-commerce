export declare class CreateWebsiteSectionDto {
    type: string;
    content: any;
    order?: number;
    isActive?: boolean;
}
export declare class UpdateWebsiteSectionDto {
    content?: any;
    order?: number;
    isActive?: boolean;
}
export declare class ReorderSectionsDto {
    sections: {
        id: string;
        order: number;
    }[];
}
