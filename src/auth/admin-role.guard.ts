import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { EUserRole } from '../entities/user.entity';
import { IRequestWithUser } from 'src/types/interfaces/request-user.interface';

@Injectable()
export class AdminRoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request: IRequestWithUser = context.switchToHttp().getRequest();
    const user = request.user as { role: EUserRole } | undefined;
    return Boolean(user && user.role === EUserRole.ADMIN);
  }
}
