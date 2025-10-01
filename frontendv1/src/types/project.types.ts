// DTOs para Proyectos - Estilo Dashboard Empresarial Moderno

export interface Project {
  id: number;
  name: string;
  description?: string;
  status?: string;
  createdAt: string;
  updatedAt: string;
  membersCount: number;
  diagramsCount: number;
}

export interface CreateProjectDto {
  name: string;
  organizationId: number;
}

export interface ProjectResponse {
  success: boolean;
  message: string;
  data: Project[];
}

export type ProjectStatus = 'Activo' | 'Borrador' | 'Completado';
