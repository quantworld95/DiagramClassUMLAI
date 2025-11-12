import { ApiProperty } from '@nestjs/swagger';

/**
 * Tipos de acciones que el modelo puede generar
 */
export type ActionType =
  | 'createClass'
  | 'updateClass'
  | 'deleteClass'
  | 'copyClass'
  | 'pasteClass'
  | 'addAttribute'
  | 'updateAttribute'
  | 'deleteAttribute'
  | 'addMultipleAttributes'
  | 'createAssociation'
  | 'createGeneralization'
  | 'createAggregation'
  | 'createComposition'
  | 'createAssociationClass'
  | 'updateRelationship'
  | 'deleteRelationship'
  | 'updateMultiplicity'
  | 'suggestRelations'
  | 'suggestAttributes';

/**
 * DTO para una acción generada por el modelo
 */
export interface AIAction {
  action: ActionType;
  params: Record<string, any>;
  confidence?: number;
  requiresConfirmation?: boolean;
}

/**
 * DTO para la respuesta del chatbot
 */
export class AIActionResponseDto {
  @ApiProperty({
    description: 'Lista de acciones generadas por el modelo',
    type: Array,
    example: [
      {
        action: 'createClass',
        params: { name: 'Usuario', attributes: [] },
        confidence: 0.95,
      },
    ],
  })
  actions: AIAction[];

  @ApiProperty({
    description: 'Mensaje amigable para el usuario',
    example: '✅ Clase Usuario creada exitosamente',
  })
  message: string;

  @ApiProperty({
    description: 'Metadata de la respuesta',
    required: false,
    example: {
      conversationId: 1,
      timestamp: '2025-01-XXT...',
    },
  })
  metadata?: {
    conversationId?: number;
    tokensUsed?: number;
    model?: string;
    timestamp?: string;
  };
}

