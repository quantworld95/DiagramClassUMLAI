import { Controller, Get, Put, Param, Body, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { DiagramsService } from './diagrams.service';
import { DiagramResponseDto, UpdateDiagramDto } from './dto';

@ApiTags('Diagrams')
@Controller('diagrams')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DiagramsController {
  constructor(private readonly diagramsService: DiagramsService) {}

  @Get('project/:projectId')
  @Roles('OWNER', 'EDITOR', 'VIEWER')
  @ApiOperation({ summary: 'Obtener todos los diagramas de un proyecto' })
  @ApiParam({ name: 'projectId', description: 'ID del proyecto' })
  @ApiResponse({ status: 200, description: 'Lista de diagramas del proyecto', type: [DiagramResponseDto] })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado' })
  @ApiBearerAuth()
  async getDiagramsByProjectId(
    @Param('projectId', ParseIntPipe) projectId: number,
  ): Promise<DiagramResponseDto[]> {
    return await this.diagramsService.getDiagramsByProjectId(projectId);
  }

  @Get(':id')
  @Roles('OWNER', 'EDITOR', 'VIEWER')
  @ApiOperation({ summary: 'Obtener un diagrama por su ID' })
  @ApiParam({ name: 'id', description: 'ID del diagrama' })
  @ApiResponse({ status: 200, description: 'Diagrama encontrado', type: DiagramResponseDto })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  @ApiResponse({ status: 404, description: 'Diagrama no encontrado' })
  @ApiBearerAuth()
  async getDiagramById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<DiagramResponseDto> {
    return await this.diagramsService.getDiagramById(id);
  }

  @Put('project/:projectId')
  @Roles('OWNER', 'EDITOR')
  @ApiOperation({ summary: 'Actualizar el diagrama de un proyecto' })
  @ApiParam({ name: 'projectId', description: 'ID del proyecto' })
  @ApiResponse({ status: 200, description: 'Diagrama actualizado exitosamente', type: DiagramResponseDto })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  @ApiResponse({ status: 403, description: 'Sin permisos para editar' })
  @ApiResponse({ status: 404, description: 'Proyecto o diagrama no encontrado' })
  @ApiBearerAuth()
  async updateDiagramByProjectId(
    @Param('projectId', ParseIntPipe) projectId: number,
    @Body() updateDiagramDto: UpdateDiagramDto,
  ): Promise<DiagramResponseDto> {
    return await this.diagramsService.updateDiagramByProjectId(projectId, updateDiagramDto);
  }
}
