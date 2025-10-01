import { IsString, MinLength, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProjectDto {
  @ApiProperty({
    example: 'Mi Proyecto Web',
    description: 'Nombre del proyecto',
    minLength: 2
  })
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty({
    example: 1,
    description: 'ID de la organización'
  })
  @IsNumber()
  organizationId: number;
}
