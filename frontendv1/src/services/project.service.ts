import type { Project } from '../types/project.types';
import type { ApiResponse } from '../types/api.types';
import { extractData } from '../types/api.types';
import { WorkspaceService } from './workspace.service';

const API_BASE_URL = 'http://localhost:3000';

export class ProjectService {
  private static async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = localStorage.getItem('token');
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(url, config);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Error en la petición');
    }
    
    return response.json();
  }

  static async getProjectsByWorkspace(workspaceId: string): Promise<Project[]> {
    console.log('🌐 ProjectService: Delegando a WorkspaceService para obtener proyectos');
    return WorkspaceService.getWorkspaceProjects(workspaceId);
  }

  static async getProjectById(projectId: string): Promise<Project> {
    return this.request<Project>(`/projects/${projectId}`);
  }


  static async updateProject(
    projectId: string,
    data: {
      name?: string;
      description?: string;
      type?: string;
    }
  ): Promise<Project> {
    return this.request<Project>(`/projects/${projectId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  static async deleteProject(projectId: string): Promise<void> {
    return this.request<void>(`/projects/${projectId}`, {
      method: 'DELETE',
    });
  }

  static async getProjectDiagram(projectId: string): Promise<any> {
    return this.request<any>(`/projects/${projectId}/diagram`);
  }

  static async saveProjectDiagram(
    projectId: string,
    diagram: any
  ): Promise<void> {
    return this.request<void>(`/projects/${projectId}/diagram`, {
      method: 'PUT',
      body: JSON.stringify({ diagram }),
    });
  }

  static async createProject(data: {
    name: string;
    description: string;
    type: string;
    organizationId: number;
  }): Promise<Project> {
    // Solo enviar los campos que acepta el backend
    const backendData = {
      name: data.name,
      organizationId: data.organizationId
    };
    
    const response = await this.request<ApiResponse<Project>>('/projects', {
      method: 'POST',
      body: JSON.stringify(backendData),
    });
    
    const project = extractData(response);
    return project;
  }
}
