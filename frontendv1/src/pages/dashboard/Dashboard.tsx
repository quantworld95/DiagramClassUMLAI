import React, { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { WorkspaceCard } from '../../components/workspaces/WorkspaceCard';
import { CreateWorkspaceModal } from '../../components/modals/CreateWorkspaceModal';
import { useWorkspaces } from '../../hooks/useWorkspaces';
import { TokenDebug } from '../../components/debug/TokenDebug';

export const Dashboard: React.FC = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { 
    workspaces, 
    isLoading, 
    error, 
    createWorkspace, 
    deleteWorkspace 
  } = useWorkspaces();

  // Log para verificar el estado de workspaces
  console.log('📊 Estado actual de workspaces:', workspaces);

  const handleCreateWorkspace = () => {
    setIsCreateModalOpen(true);
  };

  const handleCreateWorkspaceSubmit = async (data: { name: string; description: string }) => {
    try {
      console.log('🚀 Iniciando creación de workspace:', data);
      const newWorkspace = await createWorkspace(data);
      console.log('✅ Workspace creado exitosamente:', newWorkspace);
      setIsCreateModalOpen(false);
    } catch (error) {
      console.error('❌ Error al crear workspace:', error);
    }
  };

  const handleWorkspaceClick = (workspace: any) => {
    console.log('Click en workspace:', workspace);
    // Navegar a vista del workspace con sus proyectos
    window.location.href = `/workspace/${workspace.id}?name=${encodeURIComponent(workspace.name)}`;
  };

  return (
    <Layout>
      {/* Debug Token - Solo en desarrollo */}
      {process.env.NODE_ENV === 'development' && <TokenDebug />}
      
      <div style={{
        padding: '2rem',
        minHeight: '100vh'
      }}>
        {/* Header de la página */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem'
        }}>
          <div>
            <h1 style={{
              fontSize: '2rem',
              fontWeight: 'bold',
              color: '#111827',
              margin: 0,
              marginBottom: '0.5rem'
            }}>
              WORKSPACE
            </h1>
            <p style={{
              fontSize: '1rem',
              color: '#6B7280',
              margin: 0
            }}>
              {workspaces.length} workspaces
            </p>
          </div>
          
          <button
            onClick={handleCreateWorkspace}
            style={{
              backgroundColor: '#111827',
              color: 'white',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              fontWeight: '500',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#374151';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#111827';
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Crear Workspace
          </button>
        </div>

        {/* Grid de tarjetas de workspaces */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: '1.5rem'
        }}>
          {                    workspaces.map((workspace) => (
                      <WorkspaceCard
                        key={workspace.id}
                        workspace={workspace}
                        onClick={handleWorkspaceClick}
                      />
                    ))}
        </div>
      </div>

      {/* Modal de crear workspace */}
      <CreateWorkspaceModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          console.log('❌ Modal cerrado');
          setIsCreateModalOpen(false);
        }}
        onSubmit={handleCreateWorkspaceSubmit}
      />
    </Layout>
  );
};