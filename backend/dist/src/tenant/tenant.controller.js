"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const passport_1 = require("@nestjs/passport");
const tenant_service_1 = require("./tenant.service");
const tenant_decorator_1 = require("../common/decorators/tenant.decorator");
const cloudinary_service_1 = require("../cloudinary/cloudinary.service");
let TenantController = class TenantController {
    tenantService;
    cloudinaryService;
    constructor(tenantService, cloudinaryService) {
        this.tenantService = tenantService;
        this.cloudinaryService = cloudinaryService;
    }
    async uploadLogo(tenantId, file) {
        const tenant = await this.tenantService.findOne(tenantId);
        const result = await this.cloudinaryService.uploadLogo(file, tenant.subdomain);
        await this.tenantService.updateLogo(tenantId, result.secure_url);
        return { logoUrl: result.secure_url };
    }
    async resolvePublicTenant(tenantIdFromReq, tenantIdQuery, subdomain) {
        const tenantId = tenantIdFromReq || tenantIdQuery;
        return this.tenantService.resolvePublicTenant(tenantId, subdomain);
    }
};
exports.TenantController = TenantController;
__decorate([
    (0, common_1.Post)('logo'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, tenant_decorator_1.GetTenantId)()),
    __param(1, (0, common_1.UploadedFile)(new common_1.ParseFilePipe({
        validators: [
            new common_1.MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 }),
            new common_1.FileTypeValidator({ fileType: 'image/*' }),
        ],
    }))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TenantController.prototype, "uploadLogo", null);
__decorate([
    (0, common_1.Get)('public/resolve'),
    __param(0, (0, tenant_decorator_1.GetTenantId)()),
    __param(1, (0, common_1.Query)('tenantId')),
    __param(2, (0, common_1.Query)('subdomain')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], TenantController.prototype, "resolvePublicTenant", null);
exports.TenantController = TenantController = __decorate([
    (0, common_1.Controller)('tenants'),
    __metadata("design:paramtypes", [tenant_service_1.TenantService,
        cloudinary_service_1.CloudinaryService])
], TenantController);
//# sourceMappingURL=tenant.controller.js.map