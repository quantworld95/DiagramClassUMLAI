import React, { useState } from 'react';
import { RegisterForm } from '../../components/forms/RegisterForm';

interface RegisterDto {
  email: string;
  password: string;
  name: string;
}

export const Register: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const handleRegister = async (data: RegisterDto) => {
    setIsLoading(true);
    setError('');
    
    try {
      // TODO: Integrar con API del backend
      console.log('Register data:', data);
      
      // Simulación de registro
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Redirigir al dashboard
      // navigate('/dashboard');
    } catch (err) {
      setError('Error al crear la cuenta');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'white',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '28rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem'
      }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div style={{
              width: '4rem',
              height: '4rem',
              backgroundColor: '#111827',
              borderRadius: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <span style={{
                color: 'white',
                fontWeight: 'bold',
                fontSize: '1.5rem'
              }}>U</span>
            </div>
          </div>
          <div>
            <h1 style={{
              fontSize: '2.25rem',
              fontWeight: 'bold',
              color: '#111827',
              marginBottom: '0.5rem',
              margin: 0
            }}>UMLAI</h1>
            <p style={{
              color: '#6B7280',
              margin: 0
            }}>Gestión de proyectos y colaboradores</p>
          </div>
        </div>

        {/* Form Section */}
        <div style={{
          backgroundColor: 'white',
          border: '1px solid #E5E7EB',
          borderRadius: '0.75rem',
          padding: '2rem',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)'
        }}>
          <RegisterForm
            onSubmit={handleRegister}
            isLoading={isLoading}
            error={error}
          />
        </div>
      </div>
    </div>
  );
};