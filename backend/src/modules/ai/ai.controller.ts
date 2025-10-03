import { Controller, Post, Body, UseGuards, Request, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { AIService } from './ai.service';
import { GenerateDiagramDto, GenerateDiagramFromAudioDto, AIResponseDto } from './dto';

@ApiTags('AI')
@Controller('ai')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AIController {
  constructor(private readonly aiService: AIService) {}

  @Post('generate-diagram')
  @Roles('OWNER', 'EDITOR')
  @ApiOperation({ summary: 'Generar diagrama UML con IA desde descripción en lenguaje natural' })
  @ApiResponse({ status: 201, description: 'Diagrama generado exitosamente', type: AIResponseDto })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  @ApiResponse({ status: 403, description: 'Sin permisos para generar diagramas en este proyecto' })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado' })
  @ApiBearerAuth()
  async generateDiagram(
    @Body() dto: GenerateDiagramDto,
    @Request() req: any,
  ): Promise<AIResponseDto> {
    return await this.aiService.generateDiagram(dto, req.user.id);
  }

  @Post('generate-diagram-from-audio')
  @Roles('OWNER', 'EDITOR')
  @ApiOperation({ summary: 'Generar diagrama UML con IA desde audio' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['audio', 'projectId'],
      properties: {
        audio: {
          type: 'string',
          format: 'binary',
          description: 'Archivo de audio (mp3, wav, webm, etc.)'
        },
        projectId: {
          type: 'number',
          description: 'ID del proyecto',
          example: 1
        }
      }
    }
  })
  @ApiResponse({ status: 201, description: 'Diagrama generado exitosamente desde audio', type: AIResponseDto })
  @ApiResponse({ status: 400, description: 'Archivo de audio no proporcionado' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  @ApiResponse({ status: 403, description: 'Sin permisos para generar diagramas en este proyecto' })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado' })
  @ApiBearerAuth()
  async generateDiagramFromAudio(@Request() req: any): Promise<AIResponseDto> {
    const data = await req.file();
    
    if (!data) {
      throw new BadRequestException('Archivo de audio no proporcionado');
    }

    const audioBuffer = await data.toBuffer();
    const mimeType = data.mimetype;

    const fields = data.fields;
    const projectId = fields.projectId ? parseInt(fields.projectId.value) : null;

    if (!projectId) {
      throw new BadRequestException('projectId es requerido');
    }

    const transcription = await this.aiService.transcribeAudio(audioBuffer, mimeType);

    const dto: GenerateDiagramDto = {
      prompt: transcription,
      projectId,
    };

    return await this.aiService.generateDiagram(dto, req.user.id);
  }
}
