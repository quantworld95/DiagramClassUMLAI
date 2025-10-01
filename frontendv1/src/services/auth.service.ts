import type { LoginDto, RegisterDto, AuthResponse, User } from '../types/auth.types';
import type { ApiResponse } from '../types/api.types';
import { extractData } from '../types/api.types';

const API_BASE_URL = 'http://localhost:3000';

export class AuthService {
  private static async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = localStorage.getItem('token');
    
    // Verificar si hay token mock y limpiarlo
    if (token && token.includes('mock-token')) {
      console.log('🧹 AuthService: Token mock detectado, limpiando...');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      throw new Error('Token mock detectado, por favor inicia sesión nuevamente');
    }
    
    // Log para verificar el token
    console.log('🔑 Auth Token encontrado:', token ? 'Sí' : 'No');
    console.log('🌐 Auth URL:', url);
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    // Log para verificar los headers
    console.log('📤 Auth Headers enviados:', config.headers);

    const response = await fetch(url, config);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Error en la petición');
    }
    
    return response.json();
  }

  static async login(credentials: LoginDto): Promise<AuthResponse> {
    console.log('🔐 AuthService: Iniciando login con credenciales:', credentials);
    
    // Limpiar tokens mock anteriores
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    const response = await this.request<ApiResponse<{
      access_token: string;
      user: {
        id: number;
        email: string;
        name: string;
        isSuperAdmin: boolean;
      };
    }>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    console.log('✅ AuthService: Login exitoso, respuesta recibida:', response);
    
    // Extraer los datos usando el helper
    const data = extractData(response);
    const authResponse: AuthResponse = {
      access_token: data.access_token,
      user: data.user
    };
    
    console.log('✅ AuthService: Datos extraídos:', authResponse);
    return authResponse;
  }

  static async register(userData: RegisterDto): Promise<AuthResponse> {
    console.log('📝 AuthService: Iniciando registro con datos:', userData);
    
    const response = await this.request<ApiResponse<{
      access_token: string;
      user: {
        id: number;
        email: string;
        name: string;
        isSuperAdmin: boolean;
      };
    }>>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    console.log('✅ AuthService: Registro exitoso, respuesta recibida:', response);
    
    // Extraer los datos usando el helper
    const data = extractData(response);
    const authResponse: AuthResponse = {
      access_token: data.access_token,
      user: data.user
    };
    
    console.log('✅ AuthService: Datos extraídos:', authResponse);
    return authResponse;
  }

  static async logout(): Promise<void> {
    try {
      await this.request('/auth/logout', {
        method: 'POST',
      });
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }

  static async getCurrentUser(): Promise<User> {
    console.log('👤 AuthService: Obteniendo usuario actual');
    
    // Verificar si hay token mock y limpiarlo
    const token = localStorage.getItem('token');
    if (token && token.includes('mock-token')) {
      console.log('🧹 AuthService: Limpiando token mock anterior');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      throw new Error('Token mock detectado, por favor inicia sesión nuevamente');
    }
    
    return this.request<User>('/auth/me');
  }

  static async refreshToken(): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/refresh', {
      method: 'POST',
    });
  }

  static isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  static getStoredUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }
}
