export declare class UpdateWebsiteConfigDto {
    heroTitle?: string;
    heroSubtitle?: string;
    heroImageUrl?: string;
    aboutTitle?: string;
    aboutContent?: string;
    aboutImageUrl?: string;
    contactEmail?: string;
    contactPhone?: string;
    contactAddress?: string;
    googleMapsEmbed?: string;
    facebookUrl?: string;
    twitterUrl?: string;
    instagramUrl?: string;
    linkedinUrl?: string;
}
export declare class CreateWebsiteServiceDto {
    title: string;
    description?: string;
    icon?: string;
    imageUrl?: string;
    order?: number;
    isActive?: boolean;
}
export declare class UpdateWebsiteServiceDto {
    title?: string;
    description?: string;
    icon?: string;
    imageUrl?: string;
    order?: number;
    isActive?: boolean;
}
