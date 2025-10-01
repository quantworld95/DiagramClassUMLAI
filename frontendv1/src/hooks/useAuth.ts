import { useState, useEffect, useCallback } from 'react';
import { AuthService } from '../services/auth.service';
import type { User, LoginDto, RegisterDto } from '../types/auth.types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export const useAuth = () => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  // Inicializar estado de autenticación
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (AuthService.isAuthenticated()) {
          const user = await AuthService.getCurrentUser();
          setState({
            user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } else {
          setState(prev => ({
            ...prev,
            isLoading: false,
          }));
        }
      } catch (error) {
        setState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: 'Error al verificar autenticación',
        });
      }
    };

    initAuth();
  }, []);

  const login = useCallback(async (credentials: LoginDto) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      console.log('🔐 useAuth: Iniciando login con credenciales:', credentials);
      const response = await AuthService.login(credentials);
      console.log('✅ useAuth: Login exitoso, respuesta:', response);
      
      // Guardar token y usuario
      localStorage.setItem('token', response.access_token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      // Verificar que se guardó correctamente
      const savedToken = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');
      console.log('💾 useAuth: Token guardado:', savedToken ? 'Sí' : 'No');
      console.log('💾 useAuth: Token valor:', savedToken ? savedToken.substring(0, 30) + '...' : 'No');
      console.log('💾 useAuth: Usuario guardado:', savedUser ? 'Sí' : 'No');
      
      setState({
        user: response.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
      
      return response;
    } catch (error) {
      console.error('❌ useAuth: Error en login:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error al iniciar sesión';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      throw error;
    }
  }, []);

  const register = useCallback(async (userData: RegisterDto) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const response = await AuthService.register(userData);
      
      // Guardar token y usuario
      localStorage.setItem('token', response.access_token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      setState({
        user: response.user,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
      
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al registrarse';
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await AuthService.logout();
    } finally {
      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  }, []);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    login,
    register,
    logout,
    clearError,
  };
};
