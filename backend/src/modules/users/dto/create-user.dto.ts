import { IsEmail, IsString, MinLength, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    example: 'usuario@test.com',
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
    example: 'María García',
    description: 'Nombre completo del usuario'
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: false,
    description: 'Si el usuario es super administrador (solo OWNER puede asignar)',
    required: false
  })
  @IsOptional()
  @IsBoolean()
  isSuperAdmin?: boolean;
}
