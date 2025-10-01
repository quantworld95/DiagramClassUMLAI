import { IsEmail, IsString, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ProcessInvitationDto {
  @ApiProperty({ description: 'Código único de la invitación', example: 'abc123xyz789' })
  @IsString()
  code: string;

  @ApiProperty({ description: 'Email del usuario que acepta la invitación', example: 'usuario@ejemplo.com' })
  @IsEmail()
  userEmail: string;

  @ApiProperty({ 
    description: 'Datos del usuario (requeridos solo para usuarios nuevos)', 
    example: { name: 'Usuario Nuevo', password: 'password123' },
    required: false 
  })
  @IsOptional()
  @IsObject()
  userData?: {
    name?: string;
    password?: string;
  };
}
