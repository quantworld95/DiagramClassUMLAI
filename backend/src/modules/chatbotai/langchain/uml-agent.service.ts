import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createAgent, trimMessages } from 'langchain';
import { AIMessage, BaseMessage, HumanMessage, SystemMessage } from '@langchain/core/messages';
import { MemorySaver } from '@langchain/langgraph';
import { LangChainConfig } from './langchain.config';
import { getUMLTools } from './tools/uml-tools.factory';
import { SYSTEM_PROMPT } from '../prompts/system.prompt';
import { AIAction } from '../dto';

/**
 * Servicio responsable de orquestar el agente LangChain para el editor UML.
 * Gestiona la memoria de corto plazo y normaliza las acciones devueltas al frontend.
 */
@Injectable()
export class UMLAgentService {
  private readonly logger = new Logger(UMLAgentService.name);
  private readonly conversationHistory = new Map<string, BaseMessage[]>();
  private readonly maxHistoryMessages: number;
  private readonly checkpointer = new MemorySaver();
  private agentPromise: Promise<Awaited<ReturnType<typeof createAgent>>> | null = null;

  constructor(
    private readonly langChainConfig: LangChainConfig,
    private readonly configService: ConfigService,
  ) {
    this.maxHistoryMessages =
      this.configService.get<number>('chatbot.memoryMaxMessages') || 5;
  }

  /**
   * Procesa un comando del usuario y devuelve acciones estructuradas.
   */
  async processCommand(
    conversationId: string,
    userCommand: string,
    diagramContext?: any,
  ) {
    const startTime = Date.now();
    try {
      this.logger.log(
        `[${conversationId}] Iniciando procesamiento de comando: "${userCommand}"`,
      );

      const agent = await this.getAgent();
      const history = this.getConversationHistory(conversationId);
      const { invocationMessages, storedMessages } = await this.buildInvocationMessages(
        conversationId,
        history,
        diagramContext,
        userCommand,
      );

      this.logger.log(
        `[${conversationId}] Invocando agente con ${userCommand.length} caracteres...`,
      );

      const response = await agent.invoke(
        { messages: invocationMessages },
        {
          configurable: { thread_id: conversationId },
        },
      );

      const actions = this.extractActionsFromMessages(response?.messages);
      const assistantMessage = this.getLastAssistantMessage(response?.messages);
      await this.persistHistory(conversationId, storedMessages, assistantMessage);

      const message =
        this.getAssistantText(assistantMessage) ?? this.generateFallbackMessage(actions);

      const totalTime = Date.now() - startTime;
      this.logger.log(
        `[${conversationId}] ✅ Comando procesado en ${totalTime}ms (${actions.length} acción[es])`,
      );

      return {
        actions,
        message,
        rawResponse: response,
      };
    } catch (error) {
      const totalTime = Date.now() - startTime;
      this.logger.error(
        `[${conversationId}] ❌ Error procesando comando después de ${totalTime}ms`,
        error instanceof Error ? error.stack : error,
      );
      throw error;
    }
  }

  /**
   * Construye la lista de mensajes que se enviarán al agente,
   * agregando contexto del diagrama y conservando el historial previo.
   */
  private async buildInvocationMessages(
    conversationId: string,
    history: BaseMessage[],
    diagramContext: any,
    userCommand: string,
  ): Promise<{ invocationMessages: BaseMessage[]; storedMessages: BaseMessage[] }> {
    const messages: BaseMessage[] = [
      // 1. System prompt (instrucciones globales para el agente)
      new SystemMessage(SYSTEM_PROMPT),
      // 2. Historial recortado (últimos mensajes almacenados)
      ...history,
    ];

    // 3. Resumen/estado actual del diagrama UML
    const contextStartTime = Date.now();
    const formattedContext = this.formatDiagramContext(diagramContext);
    const hasContext = formattedContext.length > 0;
    this.logger.log(
      `[${conversationId}] Contexto formateado en ${
        Date.now() - contextStartTime
      }ms (vacío: ${!hasContext})`,
    );

    if (hasContext) {
      messages.push(
        new SystemMessage(`Contexto actual del diagrama UML:\n${formattedContext}`),
      );
    }

    const userMessage = new HumanMessage(userCommand);
    messages.push(userMessage);

    return {
      invocationMessages: messages,
      storedMessages: [...history, userMessage],
    };
  }

  /**
   * Obtiene (o inicializa) el agente LangChain configurado.
   */
  private async getAgent() {
    if (!this.agentPromise) {
      this.agentPromise = this.initializeAgent();
    }
    return this.agentPromise;
  }

