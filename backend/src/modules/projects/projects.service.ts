import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectResponseDto } from './dto/project-response.dto';
import { AddMemberDto } from './dto/add-member.dto';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async create(createProjectDto: CreateProjectDto, currentUser: any): Promise<ProjectResponseDto> {
    // Solo OWNER puede crear proyectos
    if (!currentUser.isSuperAdmin) {
      throw new ForbiddenException('Solo los OWNER pueden crear proyectos');
    }

    // Verificar que la organización existe
    const organization = await this.prisma.organization.findUnique({
      where: { id: createProjectDto.organizationId },
    });

    if (!organization) {
      throw new NotFoundException('Organización no encontrada');
    }

    // Usar transacción para crear proyecto y diagrama inicial
    const result = await this.prisma.$transaction(async (tx) => {
      // Crear el proyecto
      const project = await tx.project.create({
        data: {
          name: createProjectDto.name,
          organizationId: createProjectDto.organizationId,
        },
      });

      // Crear diagrama inicial vacío
      await tx.diagram.create({
        data: {
          projectId: project.id,
          title: 'Diagrama Inicial',
          type: 'class diagram',
          content: null, // Diagrama vacío para que el usuario lo complete
        },
      });

      // Retornar proyecto con información completa
      return await tx.project.findUnique({
        where: { id: project.id },
        include: {
          organization: {
            select: { name: true },
          },
          _count: {
            select: { 
              members: true,
              diagrams: true,
            },
          },
        },
      });
    });

    return {
      id: result.id,
      name: result.name,
      organizationId: result.organizationId,
      organizationName: result.organization.name,
      createdAt: result.createdAt,
      membersCount: result._count.members,
      diagramsCount: result._count.diagrams,
    };
  }


  async findAll(): Promise<ProjectResponseDto[]> {
    const projects = await this.prisma.project.findMany({
      include: {
        organization: {
          select: { name: true },
        },
        _count: {
          select: { 
            members: true,
            diagrams: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return projects.map(project => ({
      id: project.id,
      name: project.name,
      organizationId: project.organizationId,
      organizationName: project.organization.name,
      createdAt: project.createdAt,
      membersCount: project._count.members,
      diagramsCount: project._count.diagrams,
    }));
  }

  async findOne(id: number): Promise<ProjectResponseDto> {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        organization: {
          select: { name: true },
        },
        _count: {
          select: { 
            members: true,
            diagrams: true,
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundException('Proyecto no encontrado');
    }

    return {
      id: project.id,
      name: project.name,
      organizationId: project.organizationId,
      organizationName: project.organization.name,
      createdAt: project.createdAt,
      membersCount: project._count.members,
      diagramsCount: project._count.diagrams,
    };
  }

  async update(id: number, updateProjectDto: UpdateProjectDto, currentUser: any): Promise<ProjectResponseDto> {
    // Solo OWNER puede actualizar proyectos
    if (!currentUser.isSuperAdmin) {
      throw new ForbiddenException('Solo los OWNER pueden actualizar proyectos');
    }

    const existingProject = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!existingProject) {
      throw new NotFoundException('Proyecto no encontrado');
    }

    const project = await this.prisma.project.update({
      where: { id },
      data: updateProjectDto,
      include: {
        organization: {
          select: { name: true },
        },
        _count: {
          select: { 
            members: true,
            diagrams: true,
          },
        },
      },
    });

    return {
      id: project.id,
      name: project.name,
      organizationId: project.organizationId,
      organizationName: project.organization.name,
      createdAt: project.createdAt,
      membersCount: project._count.members,
      diagramsCount: project._count.diagrams,
    };
  }

  async remove(id: number, currentUser: any): Promise<void> {
    // Solo OWNER puede eliminar proyectos
    if (!currentUser.isSuperAdmin) {
      throw new ForbiddenException('Solo los OWNER pueden eliminar proyectos');
    }

    const existingProject = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!existingProject) {
      throw new NotFoundException('Proyecto no encontrado');
    }

    await this.prisma.project.delete({
      where: { id },
    });
  }

  async addMember(projectId: number, addMemberDto: AddMemberDto, currentUser: any): Promise<void> {
    // Solo OWNER puede agregar miembros
    if (!currentUser.isSuperAdmin) {
      throw new ForbiddenException('Solo los OWNER pueden agregar miembros');
    }

    // Verificar que el proyecto existe
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException('Proyecto no encontrado');
    }

    // Verificar que el usuario existe
    const user = await this.prisma.user.findUnique({
      where: { id: addMemberDto.userId },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Verificar que el usuario no sea ya miembro
    const existingMember = await this.prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId,
          userId: addMemberDto.userId,
        },
      },
    });

    if (existingMember) {
      throw new ConflictException('El usuario ya es miembro del proyecto');
    }

    await this.prisma.projectMember.create({
      data: {
        projectId,
        userId: addMemberDto.userId,
        role: addMemberDto.role as any,
      },
    });
  }

  async removeMember(projectId: number, userId: number, currentUser: any): Promise<void> {
    // Solo OWNER puede remover miembros
    if (!currentUser.isSuperAdmin) {
      throw new ForbiddenException('Solo los OWNER pueden remover miembros');
    }

    await this.prisma.projectMember.delete({
      where: {
        projectId_userId: {
          projectId,
          userId,
        },
      },
    });
  }

  async getProjectMembers(projectId: number): Promise<any[]> {
    const members = await this.prisma.projectMember.findMany({
      where: { projectId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return members.map(member => ({
      userId: member.user.id,
      userName: member.user.name,
      userEmail: member.user.email,
      role: member.role,
    }));
  }
}
