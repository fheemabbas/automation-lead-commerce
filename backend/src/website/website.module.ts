import { Module } from '@nestjs/common';
import { WebsiteService } from './website.service';
import { WebsiteController } from './website.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [WebsiteController],
    providers: [WebsiteService],
    exports: [WebsiteService],
})
export class WebsiteModule { }
