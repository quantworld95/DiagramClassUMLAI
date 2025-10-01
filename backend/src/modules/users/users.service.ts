import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto, currentUser: any): Promise<UserResponseDto> {
    // Solo OWNER puede crear usuarios
    if (!currentUser.isSuperAdmin) {
      throw new ForbiddenException('Solo los OWNER pueden crear usuarios');
    }

    // Verificar si el email ya existe
    const existingUser = await this.prisma.user.findUnique({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('El email ya está registrado');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: createUserDto.email,
        passwordHash: hashedPassword,
        name: createUserDto.name,
        isSuperAdmin: createUserDto.isSuperAdmin || false,
      },
      select: {
        id: true,
        email: true,
        name: true,
        isSuperAdmin: true,
        createdAt: true,
      },
    });

    return user;
  }

  async findAll(): Promise<UserResponseDto[]> {
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        isSuperAdmin: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return users;
  }

  async findOne(id: number): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        isSuperAdmin: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return user;
  }

  async update(id: number, updateUserDto: UpdateUserDto, currentUser: any): Promise<UserResponseDto> {
    // Solo OWNER puede actualizar usuarios
    if (!currentUser.isSuperAdmin) {
      throw new ForbiddenException('Solo los OWNER pueden actualizar usuarios');
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Verificar si el email ya existe en otro usuario
    if (updateUserDto.email && updateUserDto.email !== existingUser.email) {
      const emailExists = await this.prisma.user.findUnique({
        where: { email: updateUserDto.email },
      });

      if (emailExists) {
        throw new ConflictException('El email ya está registrado');
      }
    }

    const updateData: any = {
      ...updateUserDto,
    };

    // Si se actualiza la contraseña, hashearla
    if (updateUserDto.password) {
      updateData.passwordHash = await bcrypt.hash(updateUserDto.password, 10);
      delete updateData.password;
    }

    const user = await this.prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        isSuperAdmin: true,
        createdAt: true,
      },
    });

    return user;
  }

  async remove(id: number, currentUser: any): Promise<void> {
    // Solo OWNER puede eliminar usuarios
    if (!currentUser.isSuperAdmin) {
      throw new ForbiddenException('Solo los OWNER pueden eliminar usuarios');
    }

    // No permitir que un OWNER se elimine a sí mismo
    if (id === parseInt(currentUser.id)) {
      throw new ForbiddenException('No puedes eliminar tu propia cuenta');
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new NotFoundException('Usuario no encontrado');
    }

    await this.prisma.user.delete({
      where: { id },
    });
  }

  async getUserProjects(userId: number): Promise<any[]> {
    const userProjects = await this.prisma.projectMember.findMany({
      where: { userId },
      include: {
        project: {
          include: {
            organization: true,
          },
        },
      },
    });

    return userProjects.map(member => ({
      projectId: member.project.id,
      projectName: member.project.name,
      organizationName: member.project.organization.name,
      role: member.role,
      joinedAt: member.project.createdAt,
    }));
  }
}
