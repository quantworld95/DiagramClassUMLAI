import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { AIService } from './ai.service';
import { GenerateDiagramDto, AIResponseDto } from './dto';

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
}
