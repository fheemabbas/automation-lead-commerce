import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
            context.getHandler(),
            context.getClass(),
        ]);

        if (!requiredRoles) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user) {
            return false;
        }

        // Handle both Prisma relation 'userRoles' and simplified 'roles' array
        const userRoles = user.roles || user.userRoles;

        if (!userRoles || !Array.isArray(userRoles)) {
            return false;
        }

        // Check if user has any of the required roles
        return requiredRoles.some((role) =>
            userRoles.some((ur: any) => {
                const roleName = typeof ur === 'string' ? ur : ur.role?.name;
                return roleName === role;
            }),
        );
    }
}
