import React, { useState, useEffect } from 'react';

export const TokenDebug: React.FC = () => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const updateToken = () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      
      setToken(storedToken);
      try {
        // Verificar que storedUser no sea null, undefined, o string "undefined"
        if (storedUser && storedUser !== 'undefined' && storedUser !== 'null') {
          setUser(JSON.parse(storedUser));
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Error parsing user from localStorage:', error);
        setUser(null);
      }
    };

    // Actualizar al montar
    updateToken();

    // Escuchar cambios en localStorage
    const handleStorageChange = () => updateToken();
    window.addEventListener('storage', handleStorageChange);

    // Actualizar cada segundo para cambios locales
    const interval = setInterval(updateToken, 1000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const clearToken = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // Limpiar también valores "undefined"
    localStorage.removeItem('mock-workspaces');
    setToken(null);
    setUser(null);
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      left: '20px',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      color: 'white',
      padding: '1rem',
      borderRadius: '0.5rem',
      fontSize: '0.875rem',
      zIndex: 1000,
      maxWidth: '350px',
      minWidth: '280px'
    }}>
      <h3 style={{ margin: '0 0 0.75rem 0', fontSize: '1rem', color: '#10B981' }}>🔍 Debug API Real</h3>
      
      <div style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <strong>Token:</strong> 
        <span style={{ 
          color: token ? '#10B981' : '#EF4444',
          fontWeight: 'bold'
        }}>
          {token ? '✅ Presente' : '❌ Ausente'}
        </span>
      </div>
      
      {token && (
        <div style={{ marginBottom: '0.5rem' }}>
          <strong>Token Value:</strong> 
          <div style={{ 
            backgroundColor: 'rgba(255,255,255,0.1)', 
            padding: '0.25rem', 
            borderRadius: '0.25rem',
            marginTop: '0.25rem',
            wordBreak: 'break-all',
            fontSize: '0.75rem'
          }}>
            {token}
          </div>
        </div>
      )}
      
      {user && (
        <div style={{ marginBottom: '0.75rem', fontSize: '0.8rem' }}>
          <strong>Usuario:</strong> {user.name}
          <br />
          <span style={{ color: '#9CA3AF' }}>{user.email}</span>
        </div>
      )}
      
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button
          onClick={clearToken}
          style={{
            backgroundColor: '#DC2626',
            color: 'white',
            border: 'none',
            padding: '0.375rem 0.75rem',
            borderRadius: '0.375rem',
            fontSize: '0.75rem',
            cursor: 'pointer',
            fontWeight: '500',
            transition: 'background-color 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#B91C1C'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#DC2626'}
        >
          🧹 Limpiar Token
        </button>
        
        <button
          onClick={() => {
            // Limpiar valores específicos que pueden causar problemas
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            localStorage.removeItem('mock-workspaces');
            // Recargar para aplicar cambios
            window.location.reload();
          }}
          style={{
            backgroundColor: '#7C3AED',
            color: 'white',
            border: 'none',
            padding: '0.375rem 0.75rem',
            borderRadius: '0.375rem',
            fontSize: '0.75rem',
            cursor: 'pointer',
            fontWeight: '500',
            transition: 'background-color 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6D28D9'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7C3AED'}
        >
          🔄 Limpiar Todo
        </button>
      </div>
    </div>
  );
};
