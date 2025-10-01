import React from 'react';
import type { Project } from '../../types/project.types';

interface ProjectTableProps {
  projects: Project[];
  onEdit: (projectId: string) => void;
  onDelete: (projectId: string) => void;
  onOpen: (projectId: string) => void;
}

export const ProjectTable: React.FC<ProjectTableProps> = ({
  projects,
  onEdit,
  onDelete,
  onOpen,
}) => {
  const getStatusColor = (status: string | undefined) => {
    if (!status) return '#6B7280'; // Gris por defecto si no hay status
    
    switch (status.toLowerCase()) {
      case 'activo':
        return '#10B981'; // Verde
      case 'borrador':
        return '#F59E0B'; // Amarillo
      case 'completado':
        return '#6B7280'; // Gris
      default:
        return '#6B7280';
    }
  };

  const getStatusText = (status: string | undefined) => {
    return status || 'Sin estado'; // Texto por defecto si no hay status
  };

  const getProjectIcon = () => {
    // Por ahora usamos un icono por defecto
    return '📋'; // Icono por defecto
  };

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '0.5rem',
      border: '1px solid #E5E7EB',
      overflow: 'hidden'
    }}>
      {/* Header de la tabla */}
      <div style={{
        backgroundColor: '#F9FAFB',
        padding: '1rem',
        borderBottom: '1px solid #E5E7EB',
        display: 'grid',
        gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr 1fr',
        gap: '1rem',
        fontWeight: '600',
        fontSize: '0.875rem',
        color: '#374151'
      }}>
        <div>Nombre del Proyecto</div>
        <div>Estado</div>
        <div>Miembros</div>
        <div>Fecha</div>
        <div>Descripción</div>
        <div>Acciones</div>
      </div>

      {/* Filas de proyectos */}
      {projects.length === 0 ? (
        <div style={{
          padding: '2rem',
          textAlign: 'center',
          color: '#6B7280'
        }}>
          No hay proyectos en este workspace
        </div>
      ) : (
        projects.map((project) => (
          <div
            key={project.id}
            style={{
              padding: '1rem',
              borderBottom: '1px solid #F3F4F6',
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr 1fr 2fr 1fr',
              gap: '1rem',
              alignItems: 'center',
              fontSize: '0.875rem',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
          >
            {/* Nombre del Proyecto */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.25rem' }}>
                {getProjectIcon()}
              </span>
              <div>
                <div style={{ fontWeight: '500', color: '#111827' }}>
                  {project.name}
                </div>
              </div>
            </div>

            {/* Estado */}
            <div>
              <span style={{
                backgroundColor: getStatusColor(project.status),
                color: 'white',
                padding: '0.25rem 0.5rem',
                borderRadius: '0.375rem',
                fontSize: '0.75rem',
                fontWeight: '500'
              }}>
                {getStatusText(project.status)}
              </span>
            </div>

            {/* Miembros */}
            <div style={{ color: '#6B7280' }}>
              {project.membersCount}
            </div>

            {/* Fecha */}
            <div style={{ color: '#6B7280' }}>
              {new Date(project.createdAt).toLocaleDateString('es-ES')}
            </div>

            {/* Descripción */}
            <div style={{ color: '#6B7280', fontSize: '0.8rem' }}>
              {project.description || 'Sin descripción'}
            </div>

            {/* Acciones */}
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => onEdit(project.id)}
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#EF4444',
                  cursor: 'pointer',
                  padding: '0.25rem',
                  borderRadius: '0.25rem',
                  fontSize: '1rem'
                }}
                title="Editar proyecto"
              >
                ✏️
              </button>
              
              <button
                onClick={() => onDelete(project.id)}
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#6B7280',
                  cursor: 'pointer',
                  padding: '0.25rem',
                  borderRadius: '0.25rem',
                  fontSize: '1rem'
                }}
                title="Eliminar proyecto"
              >
                🗑️
              </button>
              
              <button
                onClick={() => onOpen(project.id)}
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#8B5CF6',
                  cursor: 'pointer',
                  padding: '0.25rem',
                  borderRadius: '0.25rem',
                  fontSize: '1rem'
                }}
                title="Abrir proyecto"
              >
                👁️
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};
