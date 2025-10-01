import { IsEmail, IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ProjectRole } from '@prisma/client';

export class CreateInvitationDto {
  @ApiProperty({ description: 'ID del proyecto', example: 1 })
  @IsInt()
  projectId: number;

  @ApiProperty({ description: 'Email del usuario a invitar', example: 'usuario@ejemplo.com' })
  @IsEmail()
  @IsOptional()
  email: string;

  @ApiProperty({ description: 'Rol que tendrá el usuario en el proyecto', enum: ProjectRole, example: 'EDITOR' })
  @IsEnum(ProjectRole)
  role: ProjectRole;

  @ApiProperty({ description: 'Mensaje personalizado para la invitación', example: 'Te invito a colaborar en mi proyecto', required: false })
  @IsOptional()
  @IsString()
  message?: string;
}
