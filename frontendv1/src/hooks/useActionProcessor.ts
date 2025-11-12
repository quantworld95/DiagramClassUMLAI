import { useCallback } from 'react';
import { useDiagramContext } from '../pages/editor1/context/DiagramContext';
import { ActionProcessor } from '../utils/action-processor';
import type { AIAction } from '../types/ai-action.types';

/**
 * Hook para procesar acciones del chatbot AI
 * @returns Función para procesar acciones y aplicarlas al diagrama
 */
export function useActionProcessor() {
  const diagramContext = useDiagramContext();

  const processActions = useCallback(
    async (actions: AIAction[]) => {
      // Obtener nodes y edges actuales del contexto
      const nodes = diagramContext.nodes;
      const edges = diagramContext.edges;

      // Crear procesador con el contexto actual
      const processor = new ActionProcessor(diagramContext, nodes, edges);

      // Procesar todas las acciones
      await processor.processActions(actions);
    },
    [diagramContext]
  );

  return { processActions };
}

