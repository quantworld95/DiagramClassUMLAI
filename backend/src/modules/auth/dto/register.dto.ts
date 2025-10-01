import { IsEmail, IsString, MinLength, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({
    example: 'admin@test.com',
    description: 'Email del usuario'
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: '123456',
    description: 'Contraseña del usuario (mínimo 6 caracteres)',
    minLength: 6
  })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({
    example: 'Juan Pérez',
    description: 'Nombre completo del usuario'
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: 'Mi Empresa S.A.',
    description: 'Nombre de la organización (opcional)',
    required: false
  })
  @IsOptional()
  @IsString()
  organizationName?: string;

  @ApiProperty({
    example: false,
    description: 'Si el usuario es super administrador',
    required: false
  })
  @IsOptional()
  @IsBoolean()
  isSuperAdmin?: boolean;
}