  private async initializeAgent() {
    this.logger.log('Inicializando agente UML con memoria buffer (últimos 5 mensajes)...');

    const start = Date.now();
    const llm = await this.langChainConfig.getModel();
    this.logger.log(`Modelo obtenido en ${Date.now() - start}ms`);

    const tools = getUMLTools();
    this.logger.log(`Tools cargados: ${tools.length}`);

    return createAgent({
      model: llm,
      tools,
      systemPrompt: SYSTEM_PROMPT,
      checkpointer: this.checkpointer,
    });
  }

  private getConversationHistory(conversationId: string): BaseMessage[] {
    return this.conversationHistory.get(conversationId) ?? [];
  }

  /**
   * Persiste los últimos mensajes (limitados por maxHistoryMessages) en memoria.
   */
  private async persistHistory(
    conversationId: string,
    baseMessages: BaseMessage[],
    assistantMessage: AIMessage | null,
  ) {
    const messagesToStore = assistantMessage
      ? [...baseMessages, assistantMessage]
      : [...baseMessages];

    const trimmed = await trimMessages(messagesToStore, {
      strategy: 'last',
      maxTokens: this.maxHistoryMessages,
      startOn: 'human',
      endOn: ['human', 'tool'],
      tokenCounter: async (messages) => messages.length,
    });
    this.conversationHistory.set(conversationId, trimmed);
  }

  /**
   * Formatear contexto del diagrama para incluir en el prompt
   */
  private formatDiagramContext(diagramContext?: any): string {
    if (!diagramContext) {
      return '';
    }

    // Parsear si diagramContext es string JSON
    let parsed: any;
    if (typeof diagramContext === 'string') {
      try {
        parsed = JSON.parse(diagramContext);
      } catch (error) {
        this.logger.warn('Error al parsear diagramContext como JSON:', error);
        return '';
      }
    } else {
      // Si ya es objeto, usarlo directamente (backward compatibility)
      parsed = diagramContext;
    }

    const nodes = parsed.nodes || [];
    const edges = parsed.edges || [];

    let context = 'ESTADO ACTUAL DEL DIAGRAMA UML:\n\n';

    // Clases con detalles completos
    if (nodes.length > 0) {
      context += `📦 CLASES (${nodes.length}):\n`;
      nodes.forEach((node: any) => {
        const data = node.data || {};
        const className = data.name || node.id;
        context += `\n  ▪ ${className}\n`;

        // Atributos
        const attributes = data.attributes || [];
        if (attributes.length > 0) {
          context += `    Atributos (${attributes.length}):\n`;
          attributes.forEach((attr: any) => {
            const vis = attr.visibility || 'private';
            const type = attr.type || 'string';
            const name = attr.name || 'sinNombre';
            const isStatic = attr.isStatic ? ' static' : '';
            context += `      - ${vis}${isStatic} ${name}: ${type}\n`;
          });
        } else {
          context += `    Atributos: ninguno\n`;
        }

        // Métodos
        const methods = data.methods || [];
        if (methods.length > 0) {
          context += `    Métodos (${methods.length}):\n`;
          methods.forEach((method: any) => {
            const vis = method.visibility || 'public';
            const name = method.name || 'sinNombre';
            const params = method.parameters?.map((p: any) => `${p.name}: ${p.type}`).join(', ') || '';
            const returnType = method.returnType || 'void';
            const isStatic = method.isStatic ? ' static' : '';
            const isAbstract = method.isAbstract ? ' abstract' : '';
            context += `      - ${vis}${isStatic}${isAbstract} ${name}(${params}): ${returnType}\n`;
          });
        }

        // Multiplicidades en handles (si hay alguna asignada)
        const handles = data.handles || [];
        const handlesWithMultiplicity = handles.filter((h: any) => h.multiplicidad);
        if (handlesWithMultiplicity.length > 0) {
          context += `    Handles con multiplicidad: ${handlesWithMultiplicity.map((h: any) => `${h.id}(${h.multiplicidad})`).join(', ')}\n`;
        }
      });
    } else {
      context += 'No hay clases en el diagrama.\n';
    }

    // Relaciones con detalles
    if (edges.length > 0) {
      context += `\n🔗 RELACIONES (${edges.length}):\n`;
      edges.forEach((edge: any) => {
        const sourceNode = nodes.find((n: any) => n.id === edge.source);
        const targetNode = nodes.find((n: any) => n.id === edge.target);
        const sourceName = sourceNode?.data?.name || edge.source;
        const targetName = targetNode?.data?.name || edge.target;
        
        const relType = edge.data?.type || 'association';
        const label = edge.data?.label || '';
       /*
        const multiplicity = edge.data?.multiplicity || '';
        const sourceMultiplicity = edge.data?.sourceMultiplicity || '';
        const targetMultiplicity = edge.data?.targetMultiplicity || '';

        // Determinar multiplicidad final
        let multiplicidadInfo = '';
        if (multiplicity) {
          multiplicidadInfo = ` [${multiplicity}]`;
        } else if (sourceMultiplicity || targetMultiplicity) {
          multiplicidadInfo = ` [${sourceMultiplicity || '?'}:${targetMultiplicity || '?'}]`;
        } else {

        */

        let multiplicidadInfo = '';
          // Intentar extraer de handles si está disponible
          const sourceHandle = sourceNode?.data?.handles?.find((h: any) => h.id === edge.sourceHandle);
          const targetHandle = targetNode?.data?.handles?.find((h: any) => h.id === edge.targetHandle);
          const sourceMult = sourceHandle?.multiplicidad;
          const targetMult = targetHandle?.multiplicidad;
          if (sourceMult || targetMult) {
            multiplicidadInfo = ` [${sourceMult || '?'}:${targetMult || '?'}]`;
          }
        

        const labelText = label ? ` "${label}"` : '';
        context += `  - ${sourceName} --[${relType}${labelText}${multiplicidadInfo}]--> ${targetName}\n`;
      });
    }

    return context.trim();
  }

