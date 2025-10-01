export interface GenerateDiagramDto {
  projectId: number;
  prompt: string;
}

export interface AIResponseDto {
  mermaidCode: string;
  tokensUsed?: number;
  cacheHit?: boolean;
}

export class AIService {
  private static readonly API_BASE_URL = 'http://localhost:3000';

  private static async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = localStorage.getItem('token');
    
    const response = await fetch(`${this.API_BASE_URL}${endpoint}`, {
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
   * Generar diagrama UML con IA desde descripción en lenguaje natural
   */
  static async generateDiagram(projectId: number, prompt: string): Promise<AIResponseDto> {
    const dto: GenerateDiagramDto = {
      projectId,
      prompt,
    };

    return this.request<AIResponseDto>('/ai/generate-diagram', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
    });
  }
}
