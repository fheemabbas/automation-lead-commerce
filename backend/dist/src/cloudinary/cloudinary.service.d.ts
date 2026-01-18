import { UploadApiResponse, UploadApiErrorResponse } from 'cloudinary';
export declare class CloudinaryService {
    uploadFile(file: Express.Multer.File, subdomain: string, folder?: string): Promise<UploadApiResponse | UploadApiErrorResponse>;
    uploadLogo(file: Express.Multer.File, subdomain: string): Promise<UploadApiResponse | UploadApiErrorResponse>;
}
