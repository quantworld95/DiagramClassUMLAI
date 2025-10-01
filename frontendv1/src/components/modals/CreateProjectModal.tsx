import React, { useState } from 'react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; description: string; type: string; organizationId: number }) => void;
  organizationId: number;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  organizationId,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'class' // Por defecto: diagrama de clases
  });
  const [errors, setErrors] = useState<{ name?: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('📝 Modal Proyecto: Formulario enviado con datos:', formData);
    
    // Validación
    const newErrors: { name?: string } = {};
    if (!formData.name.trim()) {
      newErrors.name = 'El nombre del proyecto es requerido';
    }
    
    if (Object.keys(newErrors).length > 0) {
      console.log('❌ Modal Proyecto: Errores de validación:', newErrors);
      setErrors(newErrors);
      return;
    }
    
    console.log('✅ Modal Proyecto: Enviando datos al padre:', { ...formData, organizationId });
    onSubmit({ ...formData, organizationId });
    setFormData({ name: '', description: '', type: 'class' });
    setErrors({});
  };

  const handleClose = () => {
    setFormData({ name: '', description: '', type: 'class' });
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 50
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '0.75rem',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        width: '100%',
        maxWidth: '500px',
        padding: '2rem',
        position: 'relative'
      }}>
        <button
          onClick={handleClose}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            backgroundColor: 'transparent',
            border: 'none',
            fontSize: '1.5rem',
            cursor: 'pointer',
            color: '#6B7280'
          }}
        >
          &times;
        </button>

        <h2 style={{
          fontSize: '1.5rem',
          fontWeight: 'bold',
          color: '#111827',
          marginBottom: '0.5rem',
          margin: 0
        }}>
          Crear nuevo proyecto
        </h2>
        <p style={{
          fontSize: '0.875rem',
          color: '#6B7280',
          marginBottom: '1.5rem'
        }}>
          Crea un nuevo proyecto para organizar tus diagramas UML. Podrás invitar colaboradores más tarde.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Input
            label="Nombre del proyecto *"
            placeholder="Ej. Diagrama de Clases del Sistema"
            value={formData.name}
            onChange={(value) => setFormData({ ...formData, name: value })}
            error={errors.name}
            id="project-name"
          />
          
          <div style={{ marginBottom: '1rem' }}>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '0.5rem'
            }}>
              Tipo de diagrama
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #D1D5DB',
                borderRadius: '0.5rem',
                fontSize: '0.875rem',
                backgroundColor: 'white',
                color: '#111827',
                cursor: 'pointer',
                outline: 'none',
                transition: 'border-color 0.2s, box-shadow 0.2s',
                appearance: 'none',
                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none'%3e%3cpath d='M7 7l3-3 3 3m0 6l-3 3-3-3' stroke='%236B7280' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3e%3c/svg%3e")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 0.75rem center',
                backgroundSize: '1.5rem 1.5rem'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#6B7280';
                e.target.style.boxShadow = '0 0 0 3px rgba(107, 114, 128, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#D1D5DB';
                e.target.style.boxShadow = 'none';
              }}
            >
              <option value="class">📊 Diagrama de Clases</option>
              <option value="sequence">📈 Diagrama de Secuencia</option>
              <option value="component">🧩 Diagrama de Componentes</option>
              <option value="usecase">🎯 Diagrama de Casos de Uso</option>
              <option value="activity">⚡ Diagrama de Actividad</option>
            </select>
          </div>
          
          <Input
            label="Descripción (opcional)"
            type="textarea"
            placeholder="Describe brevemente el propósito de este proyecto..."
            value={formData.description}
            onChange={(value) => setFormData({ ...formData, description: value })}
            rows={3}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <Button type="button" variant="outline" onClick={handleClose} className="cancel-button">
              Cancelar
            </Button>
            <Button type="submit" variant="primary" className="create-button">
              Crear proyecto
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
