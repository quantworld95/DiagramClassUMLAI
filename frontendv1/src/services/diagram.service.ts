// Tipos locales para evitar problemas de importación
export interface DiagramResponseDto {
  id: number;
  projectId: number;
  title: string;
  type: string;
  content?: string;
  createdAt: Date;
  updatedAt: Date;
}

const API_BASE_URL = 'http://localhost:3000';

export class DiagramService {
  private static async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = localStorage.getItem('token');
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
    }

    return response.json();
  }

  /**
   * Obtener todos los diagramas de un proyecto
   */
  static async getDiagramsByProject(projectId: number): Promise<DiagramResponseDto[]> {
    return this.request<DiagramResponseDto[]>(`/diagrams/project/${projectId}`, {
      method: 'GET',
    });
  }

  /**
   * Obtener un diagrama específico por ID
   */
  static async getDiagramById(id: number): Promise<DiagramResponseDto> {
    return this.request<DiagramResponseDto>(`/diagrams/${id}`, {
      method: 'GET',
    });
  }

  /**
   * Actualizar el contenido de un diagrama
   */
  static async updateDiagramContent(
    projectId: number, 
    content: string
  ): Promise<DiagramResponseDto> {
    return this.request<DiagramResponseDto>(`/diagrams/project/${projectId}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    });
  }

  /**
   * Actualizar el título de un diagrama
   */
  static async updateDiagramTitle(
    projectId: number, 
    title: string
  ): Promise<DiagramResponseDto> {
    return this.request<DiagramResponseDto>(`/diagrams/project/${projectId}`, {
      method: 'PUT',
      body: JSON.stringify({ title }),
    });
  }
}
