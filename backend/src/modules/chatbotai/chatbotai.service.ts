import {
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { UMLAgentService } from './langchain/uml-agent.service';
import { ProcessCommandDto, AIActionResponseDto, AIAction } from './dto';

/**
 * Servicio principal que orquesta todo el flujo del chatbot
 * - Valida permisos
 * - Gestiona conversaciones
 * - Llama al agente
 * - Procesa acciones
 */
@Injectable()
export class ChatbotAIService {
  private readonly logger = new Logger(ChatbotAIService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly umlAgentService: UMLAgentService,
  ) {}

  /**
   * Procesar comando del usuario
   * @param dto DTO con comando y contexto del diagrama
   * @param userId ID del usuario que envía el comando
   * @returns Respuesta con acciones generadas
   */
  async processCommand(
    dto: ProcessCommandDto,
    userId: number,
  ): Promise<AIActionResponseDto> {
    // 1. Validar permisos del usuario en el proyecto
    await this.validatePermissions(dto.projectId, userId);

    // 2. Obtener o crear conversación activa
    const conversation = await this.getOrCreateConversation(
      dto.projectId,
      userId,
    );

    // 3. LangChain conserva las últimas interacciones con su memoria interna
    // No necesitamos conversationHistory del frontend: usamos conversationId como sessionId

    // 4. Procesar comando con el agente
    this.logger.log(
      `Procesando comando para proyecto ${dto.projectId}, conversación ${conversation.id}`,
    );

    // LangChain gestiona el historial automáticamente con RunnableWithMessageHistory
    // No necesitamos pasar conversationHistory manualmente
    const agentResponse = await this.umlAgentService.processCommand(
      conversation.id.toString(),
      dto.command,
      dto.diagramContext,
    );

    // 5. Procesar y normalizar acciones
    const actions = this.processActions(agentResponse.actions);

    // 6. Generar mensaje amigable
    const message =
      agentResponse.message ||
      this.generateUserFriendlyMessage(actions);

    // TODO: 7. Guardar en memoria/BD (cuando se implemente Vector Store)
    // await this.saveMessage(conversation.id, 'user', dto.command, dto.diagramContext);
    // await this.saveMessage(conversation.id, 'assistant', message, agentResponse.actions);

    return {
      actions,
      message,
      metadata: {
        conversationId: conversation.id,
        timestamp: new Date().toISOString(),
      },
    };
  }

  /**
   * Validar que el usuario tiene permisos en el proyecto
   */
  private async validatePermissions(
    projectId: number,
    userId: number,
  ): Promise<void> {
    // Verificar si el usuario es SUPERADMIN
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { isSuperAdmin: true },
    });

    // Si es SUPERADMIN, solo verificar que el proyecto exista
    if (user?.isSuperAdmin) {
      const project = await this.prisma.project.findUnique({
        where: { id: projectId },
      });

      if (!project) {
        throw new NotFoundException('Proyecto no encontrado');
      }
      return;
    }

    // Si no es SUPERADMIN, verificar permisos en el proyecto
    const project = await this.prisma.project.findFirst({
      where: {
        id: projectId,
        members: {
          some: {
            userId,
            role: { in: ['OWNER', 'EDITOR'] },
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundException(
        'Proyecto no encontrado o sin permisos de edición',
      );
    }
  }

  /**
   * Obtener o crear conversación activa para el proyecto/usuario
   */
  private async getOrCreateConversation(
    projectId: number,
    userId: number,
  ) {
    // Por ahora, usar memoria temporal
    // Después se implementará con Prisma cuando se agregue la migración
    const conversationId = `conv-${projectId}-${userId}`;

    // TODO: Implementar con Prisma cuando se agregue la tabla
    // Buscar conversación activa existente
    // let conversation = await this.prisma.chatbotConversation.findFirst({
    //   where: {
    //     projectId,
    //     userId,
    //     isActive: true,
    //   },
    // });

    // Si no existe, crear nueva
    // if (!conversation) {
    //   conversation = await this.prisma.chatbotConversation.create({
    //     data: {
    //       projectId,
    //       userId,
    //       isActive: true,
    //     },
    //   });
    // }

    // Por ahora, retornar objeto temporal
    return {
      id: projectId * 1000 + userId, // ID temporal único
      projectId,
      userId,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  /**
   * Procesar y normalizar acciones del agente
   */
  private processActions(actions: any[]): AIAction[] {
    if (!actions || actions.length === 0) {
      return [];
    }

    const processed: AIAction[] = [];

    for (const action of actions) {
      let processedAction: AIAction | null = null;

      // Si la acción viene como string JSON (de los tools), parsearla
      if (typeof action === 'string') {
        try {
          const parsed = JSON.parse(action);
          processedAction = {
            action: parsed.action,
            params: parsed.params || {},
            confidence: parsed.confidence,
            requiresConfirmation: parsed.requiresConfirmation,
          };
        } catch (error) {
          this.logger.warn('No se pudo parsear acción:', action);
          continue;
        }
      }
      // Si ya es un objeto, normalizarlo
      else if (typeof action === 'object' && action !== null) {
        processedAction = {
          action: action.action || action.name,
          params: action.params || action.args || {},
          confidence: action.confidence,
          requiresConfirmation: action.requiresConfirmation,
        };
      }

      if (processedAction && processedAction.action) {
        processed.push(processedAction);
      }
    }

    return processed;
  }

  /**
   * Generar mensaje amigable para el usuario
   */
  private generateUserFriendlyMessage(actions: AIAction[]): string {
    if (actions.length === 0) {
      return '✅ Comando procesado correctamente';
    }

    if (actions.length === 1) {
      const action = actions[0];
      switch (action.action) {
        case 'createClass':
          return `✅ Clase '${action.params.name || 'Nueva'}' creada exitosamente`;
        case 'addAttribute':
          return `✅ Atributo '${action.params.attribute?.name || ''}' agregado a la clase`;
        case 'createAssociation':
          return `✅ Asociación creada entre clases`;
        case 'createGeneralization':
          return `✅ Relación de herencia creada`;
        case 'deleteClass':
          return `✅ Clase eliminada`;
        default:
          return `✅ ${action.action} ejecutada correctamente`;
      }
    }

    // Múltiples acciones
    const actionNames = actions.map((a) => a.action).join(', ');
    return `✅ ${actions.length} acción(es) ejecutada(s): ${actionNames}`;
  }
}

