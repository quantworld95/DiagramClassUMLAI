import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { ProjectTable } from '../../components/projects/ProjectTable';
import { CreateProjectModal } from '../../components/modals/CreateProjectModal';
import { useProjects } from '../../hooks/useProjects';
import { TokenDebug } from '../../components/debug/TokenDebug';

export const Workspace: React.FC = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const navigate = useNavigate();
  const [searchParams] = useState(() => new URLSearchParams(window.location.search));
  
  if (!workspaceId) {
    return <div>Error: Workspace ID no encontrado</div>;
  }

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [workspaceName] = useState(searchParams.get('name') || 'Mi Workspace');
  
  const { 
    projects, 
    isLoading, 
    error, 
    createProject, 
    deleteProject 
  } = useProjects(workspaceId);

  // El nombre del workspace ya viene en la URL

  // Log para verificar el estado de proyectos
  console.log('📊 Estado actual de proyectos:', projects);

  const handleCreateProject = () => {
    setIsCreateModalOpen(true);
  };

  const handleCreateProjectSubmit = async (data: { name: string; description: string; type: string; organizationId: number }) => {
    try {
      console.log('🚀 Iniciando creación de proyecto:', data);
      const newProject = await createProject(data);
      console.log('✅ Proyecto creado exitosamente:', newProject);
      setIsCreateModalOpen(false);
    } catch (error) {
      console.error('❌ Error al crear proyecto:', error);
    }
  };

  const handleEditProject = (projectId: string) => {
    console.log('✏️ Editando proyecto:', projectId);
    // TODO: Implementar edición de proyecto
  };

  const handleDeleteProject = async (projectId: string) => {
    try {
      console.log('🗑️ Eliminando proyecto:', projectId);
      await deleteProject(projectId);
      console.log('✅ Proyecto eliminado exitosamente');
    } catch (error) {
      console.error('❌ Error al eliminar proyecto:', error);
    }
  };

  const handleOpenProject = (projectId: string) => {
    console.log('👁️ Abriendo proyecto:', projectId);
    navigate(`/editor/${projectId}`);
  };

  return (
    <Layout>
      {/* Debug Token - Solo en desarrollo */}
      {import.meta.env.DEV && <TokenDebug />}
      
      <div style={{
        padding: '2rem',
        minHeight: '100vh'
      }}>
        {/* Breadcrumb */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          marginBottom: '1rem',
          fontSize: '0.875rem',
          color: '#6B7280'
        }}>
          <button
            onClick={() => window.location.href = '/dashboard'}
            style={{
              backgroundColor: 'transparent',
              border: 'none',
              color: '#6B7280',
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            Dashboard
          </button>
          <span>›</span>
          <span>{workspaceName}</span>
        </div>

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
              margin: 0
            }}>
              {workspaceName}
            </h1>
            <p style={{
              fontSize: '1rem',
              color: '#6B7280',
              margin: '0.25rem 0 0 0'
            }}>
              {projects.length} proyectos en este workspace
            </p>
          </div>
          <button
            onClick={handleCreateProject}
            style={{
              backgroundColor: '#111827',
              color: 'white',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              fontWeight: '500',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#374151'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#111827'}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: '1.25rem', height: '1.25rem' }}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Crear Proyecto
          </button>
        </div>

        {/* Tabla de proyectos */}
        {isLoading ? (
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '3rem',
            color: '#6B7280'
          }}>
            Cargando proyectos...
          </div>
        ) : error ? (
          <div style={{
            backgroundColor: '#FEF2F2',
            border: '1px solid #FECACA',
            borderRadius: '0.5rem',
            padding: '1rem',
            color: '#DC2626'
          }}>
            Error: {error}
          </div>
        ) : (
          <ProjectTable
            projects={projects}
            onEdit={handleEditProject}
            onDelete={handleDeleteProject}
            onOpen={handleOpenProject}
          />
        )}
      </div>

      {/* Modal de crear proyecto */}
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          console.log('❌ Modal cerrado');
          setIsCreateModalOpen(false);
        }}
        onSubmit={handleCreateProjectSubmit}
        organizationId={parseInt(workspaceId)}
      />
    </Layout>
  );
};
