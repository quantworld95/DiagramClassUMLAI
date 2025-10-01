import React, { useState } from 'react';

interface AIAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (prompt: string) => Promise<void>;
  isLoading: boolean;
  error?: string | null;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({
  isOpen,
  onClose,
  onGenerate,
  isLoading,
  error,
}) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && !isLoading) {
      try {
        await onGenerate(prompt.trim());
        setPrompt(''); // Limpiar el prompt después de generar exitosamente
      } catch (error) {
        console.error('Error en AIAssistant:', error);
      }
    }
  };

  const handleClose = () => {
    setPrompt('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="ai-modal-overlay">
      <div className="ai-modal">
        {/* Header */}
        <div className="ai-modal-header">
          <h3 className="ai-modal-title">
            ✨ Asistente IA
          </h3>
          <button
            onClick={handleClose}
            className="ai-modal-close"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="ai-modal-body">
          <p className="ai-modal-description">
            Describe el diagrama UML que quieres generar en lenguaje natural:
          </p>
          
          {error && (
            <div className="ai-modal-error">
              <p>❌ Error: {error}</p>
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ejemplo: 'Crear un diagrama de clases para un sistema de ventas con Cliente, Producto, Venta y DetalleVenta'"
              className="ai-modal-textarea"
              disabled={isLoading}
            />
            
            <div className="ai-modal-actions">
              <button
                type="button"
                onClick={handleClose}
                className="ai-modal-cancel"
                disabled={isLoading}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!prompt.trim() || isLoading}
                className={`ai-modal-submit ${!prompt.trim() || isLoading ? 'disabled' : ''}`}
              >
                {isLoading ? 'Generando...' : 'Generar Diagrama'}
              </button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="ai-modal-footer">
          <p className="ai-modal-tip">
            💡 Tip: Sé específico sobre las clases, atributos y relaciones que necesitas
          </p>
        </div>
      </div>
    </div>
  );
};
