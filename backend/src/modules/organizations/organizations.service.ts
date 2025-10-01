import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { OrganizationResponseDto } from './dto/organization-response.dto';

@Injectable()
export class OrganizationsService {
  constructor(private prisma: PrismaService) {}

  async create(createOrganizationDto: CreateOrganizationDto, currentUser: any): Promise<OrganizationResponseDto> {
    // Solo OWNER puede crear organizaciones
    if (!currentUser.isSuperAdmin) {
      throw new ForbiddenException('Solo los OWNER pueden crear organizaciones');
    }

    const organization = await this.prisma.organization.create({
      data: {
        name: createOrganizationDto.name,
        description: createOrganizationDto.description,
        createdBy: parseInt(currentUser.id),
      },
      include: {
        _count: {
          select: { projects: true },
        },
      },
    });

    return {
      id: organization.id,
      name: organization.name,
      description: organization.description,
      createdAt: organization.createdAt,
      projectsCount: organization._count.projects,
    };
  }

  async findAll(): Promise<OrganizationResponseDto[]> {
    const organizations = await this.prisma.organization.findMany({
      include: {
        _count: {
          select: { projects: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return organizations.map(org => ({
      id: org.id,
      name: org.name,
      description: org.description,
      createdAt: org.createdAt,
      projectsCount: org._count.projects,
    }));
  }

  async findOne(id: number): Promise<OrganizationResponseDto> {
    const organization = await this.prisma.organization.findUnique({
      where: { id },
      include: {
        _count: {
          select: { projects: true },
        },
      },
    });

    if (!organization) {
      throw new NotFoundException('Organización no encontrada');
    }

    return {
      id: organization.id,
      name: organization.name,
      description: organization.description,
      createdAt: organization.createdAt,
      projectsCount: organization._count.projects,
    };
  }

  async update(id: number, updateOrganizationDto: UpdateOrganizationDto, currentUser: any): Promise<OrganizationResponseDto> {
    // Solo OWNER puede actualizar organizaciones
    if (!currentUser.isSuperAdmin) {
      throw new ForbiddenException('Solo los OWNER pueden actualizar organizaciones');
    }

    const existingOrganization = await this.prisma.organization.findUnique({
      where: { id },
    });

    if (!existingOrganization) {
      throw new NotFoundException('Organización no encontrada');
    }

    const organization = await this.prisma.organization.update({
      where: { id },
      data: updateOrganizationDto,
      include: {
        _count: {
          select: { projects: true },
        },
      },
    });

    return {
      id: organization.id,
      name: organization.name,
      description: organization.description,
      createdAt: organization.createdAt,
      projectsCount: organization._count.projects,
    };
  }

  async remove(id: number, currentUser: any): Promise<void> {
    // Solo OWNER puede eliminar organizaciones
    if (!currentUser.isSuperAdmin) {
      throw new ForbiddenException('Solo los OWNER pueden eliminar organizaciones');
    }

    const existingOrganization = await this.prisma.organization.findUnique({
      where: { id },
      include: {
        _count: {
          select: { projects: true },
        },
      },
    });

    if (!existingOrganization) {
      throw new NotFoundException('Organización no encontrada');
    }

    // Verificar si la organización tiene proyectos
    if (existingOrganization._count.projects > 0) {
      throw new ForbiddenException('No se puede eliminar una organización que tiene proyectos');
    }

    await this.prisma.organization.delete({
      where: { id },
    });
  }

  async getOrganizationProjects(organizationId: number): Promise<any[]> {
    const projects = await this.prisma.project.findMany({
      where: { organizationId },
      include: {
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
      description: 'Sin descripción', // Campo no existe en la BD
      status: 'Activo', // Default status
      createdAt: project.createdAt.toISOString().split('T')[0],
      updatedAt: project.createdAt.toISOString().split('T')[0],
      membersCount: project._count.members,
      diagramsCount: project._count.diagrams,
    }));
  }
}
