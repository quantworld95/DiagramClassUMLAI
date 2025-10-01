import { ApiProperty } from '@nestjs/swagger';

export class AIMetadataDto {
  @ApiProperty({ description: 'Timestamp de generación' })
  generatedAt: Date;

  @ApiProperty({ description: 'Modelo de IA usado', example: 'gemini-2.0-flash-exp' })
  model: string;

  @ApiProperty({ description: 'Tokens consumidos', required: false })
  tokensUsed?: number;

  @ApiProperty({ description: 'Si usó cache o llamó a API' })
  cacheHit: boolean;
}

export class DiagramInfoDto {
  @ApiProperty({ description: 'ID del diagrama creado' })
  id: number;

  @ApiProperty({ description: 'Nombre del diagrama' })
  title: string;

  @ApiProperty({ description: 'Tipo del diagrama' })
  type: string;
}

export class AIResponseDto {
  @ApiProperty({ description: 'Si la operación fue exitosa' })
  success: boolean;

  @ApiProperty({ description: 'Código Mermaid generado' })
  mermaidCode: string;

  @ApiProperty({ description: 'Prompt usado para la generación' })
  prompt: string;

  @ApiProperty({ description: 'Metadata de la generación', type: AIMetadataDto })
  metadata: AIMetadataDto;

  @ApiProperty({ 
    description: 'Información del diagrama creado', 
    type: DiagramInfoDto,
    required: false 
  })
  diagram?: DiagramInfoDto;
}
