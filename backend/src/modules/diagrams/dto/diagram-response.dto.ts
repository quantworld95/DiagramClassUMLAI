import { ApiProperty } from '@nestjs/swagger';

export class DiagramResponseDto {
  @ApiProperty({ description: 'ID del diagrama' })
  id: number;

  @ApiProperty({ description: 'ID del proyecto' })
  projectId: number;

  @ApiProperty({ description: 'Título del diagrama' })
  title: string;

  @ApiProperty({ description: 'Tipo del diagrama', example: 'class diagram' })
  type: string;

  @ApiProperty({ description: 'Contenido Mermaid del diagrama', required: false })
  content?: string;

  @ApiProperty({ description: 'Fecha de creación' })
  createdAt: Date;

  @ApiProperty({ description: 'Fecha de última actualización' })
  updatedAt: Date;
}
