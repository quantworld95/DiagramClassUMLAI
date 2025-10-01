import { IsString, MinLength, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrganizationDto {
  @ApiProperty({
    example: 'Mi Empresa S.A.',
    description: 'Nombre de la organización',
    minLength: 2
  })
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty({
    example: 'Empresa líder en desarrollo de software',
    description: 'Descripción de la organización',
    required: false
  })
  @IsOptional()
  @IsString()
  description?: string;
}
