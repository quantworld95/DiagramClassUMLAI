import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateDiagramDto {
  @ApiProperty({ 
    description: 'Título del diagrama', 
    example: 'Diagrama de Sistema',
    required: false 
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ 
    description: 'Tipo del diagrama', 
    example: 'class diagram',
    required: false 
  })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiProperty({ 
    description: 'Contenido Mermaid del diagrama', 
    example: 'classDiagram\n  class Usuario {\n    +id: int\n    +nombre: string\n  }',
    required: false 
  })
  @IsOptional()
  @IsString()
  content?: string;
}
