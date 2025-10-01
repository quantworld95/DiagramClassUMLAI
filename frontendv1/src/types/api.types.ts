// Tipos para manejar las respuestas del backend con ResponseDto

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Helper para extraer datos de la respuesta
export function extractData<T>(response: ApiResponse<T>): T {
  if (!response.success || !response.data) {
    throw new Error(response.error || response.message || 'Error en la respuesta del servidor');
  }
  return response.data;
}
