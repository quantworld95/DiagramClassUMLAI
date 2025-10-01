import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (!requiredRoles) {
      return true;
    }
    
    const { user } = context.switchToHttp().getRequest();
    
    if (!user) {
      return false;
    }

    // Si es super admin, tiene acceso a todo
    if (user.isSuperAdmin) {
      return true;
    }

    // Obtener el projectId de los parámetros de la request
    const request = context.switchToHttp().getRequest();
    const projectId = request.params?.projectId || request.body?.projectId;
    
    if (!projectId) {
      // Si no hay projectId, verificar si el usuario tiene alguno de los roles requeridos
      // en cualquier proyecto (para endpoints globales)
      const userRoles = user.projectMembers?.map(member => member.role) || [];
      return requiredRoles.some((role) => userRoles.includes(role));
    }

    // Verificar si el usuario tiene el rol requerido en el proyecto específico
    const userRole = user.projectMembers?.find(
      member => member.projectId === parseInt(projectId)
    )?.role;

    if (!userRole) {
      return false;
    }

    return requiredRoles.some((role) => role === userRole);
  }
}
