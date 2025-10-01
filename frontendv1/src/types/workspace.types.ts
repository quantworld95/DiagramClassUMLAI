// DTOs para Workspaces - Estilo Dashboard Empresarial Moderno

export interface Workspace {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
  projectsCount: number;
}

export interface CreateWorkspaceDto {
  name: string;
  description?: string;
}

export interface WorkspaceResponse {
  success: boolean;
  message: string;
  data: Workspace[];
}
