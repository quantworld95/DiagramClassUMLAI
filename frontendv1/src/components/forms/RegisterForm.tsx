import React, { useState } from 'react';

interface RegisterDto {
  email: string;
  password: string;
  name: string;
}

interface RegisterFormProps {
  onSubmit: (data: RegisterDto) => void;
  isLoading?: boolean;
  error?: string;
}

export const RegisterForm: React.FC<RegisterFormProps> = ({
  onSubmit,
  isLoading = false,
  error,
}) => {
  const [formData, setFormData] = useState<RegisterDto>({
    name: '',
    email: '',
    password: '',
  });

  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Partial<RegisterDto & { confirmPassword: string }>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validación básica
    const newErrors: Partial<RegisterDto & { confirmPassword: string }> = {};
    if (!formData.name) newErrors.name = 'El nombre es requerido';
    if (!formData.email) newErrors.email = 'El email es requerido';
    if (!formData.password) newErrors.password = 'La contraseña es requerida';
    if (formData.password.length < 6) newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    if (!confirmPassword) newErrors.confirmPassword = 'Confirma tu contraseña';
    if (formData.password !== confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    setErrors({});
    onSubmit(formData);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h2 style={{
          fontSize: '1.5rem',
          fontWeight: 'bold',
          color: '#111827',
          marginBottom: '0.5rem',
          margin: 0
        }}>
          Crear Cuenta
        </h2>
        <p style={{
          color: '#6B7280',
          margin: 0
        }}>
          Completa el formulario para crear tu cuenta
        </p>
      </div>

      {error && (
        <div style={{
          backgroundColor: '#FEF2F2',
          border: '1px solid #FECACA',
          borderRadius: '0.5rem',
          padding: '0.75rem'
        }}>
          <p style={{
            fontSize: '0.875rem',
            color: '#DC2626',
            margin: 0
          }}>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <label style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '500',
            color: '#374151'
          }}>Nombre completo</label>
          <input
            type="text"
            placeholder="Juan Pérez"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            style={{
              width: '100%',
              padding: '0.5rem 0.75rem',
              border: errors.name ? '1px solid #F87171' : '1px solid #D1D5DB',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              outline: 'none',
              transition: 'border-color 0.2s'
            }}
            onFocus={(e) => e.target.style.borderColor = '#6B7280'}
            onBlur={(e) => e.target.style.borderColor = errors.name ? '#F87171' : '#D1D5DB'}
          />
          {errors.name && (
            <p style={{
              fontSize: '0.875rem',
              color: '#DC2626',
              margin: 0
            }}>{errors.name}</p>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <label style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '500',
            color: '#374151'
          }}>Email</label>
          <input
            type="email"
            placeholder="tu@email.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            style={{
              width: '100%',
              padding: '0.5rem 0.75rem',
              border: errors.email ? '1px solid #F87171' : '1px solid #D1D5DB',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              outline: 'none',
              transition: 'border-color 0.2s'
            }}
            onFocus={(e) => e.target.style.borderColor = '#6B7280'}
            onBlur={(e) => e.target.style.borderColor = errors.email ? '#F87171' : '#D1D5DB'}
          />
          {errors.email && (
            <p style={{
              fontSize: '0.875rem',
              color: '#DC2626',
              margin: 0
            }}>{errors.email}</p>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <label style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '500',
            color: '#374151'
          }}>Contraseña</label>
          <input
            type="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            style={{
              width: '100%',
              padding: '0.5rem 0.75rem',
              border: errors.password ? '1px solid #F87171' : '1px solid #D1D5DB',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              outline: 'none',
              transition: 'border-color 0.2s'
            }}
            onFocus={(e) => e.target.style.borderColor = '#6B7280'}
            onBlur={(e) => e.target.style.borderColor = errors.password ? '#F87171' : '#D1D5DB'}
          />
          {errors.password && (
            <p style={{
              fontSize: '0.875rem',
              color: '#DC2626',
              margin: 0
            }}>{errors.password}</p>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <label style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '500',
            color: '#374151'
          }}>Confirmar contraseña</label>
          <input
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            style={{
              width: '100%',
              padding: '0.5rem 0.75rem',
              border: errors.confirmPassword ? '1px solid #F87171' : '1px solid #D1D5DB',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              outline: 'none',
              transition: 'border-color 0.2s'
            }}
            onFocus={(e) => e.target.style.borderColor = '#6B7280'}
            onBlur={(e) => e.target.style.borderColor = errors.confirmPassword ? '#F87171' : '#D1D5DB'}
          />
          {errors.confirmPassword && (
            <p style={{
              fontSize: '0.875rem',
              color: '#DC2626',
              margin: 0
            }}>{errors.confirmPassword}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          onClick={() => handleSubmit({} as React.FormEvent)}
          style={{
            width: '100%',
            backgroundColor: '#111827',
            color: 'white',
            padding: '0.5rem 1rem',
            borderRadius: '0.5rem',
            fontSize: '1rem',
            fontWeight: '500',
            border: 'none',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            opacity: isLoading ? 0.5 : 1,
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            if (!isLoading) {
              e.currentTarget.style.backgroundColor = '#374151';
            }
          }}
          onMouseLeave={(e) => {
            if (!isLoading) {
              e.currentTarget.style.backgroundColor = '#111827';
            }
          }}
        >
          {isLoading ? 'Creando cuenta...' : 'Crear Cuenta'}
        </button>
      </form>

      <div style={{ textAlign: 'center' }}>
        <p style={{
          fontSize: '0.875rem',
          color: '#6B7280',
          margin: 0
        }}>
          ¿Ya tienes cuenta?{' '}
          <a href="/login" style={{
            fontWeight: '500',
            color: '#9333EA',
            textDecoration: 'underline'
          }}>
            Inicia sesión
          </a>
        </p>
      </div>
    </div>
  );
};