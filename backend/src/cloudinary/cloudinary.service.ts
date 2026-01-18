import { Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { UploadApiResponse, UploadApiErrorResponse } from 'cloudinary';
const streamifier = require('streamifier');

@Injectable()
export class CloudinaryService {
    async uploadFile(
        file: Express.Multer.File,
        subdomain: string,
        folder: string = 'products',
    ): Promise<UploadApiResponse | UploadApiErrorResponse> {
        return new Promise((resolve, reject) => {
            const upload = cloudinary.uploader.upload_stream(
                {
                    folder: `autoXcommerce/${subdomain}/${folder}`,
                    use_filename: true,
                    unique_filename: true,
                },
                (error, result) => {
                    if (error) return reject(error);
                    if (!result) return reject(new Error('Cloudinary upload failed: no result returned'));
                    resolve(result);
                },
            );

            streamifier.createReadStream(file.buffer).pipe(upload);
        });
    }

    async uploadLogo(
        file: Express.Multer.File,
        subdomain: string,
    ): Promise<UploadApiResponse | UploadApiErrorResponse> {
        return this.uploadFile(file, subdomain, 'logo');
    }
}
