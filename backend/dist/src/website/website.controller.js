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
exports.WebsiteController = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const website_service_1 = require("./website.service");
const website_dto_1 = require("./dto/website.dto");
const section_dto_1 = require("./dto/section.dto");
const tenant_decorator_1 = require("../common/decorators/tenant.decorator");
let WebsiteController = class WebsiteController {
    websiteService;
    constructor(websiteService) {
        this.websiteService = websiteService;
    }
    async getConfig(tenantId) {
        return this.websiteService.getConfig(tenantId);
    }
    async updateConfig(tenantId, dto) {
        return this.websiteService.updateConfig(tenantId, dto);
    }
    async getServices(tenantId) {
        return this.websiteService.getServices(tenantId);
    }
    async createService(tenantId, dto) {
        return this.websiteService.createService(tenantId, dto);
    }
    async updateService(id, tenantId, dto) {
        return this.websiteService.updateService(id, tenantId, dto);
    }
    async deleteService(id, tenantId) {
        return this.websiteService.deleteService(id, tenantId);
    }
    async getSections(tenantId) {
        return this.websiteService.getSections(tenantId);
    }
    async createSection(tenantId, dto) {
        return this.websiteService.createSection(tenantId, dto);
    }
    async updateSection(id, tenantId, dto) {
        return this.websiteService.updateSection(id, tenantId, dto);
    }
    async deleteSection(id, tenantId) {
        return this.websiteService.deleteSection(id, tenantId);
    }
    async reorderSections(tenantId, dto) {
        return this.websiteService.reorderSections(tenantId, dto);
    }
    async getPublicWebsiteData(subdomain) {
        return this.websiteService.getPublicWebsiteData(subdomain);
    }
    async getPublicBrands(subdomain) {
        return this.websiteService.getPublicBrands(subdomain);
    }
    async getPublicCategories(subdomain) {
        return this.websiteService.getPublicCategories(subdomain);
    }
};
exports.WebsiteController = WebsiteController;
__decorate([
    (0, common_1.Get)('config'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    __param(0, (0, tenant_decorator_1.GetTenantId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WebsiteController.prototype, "getConfig", null);
__decorate([
    (0, common_1.Patch)('config'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    __param(0, (0, tenant_decorator_1.GetTenantId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, website_dto_1.UpdateWebsiteConfigDto]),
    __metadata("design:returntype", Promise)
], WebsiteController.prototype, "updateConfig", null);
__decorate([
    (0, common_1.Get)('services'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    __param(0, (0, tenant_decorator_1.GetTenantId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WebsiteController.prototype, "getServices", null);
__decorate([
    (0, common_1.Post)('services'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    __param(0, (0, tenant_decorator_1.GetTenantId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, website_dto_1.CreateWebsiteServiceDto]),
    __metadata("design:returntype", Promise)
], WebsiteController.prototype, "createService", null);
__decorate([
    (0, common_1.Patch)('services/:id'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, tenant_decorator_1.GetTenantId)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, website_dto_1.UpdateWebsiteServiceDto]),
    __metadata("design:returntype", Promise)
], WebsiteController.prototype, "updateService", null);
__decorate([
    (0, common_1.Delete)('services/:id'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, tenant_decorator_1.GetTenantId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], WebsiteController.prototype, "deleteService", null);
__decorate([
    (0, common_1.Get)('sections'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    __param(0, (0, tenant_decorator_1.GetTenantId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WebsiteController.prototype, "getSections", null);
__decorate([
    (0, common_1.Post)('sections'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    __param(0, (0, tenant_decorator_1.GetTenantId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, section_dto_1.CreateWebsiteSectionDto]),
    __metadata("design:returntype", Promise)
], WebsiteController.prototype, "createSection", null);
__decorate([
    (0, common_1.Patch)('sections/:id'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, tenant_decorator_1.GetTenantId)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, section_dto_1.UpdateWebsiteSectionDto]),
    __metadata("design:returntype", Promise)
], WebsiteController.prototype, "updateSection", null);
__decorate([
    (0, common_1.Delete)('sections/:id'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, tenant_decorator_1.GetTenantId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], WebsiteController.prototype, "deleteSection", null);
__decorate([
    (0, common_1.Post)('sections/reorder'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    __param(0, (0, tenant_decorator_1.GetTenantId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, section_dto_1.ReorderSectionsDto]),
    __metadata("design:returntype", Promise)
], WebsiteController.prototype, "reorderSections", null);
__decorate([
    (0, common_1.Get)('public/:subdomain'),
    __param(0, (0, common_1.Param)('subdomain')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WebsiteController.prototype, "getPublicWebsiteData", null);
__decorate([
    (0, common_1.Get)('public/:subdomain/brands'),
    __param(0, (0, common_1.Param)('subdomain')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WebsiteController.prototype, "getPublicBrands", null);
__decorate([
    (0, common_1.Get)('public/:subdomain/categories'),
    __param(0, (0, common_1.Param)('subdomain')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], WebsiteController.prototype, "getPublicCategories", null);
exports.WebsiteController = WebsiteController = __decorate([
    (0, common_1.Controller)('website'),
    __metadata("design:paramtypes", [website_service_1.WebsiteService])
], WebsiteController);
//# sourceMappingURL=website.controller.js.map