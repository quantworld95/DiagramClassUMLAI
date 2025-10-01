import type { Workspace } from '../types/workspace.types';
import type { ApiResponse } from '../types/api.types';
import { extractData } from '../types/api.types';

const API_BASE_URL = 'http://localhost:3000';

export class WorkspaceService {
  private static async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = localStorage.getItem('token');
    
    // Verificar si hay token mock y limpiarlo
    if (token && token.includes('mock-token')) {
      console.log('🧹 WorkspaceService: Token mock detectado, limpiando...');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      throw new Error('Token mock detectado, por favor inicia sesión nuevamente');
    }
    
            // Log para verificar el token
            console.log('🔑 Token encontrado:', token ? 'Sí' : 'No');
            if (token) {
              console.log('🔑 Token valor:', token.substring(0, 30) + '...');
            }
            console.log('🌐 URL:', url);
            
            const config: RequestInit = {
              headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
                ...options.headers,
              },
              ...options,
            };

            // Log para verificar los headers
            console.log('📤 Headers enviados:', config.headers);
            console.log('📤 Authorization header:', config.headers?.Authorization);

    const response = await fetch(url, config);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Error en la petición');
    }
    
    return response.json();
  }

  static async getWorkspaces(): Promise<Workspace[]> {
    console.log('🌐 WorkspaceService: Solicitando organizations desde API');
    
    // Limpiar localStorage de mocks anteriores
    localStorage.removeItem('mock-workspaces');
    
    const response = await this.request<ApiResponse<Workspace[]>>('/organizations');
    console.log('✅ WorkspaceService: Organizations recibidas:', response);
    
    // Extraer los datos usando el helper
    const workspaces = extractData(response);
    console.log('✅ WorkspaceService: Datos extraídos:', workspaces);
    return workspaces;
  }

  static async getWorkspaceById(id: string): Promise<Workspace> {
    const response = await this.request<ApiResponse<Workspace>>(`/organizations/${id}`);
    console.log('✅ WorkspaceService: Workspace recibido:', response);
    
    // Extraer los datos usando el helper
    const workspace = extractData(response);
    console.log('✅ WorkspaceService: Datos extraídos:', workspace);
    return workspace;
  }

  static async createWorkspace(data: {
    name: string;
    description?: string;
  }): Promise<Workspace> {
    console.log('🏗️ WorkspaceService: Creando organization con datos:', data);
    
    const response = await this.request<ApiResponse<Workspace>>('/organizations', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    
    console.log('✅ WorkspaceService: Organization creada:', response);
    
    // Extraer los datos usando el helper
    const workspace = extractData(response);
    console.log('✅ WorkspaceService: Datos extraídos:', workspace);
    return workspace;
  }

  static async updateWorkspace(
    id: string,
    data: {
      name?: string;
      description?: string;
    }
  ): Promise<Workspace> {
    return this.request<Workspace>(`/organizations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  static async deleteWorkspace(id: string): Promise<void> {
    console.log('🗑️ WorkspaceService: Eliminando organization:', id);
    return this.request<void>(`/organizations/${id}`, {
      method: 'DELETE',
    });
  }

  static async addMemberToWorkspace(
    workspaceId: string,
    userId: string
  ): Promise<void> {
    return this.request<void>(`/workspaces/${workspaceId}/members`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  }

  static async removeMemberFromWorkspace(
    workspaceId: string,
    userId: string
  ): Promise<void> {
    return this.request<void>(`/organizations/${workspaceId}/members/${userId}`, {
      method: 'DELETE',
    });
  }

  static async getWorkspaceProjects(workspaceId: string): Promise<any[]> {
    console.log('🌐 WorkspaceService: Solicitando proyectos del workspace:', workspaceId);
    
    const response = await this.request<ApiResponse<any[]>>(`/organizations/${workspaceId}/projects`);
    console.log('✅ WorkspaceService: Proyectos del workspace recibidos:', response);
    
    // Extraer los datos usando el helper
    const projects = extractData(response);
    console.log('✅ WorkspaceService: Datos extraídos:', projects);
    return projects;
  }

}
