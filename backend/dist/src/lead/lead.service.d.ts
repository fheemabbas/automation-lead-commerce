import { PrismaService } from '../prisma/prisma.service';
import { CaptureLeadDto, UpdateLeadStatusDto } from './dto/lead.dto';
export declare class LeadService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    capturePublicLead(tenantId: string | undefined, dto: CaptureLeadDto): Promise<{
        message: string;
        leadId: string;
    }>;
    findAll(tenantId: string, includeHidden?: boolean): Promise<({
        product: {
            name: string;
            sku: string;
            _count: {
                productViews: number;
            };
        } | null;
    } & {
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        phone: string | null;
        tenantId: string;
        status: string;
        productId: string | null;
        message: string | null;
        source: string | null;
        isHiddenDueToExpiry: boolean;
        capturedAt: Date;
    })[]>;
    getHiddenLeadCount(tenantId: string): Promise<number>;
    unhideLeadsOnRenewal(tenantId: string): Promise<{
        message: string;
        count: number;
    }>;
    updateStatus(id: string, tenantId: string, dto: UpdateLeadStatusDto): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        phone: string | null;
        tenantId: string;
        status: string;
        productId: string | null;
        message: string | null;
        source: string | null;
        isHiddenDueToExpiry: boolean;
        capturedAt: Date;
    }>;
    getStats(tenantId: string): Promise<{
        total: number;
        hidden: number;
        visible: number;
        byStatus: (import("@prisma/client").Prisma.PickEnumerable<import("@prisma/client").Prisma.LeadGroupByOutputType, "status"[]> & {
            _count: number;
        })[];
    }>;
}
