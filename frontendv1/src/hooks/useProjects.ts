import { useState, useEffect, useCallback } from 'react';
import { ProjectService } from '../services/project.service';
import type { Project } from '../types/project.types';

interface ProjectsState {
  projects: Project[];
  isLoading: boolean;
  error: string | null;
}

export const useProjects = (workspaceId?: string) => {
  const [state, setState] = useState<ProjectsState>({
    projects: [],
    isLoading: false,
    error: null,
  });

  const fetchProjects = useCallback(async (id?: string) => {
    const targetWorkspaceId = id || workspaceId;
    if (!targetWorkspaceId) return;

    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const projects = await ProjectService.getProjectsByWorkspace(targetWorkspaceId);
      setState({
        projects,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al cargar proyectos';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
    }
  }, [workspaceId]);

  const createProject = useCallback(async (data: {
    name: string;
    description: string;
    type: string;
    organizationId: number;
  }) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const newProject = await ProjectService.createProject(data);
      setState(prev => ({
        ...prev,
        projects: [...prev.projects, newProject],
        isLoading: false,
        error: null,
      }));
      return newProject;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al crear proyecto';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      throw error;
    }
  }, []);

  const updateProject = useCallback(async (
    projectId: string,
    data: {
      name?: string;
      description?: string;
      type?: string;
    }
  ) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const updatedProject = await ProjectService.updateProject(projectId, data);
      setState(prev => ({
        ...prev,
        projects: prev.projects.map(p => 
          p.id === projectId ? updatedProject : p
        ),
        isLoading: false,
        error: null,
      }));
      return updatedProject;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al actualizar proyecto';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      throw error;
    }
  }, []);

  const deleteProject = useCallback(async (projectId: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      await ProjectService.deleteProject(projectId);
      setState(prev => ({
        ...prev,
        projects: prev.projects.filter(p => p.id !== projectId),
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al eliminar proyecto';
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

  // Cargar proyectos al montar el hook
  useEffect(() => {
    if (workspaceId) {
      fetchProjects();
    }
  }, [workspaceId, fetchProjects]);

  return {
    ...state,
    fetchProjects,
    createProject,
    updateProject,
    deleteProject,
    clearError,
  };
};
