/**
 * Tipos para acciones del chatbot AI
 * Sincronizados con backend/src/modules/chatbotai/dto/ai-action.dto.ts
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

export interface AIAction {
  action: ActionType;
  params: Record<string, any>;
  confidence?: number;
  requiresConfirmation?: boolean;
}

export interface AIActionResponse {
  actions: AIAction[];
  message: string;
  metadata?: {
    conversationId?: number;
    tokensUsed?: number;
    model?: string;
    timestamp?: string;
  };
}

