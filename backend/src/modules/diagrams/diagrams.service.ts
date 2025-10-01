import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { DiagramResponseDto, UpdateDiagramDto } from './dto';

@Injectable()
export class DiagramsService {
  constructor(private prisma: PrismaService) {}

  async getDiagramsByProjectId(projectId: number): Promise<DiagramResponseDto[]> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException('Proyecto no encontrado');
    }

    const diagrams = await this.prisma.diagram.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    });

    return diagrams.map(diagram => ({
      id: diagram.id,
      projectId: diagram.projectId,
      title: diagram.title,
      type: diagram.type,
      content: diagram.content,
      createdAt: diagram.createdAt,
      updatedAt: diagram.updatedAt,
    }));
  }

  async getDiagramById(id: number): Promise<DiagramResponseDto> {
    const diagram = await this.prisma.diagram.findUnique({
      where: { id },
    });

    if (!diagram) {
      throw new NotFoundException('Diagrama no encontrado');
    }

    return {
      id: diagram.id,
      projectId: diagram.projectId,
      title: diagram.title,
      type: diagram.type,
      content: diagram.content,
      createdAt: diagram.createdAt,
      updatedAt: diagram.updatedAt,
    };
  }

  async updateDiagramByProjectId(
    projectId: number, 
    updateDiagramDto: UpdateDiagramDto
  ): Promise<DiagramResponseDto> {
    // Verificar que el proyecto existe
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException('Proyecto no encontrado');
    }

    // Obtener el diagrama del proyecto (asumimos que solo hay uno)
    const diagram = await this.prisma.diagram.findFirst({
      where: { projectId },
    });

    if (!diagram) {
      throw new NotFoundException('Diagrama no encontrado para este proyecto');
    }

    // Actualizar el diagrama
    const updatedDiagram = await this.prisma.diagram.update({
      where: { id: diagram.id },
      data: updateDiagramDto,
    });

    return {
      id: updatedDiagram.id,
      projectId: updatedDiagram.projectId,
      title: updatedDiagram.title,
      type: updatedDiagram.type,
      content: updatedDiagram.content,
      createdAt: updatedDiagram.createdAt,
      updatedAt: updatedDiagram.updatedAt,
    };
  }
}
