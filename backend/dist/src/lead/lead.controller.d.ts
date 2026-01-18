import { LeadService } from './lead.service';
import { CaptureLeadDto, UpdateLeadStatusDto } from './dto/lead.dto';
export declare class LeadController {
    private readonly leadService;
    constructor(leadService: LeadService);
    capturePublicLead(tenantId: string | undefined, dto: CaptureLeadDto): Promise<{
        message: string;
        leadId: string;
    }>;
    findAll(tenantId: string): Promise<({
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
    getHiddenCount(tenantId: string): Promise<number>;
    getStats(tenantId: string): Promise<{
        total: number;
        hidden: number;
        visible: number;
        byStatus: (import("@prisma/client").Prisma.PickEnumerable<import("@prisma/client").Prisma.LeadGroupByOutputType, "status"[]> & {
            _count: number;
        })[];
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
}
