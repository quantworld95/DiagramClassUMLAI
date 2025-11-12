import { IsInt, IsString, IsOptional, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO para procesar comandos del chatbot
 */
export class ProcessCommandDto {
  @ApiProperty({
    description: 'ID del proyecto donde se procesará el comando',
    example: 1
  })
  @IsInt()
  projectId: number;

  @ApiProperty({
    description: 'Comando en lenguaje natural del usuario',
    example: 'Crea clase Usuario con atributos nombre y email',
    minLength: 1,
    maxLength: 2000
  })
  @IsString()
  @MinLength(1, { message: 'El comando no puede estar vacío' })
  @MaxLength(2000, { message: 'El comando no puede exceder 2000 caracteres' })
  command: string;

  @ApiProperty({
    description: 'Contexto del diagrama actual como JSON string (formato completo del diagrama)',
    example: '{"version":"1.0","diagramType":"uml-class-diagram","nodes":[],"edges":[]}',
    required: false
  })
  @IsOptional()
  @IsString()
  diagramContext?: string;
}

