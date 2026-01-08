import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Get the roles required by the @SetMetadata decorator
    const requiredRoles = this.reflector.get<string[]>('roles', context.getHandler());
    if (!requiredRoles) {
      return true;
    }

    // 2. Get the request and the user attached by AuthGuard('jwt')
    const request = context.switchToHttp().getRequest();
    const user = request.user; // PASSPORT ATTACHES USER HERE

    // 3. Check if user exists and has a matching role
    return user && requiredRoles.includes(user.role);
  }
}