  private extractActionsFromMessages(messages?: BaseMessage[]): AIAction[] {
    if (!messages || messages.length === 0) {
      return [];
    }

    const actions: AIAction[] = [];

    for (const message of messages) {
      const toolCalls =
        (message as any)?.tool_calls ?? (message as any)?.additional_kwargs?.tool_calls;

      if (!Array.isArray(toolCalls)) {
        continue;
      }

      for (const toolCall of toolCalls) {
        const toolName = toolCall?.name;
      if (!toolName) {
        continue;
      }

        const observation = this.safeJsonParse(toolCall?.result ?? toolCall?.args?.result);
        const params =
          observation?.params ??
          observation?.args ??
          observation?.arguments ??
          toolCall?.args ??
          {};

        const actionName = observation?.action ?? toolName;
        if (!actionName) {
          continue;
        }

        actions.push({
          action: actionName,
          params: typeof params === 'object' ? params : { value: params },
          confidence: observation?.confidence ?? 0.9,
          requiresConfirmation: observation?.requiresConfirmation,
        });
      }
    }

    return actions;
  }

  private safeJsonParse(payload: unknown): any | null {
    if (typeof payload !== 'string') {
      if (payload && typeof payload === 'object') {
        return payload;
      }
      return null;
    }

    const trimmed = payload.trim();
    if (!trimmed) {
      return null;
    }

    try {
      return JSON.parse(trimmed);
    } catch (error) {
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        this.logger.warn(`No se pudo parsear JSON del tool: ${trimmed}`);
      }
      return null;
    }
  }

  private generateFallbackMessage(actions: AIAction[]): string {
    if (!actions || actions.length === 0) {
      return '✅ Comando procesado correctamente';
    }

    if (actions.length === 1) {
      const action = actions[0];
      switch (action.action) {
        case 'createClass':
          return `✅ Clase '${action.params?.name || 'Nueva'}' creada exitosamente`;
        case 'addAttribute':
          return `✅ Atributo '${action.params?.attribute?.name || ''}' agregado a la clase`;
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

    const actionNames = actions.map((a) => a.action).join(', ');
    return `✅ ${actions.length} acción(es) ejecutada(s): ${actionNames}`;
  }

  private getLastAssistantMessage(messages?: BaseMessage[]): AIMessage | null {
    if (!messages || messages.length === 0) {
      return null;
    }

    for (let i = messages.length - 1; i >= 0; i--) {
      const message = messages[i];
      if (message instanceof AIMessage) {
        return message;
      }
    }
    return null;
  }

  private getAssistantText(message: AIMessage | null): string | null {
    if (!message) {
      return null;
    }

    if (typeof message.content === 'string') {
      return message.content;
    }

    if (Array.isArray(message.content)) {
      const textParts = message.content
        .map((part: any) => (typeof part?.text === 'string' ? part.text : null))
        .filter((part): part is string => !!part);
      if (textParts.length > 0) {
        return textParts.join('\n');
      }
    }

    return null;
  }

  clearAgent(conversationId: string) {
    this.conversationHistory.delete(conversationId);
  }
}

