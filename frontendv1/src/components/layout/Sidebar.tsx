import React, { useState } from 'react';

export const Sidebar: React.FC = () => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleLogout = () => {
    // TODO: Implementar logout
    console.log('Logout clicked');
  };

  return (
    <aside style={{
      position: 'fixed',
      left: 0,
      top: 0,
      width: '16rem',
      height: '100vh',
      backgroundColor: 'white',
      borderRight: '1px solid #E5E7EB',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 10
    }}>
      {/* Header del Sidebar */}
      <div style={{
        padding: '1.5rem',
        borderBottom: '1px solid #E5E7EB'
      }}>
        {/* Logo y nombre de empresa */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '1.5rem'
        }}>
          <div style={{
            width: '2.5rem',
            height: '2.5rem',
            backgroundColor: '#111827',
            borderRadius: '0.75rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <span style={{
              color: 'white',
              fontWeight: 'bold',
              fontSize: '1.25rem'
            }}>U</span>
          </div>
          <div>
            <h1 style={{
              fontSize: '1.125rem',
              fontWeight: 'bold',
              color: '#111827',
              margin: 0
            }}>UMLAI</h1>
            <p style={{
              fontSize: '0.875rem',
              color: '#6B7280',
              margin: 0
            }}>Dashboard</p>
          </div>
        </div>

        {/* Información del usuario */}
        <div style={{
          position: 'relative'
        }}>
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem',
              backgroundColor: '#F9FAFB',
              border: '1px solid #E5E7EB',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#F3F4F6';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#F9FAFB';
            }}
          >
            {/* Avatar del usuario */}
            <div style={{
              width: '2rem',
              height: '2rem',
              backgroundColor: '#9333EA',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '0.875rem',
              fontWeight: 'bold'
            }}>
              JP
            </div>
            
            {/* Info del usuario */}
            <div style={{ flex: 1, textAlign: 'left' }}>
              <p style={{
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#111827',
                margin: 0
              }}>Juan Pérez</p>
              <p style={{
                fontSize: '0.75rem',
                color: '#6B7280',
                margin: 0
              }}>juan@email.com</p>
            </div>

            {/* Icono de logout */}
            <div style={{
              width: '1.25rem',
              height: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16,17 21,12 16,7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
            </div>
          </button>

          {/* Menú desplegable del usuario */}
          {isUserMenuOpen && (
            <div style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              backgroundColor: 'white',
              border: '1px solid #E5E7EB',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              marginTop: '0.25rem',
              zIndex: 20
            }}>
              <button
                onClick={handleLogout}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  textAlign: 'left',
                  backgroundColor: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  color: '#DC2626',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#FEF2F2';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16,17 21,12 16,7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Footer del Sidebar */}
      <div style={{
        marginTop: 'auto',
        padding: '1.5rem',
        borderTop: '1px solid #E5E7EB'
      }}>
        <p style={{
          fontSize: '0.75rem',
          color: '#9CA3AF',
          margin: 0,
          textAlign: 'center'
        }}>
          v1.0.0
        </p>
      </div>
    </aside>
  );
};
