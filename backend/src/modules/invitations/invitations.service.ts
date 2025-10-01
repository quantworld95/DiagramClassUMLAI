import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateInvitationDto, ProcessInvitationDto } from './dto';
import { ProjectRole } from '@prisma/client';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class InvitationsService {
  constructor(private readonly prisma: PrismaService) {}

  async createInvitation(createInvitationDto: CreateInvitationDto, userId: number) {
    // Verificar que el usuario es SUPERUSUARIO O OWNER del proyecto
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { isSuperAdmin: true }
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Si es superusuario, puede crear invitaciones en cualquier proyecto
    if (user.isSuperAdmin) {
      const project = await this.prisma.project.findUnique({
        where: { id: createInvitationDto.projectId }
      });
      
      if (!project) {
        throw new NotFoundException('Proyecto no encontrado');
      }
    } else {
      // Si no es superusuario, debe ser OWNER del proyecto
      const project = await this.prisma.project.findFirst({
        where: {
          id: createInvitationDto.projectId,
          members: {
            some: {
              userId: userId,
              role: 'OWNER'
            }
          }
        }
      });

      if (!project) {
        throw new NotFoundException('Proyecto no encontrado o sin permisos de OWNER');
      }
    }

    // Generar código único
    const code = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 días

    return await this.prisma.invitation.create({
      data: {
        code,
        projectId: createInvitationDto.projectId,
        role: createInvitationDto.role,
        email: createInvitationDto.email,
        expiresAt,
        status: 'PENDING'
      }
    });
  }

  async validateInvitation(code: string) {
    const invitation = await this.prisma.invitation.findUnique({
      where: { code },
      include: {
        project: {
          select: { name: true, organization: { select: { name: true } } }
        }
      }
    });

    if (!invitation || invitation.status !== 'PENDING' || invitation.expiresAt < new Date()) {
      throw new BadRequestException('Invitación inválida o expirada');
    }

    // Verificar si el usuario ya existe
    const existingUser = await this.prisma.user.findUnique({
      where: { email: invitation.email }
    });

    return {
      invitation,
      userExists: !!existingUser,
      userEmail: invitation.email
    };
  }

  async processInvitationWithUser(code: string, userEmail: string, userData?: any) {
    return await this.prisma.$transaction(async (tx) => {
      // 1. Validar invitación
      const invitation = await tx.invitation.findUnique({
        where: { code, status: 'PENDING' }
      });

      if (!invitation || invitation.expiresAt < new Date()) {
        throw new BadRequestException('Invitación inválida o expirada');
      }

      // 2. Buscar o crear usuario
      let user = await tx.user.findUnique({
        where: { email: userEmail }
      });

      const isNewUser = !user;

      if (!user) {
        if (!userData?.name || !userData?.password) {
          throw new BadRequestException('Datos de usuario requeridos para nuevo usuario');
        }

        const passwordHash = await bcrypt.hash(userData.password, 10);
        user = await tx.user.create({
          data: {
            email: userEmail,
            name: userData.name,
            passwordHash
          }
        });
      }

      // 3. Verificar si ya es miembro del proyecto
      const existingMember = await tx.projectMember.findUnique({
        where: {
          projectId_userId: {
            projectId: invitation.projectId,
            userId: user.id
          }
        }
      });

      if (existingMember) {
        throw new BadRequestException('El usuario ya es miembro de este proyecto');
      }

      // 4. Crear ProjectMember
      await tx.projectMember.create({
        data: {
          projectId: invitation.projectId,
          userId: user.id,
          role: invitation.role
        }
      });

      // 5. Actualizar invitación
      await tx.invitation.update({
        where: { id: invitation.id },
        data: {
          status: 'ACCEPTED',
          targetUserId: user.id
        }
      });

      return { user, isNewUser };
    });
  }

  async getProjectInvitations(projectId: number) {
    return await this.prisma.invitation.findMany({
      where: { projectId },
      include: {
        targetUser: {
          select: { id: true, name: true, email: true }
        }
      }
    });
  }

  async cancelInvitation(id: number) {
    return await this.prisma.invitation.update({
      where: { id },
      data: { status: 'CANCELLED' }
    });
  }
}
