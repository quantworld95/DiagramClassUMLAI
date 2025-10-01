import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { GeminiService } from './gemini/gemini.service';
import { GenerateDiagramDto, AIResponseDto } from './dto';
import { GEMINI_CONFIG } from './gemini/config/gemini.config';

@Injectable()
export class AIService {
  private readonly logger = new Logger(AIService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly geminiService: GeminiService,
  ) {}

  async generateDiagram(dto: GenerateDiagramDto, userId: number): Promise<AIResponseDto> {
    // Verificar si el usuario es SUPERADMIN
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { isSuperAdmin: true },
    });

    // Si es SUPERADMIN, solo verificar que el proyecto exista
    if (user?.isSuperAdmin) {
      const project = await this.prisma.project.findUnique({
        where: { id: dto.projectId },
      });

      if (!project) {
        throw new NotFoundException('Proyecto no encontrado');
      }
    } else {
      // Si no es SUPERADMIN, verificar permisos en el proyecto
      const project = await this.prisma.project.findFirst({
        where: {
          id: dto.projectId,
          members: { some: { userId, role: { in: ['OWNER', 'EDITOR'] } } },
        },
      });

      if (!project) {
        throw new NotFoundException('Proyecto no encontrado o sin permisos');
      }
    }

    this.logger.log(`Generating diagram for project ${dto.projectId} by user ${userId}`);

    const { mermaidCode, tokensUsed, cacheHit } = await this.geminiService.generateDiagram(dto.prompt);

    const metadata = {
      generatedAt: new Date(),
      model: GEMINI_CONFIG.model,
      tokensUsed,
      cacheHit,
    };

    // Buscar el diagrama existente del proyecto
    const existingDiagram = await this.prisma.diagram.findFirst({
      where: { projectId: dto.projectId },
    });

    if (!existingDiagram) {
      throw new NotFoundException('No se encontró diagrama para este proyecto');
    }

    // Actualizar el diagrama existente con el código generado
    const updatedDiagram = await this.prisma.diagram.update({
      where: { id: existingDiagram.id },
      data: {
        content: mermaidCode,
        type: 'class diagram',
      },
    });

    const diagramInfo = {
      id: updatedDiagram.id,
      title: updatedDiagram.title,
      type: updatedDiagram.type,
    };

    this.logger.log(`Diagram updated with ID ${updatedDiagram.id}`);

    return {
      success: true,
      mermaidCode,
      prompt: dto.prompt,
      metadata,
      diagram: diagramInfo,
    };
  }
}
