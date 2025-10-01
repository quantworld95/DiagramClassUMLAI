import { useState, useEffect, useCallback } from 'react';
import { WorkspaceService } from '../services/workspace.service';
import type { Workspace } from '../types/workspace.types';

interface WorkspacesState {
  workspaces: Workspace[];
  isLoading: boolean;
  error: string | null;
}

export const useWorkspaces = () => {
  const [state, setState] = useState<WorkspacesState>({
    workspaces: [],
    isLoading: false,
    error: null,
  });

  const fetchWorkspaces = useCallback(async () => {
    console.log('📥 useWorkspaces: Iniciando fetch de workspaces');
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const workspaces = await WorkspaceService.getWorkspaces();
      console.log('📥 useWorkspaces: Workspaces obtenidos:', workspaces);
      setState({
        workspaces,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error('❌ useWorkspaces: Error al cargar workspaces:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error al cargar workspaces';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
    }
  }, []);

  const createWorkspace = useCallback(async (data: {
    name: string;
    description?: string;
  }) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const newWorkspace = await WorkspaceService.createWorkspace(data);
      
      // Actualizar el estado local inmediatamente
      setState(prev => ({
        ...prev,
        workspaces: [...prev.workspaces, newWorkspace],
        isLoading: false,
        error: null,
      }));
      
      console.log('✅ Workspace creado y agregado al estado local:', newWorkspace);
      return newWorkspace;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al crear workspace';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      throw error;
    }
  }, []);

  const updateWorkspace = useCallback(async (
    id: string,
    data: {
      name?: string;
      description?: string;
    }
  ) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const updatedWorkspace = await WorkspaceService.updateWorkspace(id, data);
      setState(prev => ({
        ...prev,
        workspaces: prev.workspaces.map(w => 
          w.id === id ? updatedWorkspace : w
        ),
        isLoading: false,
        error: null,
      }));
      return updatedWorkspace;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al actualizar workspace';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      throw error;
    }
  }, []);

  const deleteWorkspace = useCallback(async (id: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      await WorkspaceService.deleteWorkspace(id);
      setState(prev => ({
        ...prev,
        workspaces: prev.workspaces.filter(w => w.id !== id),
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al eliminar workspace';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      throw error;
    }
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Cargar workspaces al montar el hook
  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  return {
    ...state,
    fetchWorkspaces,
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
    clearError,
  };
};
