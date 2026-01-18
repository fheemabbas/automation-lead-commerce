"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetTenantId = exports.GetTenant = void 0;
const common_1 = require("@nestjs/common");
exports.GetTenant = (0, common_1.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    return request.tenant || request.user?.tenant;
});
exports.GetTenantId = (0, common_1.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    return request.tenantId || request.user?.tenantId;
});
//# sourceMappingURL=tenant.decorator.js.map