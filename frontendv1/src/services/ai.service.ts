export interface GenerateDiagramDto {
  projectId: number;
  prompt: string;
}

export interface AIResponseDto {
  success: boolean;
  mermaidCode: string;
  prompt: string;
  metadata: {
    generatedAt: string;
    model: string;
    tokensUsed?: number;
    cacheHit: boolean;
  };
  diagram?: {
    id: number;
    title: string;
    type: string;
  };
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

  /**
   * Generar diagrama UML con IA desde audio
   */
  static async generateDiagramFromAudio(projectId: number, audioBlob: Blob): Promise<AIResponseDto> {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');
    formData.append('projectId', projectId.toString());

    const token = localStorage.getItem('token');
    
    const response = await fetch(`${this.API_BASE_URL}/ai/generate-diagram-from-audio`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
    }

    return response.json();
  }
}
