import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '@/common/prisma/prisma.service';
import { GeminiService } from './gemini/gemini.service';
import { GenerateDiagramDto, AIResponseDto } from './dto';
import { GEMINI_CONFIG } from './gemini/config/gemini.config';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class AIService {
  private readonly logger = new Logger(AIService.name);
  private genai: GoogleGenAI;

  constructor(
    private readonly prisma: PrismaService,
    private readonly geminiService: GeminiService,
    private readonly configService: ConfigService,
  ) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY not found in environment variables');
    }
    this.genai = new GoogleGenAI({ apiKey });
  }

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

  async transcribeAudio(audioBuffer: Buffer, mimeType: string): Promise<string> {
    this.logger.log(`Audio size: ${audioBuffer.length} bytes, mimeType: ${mimeType}`);

    const base64Audio = audioBuffer.toString('base64');

    const prompt = {
      role: 'user',
      parts: [
        {
          text: 'Transcribe este audio en español. Es una descripción para generar un diagrama UML. Transcribe solo el texto hablado, sin agregar comentarios adicionales.',
        },
        {
          inlineData: {
            mimeType,
            data: base64Audio,
          },
        },
      ],
    };

    // Lista de modelos en orden de preferencia
    const models = [
      'gemini-2.5-pro',
      'gemini-2.0-flash-exp',
      'gemini-1.5-pro',
      'gemini-1.5-flash',
      'gemini-pro',
    ];

    // Intentar con cada modelo hasta que uno funcione
    for (const model of models) {
      try {
        this.logger.log(`Attempting transcription with ${model}...`);
        
        const response = await this.genai.models.generateContent({
          model,
          contents: prompt,
        });

        const transcription = response.text.trim();
        this.logger.log(`✅ Audio transcribed successfully with ${model}: ${transcription.substring(0, 100)}...`);
        return transcription;
      } catch (error) {
        this.logger.warn(`❌ ${model} failed: ${error.message}`);
        
        // Si es el último modelo, lanzar el error
        if (model === models[models.length - 1]) {
          this.logger.error('All Gemini models failed to transcribe audio');
          throw error;
        }
        
        // Continuar con el siguiente modelo
        this.logger.log(`Trying next model...`);
      }
    }
  }
}
