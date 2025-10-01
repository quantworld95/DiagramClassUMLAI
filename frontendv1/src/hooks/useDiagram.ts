import { useState, useEffect, useCallback } from 'react';
import { DiagramService } from '../services/diagram.service';
import type { DiagramResponseDto } from '../services/diagram.service';

export interface DiagramState {
  diagram: DiagramResponseDto | null;
  isLoading: boolean;
  error: string | null;
}

export const useDiagram = (projectId: number) => {
  const [state, setState] = useState<DiagramState>({
    diagram: null,
    isLoading: false,
    error: null,
  });

  const setLoading = (isLoading: boolean) => {
    setState(prev => ({ ...prev, isLoading }));
  };

  const setError = (error: string | null) => {
    setState(prev => ({ ...prev, error }));
  };

  const setDiagram = (diagram: DiagramResponseDto | null) => {
    setState(prev => ({ ...prev, diagram }));
  };

  /**
   * Cargar diagramas del proyecto
   */
  const loadDiagrams = useCallback(async () => {
    if (!projectId) return;

    setLoading(true);
    setError(null);

    try {
      const diagrams = await DiagramService.getDiagramsByProject(projectId);
      
      // Tomar el primer diagrama si existe
      const firstDiagram = diagrams.length > 0 ? diagrams[0] : null;
      setDiagram(firstDiagram);
    } catch (error) {
      console.error('Error cargando diagramas:', error);
      setError(error instanceof Error ? error.message : 'Error al cargar diagramas');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  /**
   * Actualizar contenido del diagrama
   */
  const updateContent = useCallback(async (content: string) => {
    if (!projectId) return;

    try {
      const updatedDiagram = await DiagramService.updateDiagramContent(projectId, content);
      setDiagram(updatedDiagram);
      console.log('✅ Contenido del diagrama actualizado');
    } catch (error) {
      console.error('❌ Error actualizando contenido:', error);
      setError(error instanceof Error ? error.message : 'Error al actualizar diagrama');
    }
  }, [projectId]);

  /**
   * Actualizar título del diagrama
   */
  const updateTitle = useCallback(async (title: string) => {
    if (!projectId) return;

    try {
      const updatedDiagram = await DiagramService.updateDiagramTitle(projectId, title);
      setDiagram(updatedDiagram);
      console.log('✅ Título del diagrama actualizado:', title);
    } catch (error) {
      console.error('❌ Error actualizando título:', error);
      setError(error instanceof Error ? error.message : 'Error al actualizar título');
    }
  }, [projectId]);

  /**
   * Refrescar diagrama
   */
  const refreshDiagram = useCallback(() => {
    loadDiagrams();
  }, [loadDiagrams]);

  // Cargar diagramas cuando cambie el projectId
  useEffect(() => {
    loadDiagrams();
  }, [loadDiagrams]);

  return {
    // Estado
    diagram: state.diagram,
    isLoading: state.isLoading,
    error: state.error,
    
    // Acciones
    updateContent,
    updateTitle,
    refreshDiagram,
    loadDiagrams,
  };
};
