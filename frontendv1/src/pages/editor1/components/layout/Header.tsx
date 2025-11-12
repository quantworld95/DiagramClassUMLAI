import React, { useState, useRef } from 'react';
import { Menu, Download, Play, Save, Check, X, Upload } from 'lucide-react';
import { useDiagramContext } from '../../context/DiagramContext';

interface HeaderProps {
  projectId: string;
  onExport: () => void;
  onGenerate: () => void;
}

/**
 * Header del Editor1
 * Menú hamburguesa, título del proyecto y botones de acción
 */
const Header: React.FC<HeaderProps> = ({ projectId, onExport, onGenerate }) => {
  const { saveDiagram, importDiagramFromJSON } = useDiagramContext();
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = async () => {
    if (!projectId || projectId === '0') {
      alert('No hay un proyecto seleccionado');
      return;
    }

    setIsSaving(true);
    setSaveStatus('idle');
    
    try {
      await saveDiagram(parseInt(projectId));
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 2000); // Mostrar éxito por 2 segundos
    } catch (error) {
      console.error('Error al guardar:', error);
      setSaveStatus('error');
      alert('Error al guardar el diagrama. Ver consola para más detalles.');
      setTimeout(() => setSaveStatus('idle'), 3000); // Mostrar error por 3 segundos
    } finally {
      setIsSaving(false);
    }
  };

  const handleUploadJSON = () => {
    // Abrir el selector de archivos
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Verificar que sea un archivo JSON
    if (!file.name.endsWith('.json') && !file.type.includes('json')) {
      alert('Por favor, selecciona un archivo JSON válido');
      return;
    }

    // Leer el archivo
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const jsonString = e.target?.result as string;
        if (!jsonString) {
          throw new Error('El archivo está vacío');
        }

        // Importar el diagrama desde el JSON
        importDiagramFromJSON(jsonString);
        
        alert('✅ Diagrama cargado exitosamente desde el archivo JSON');
      } catch (error) {
        console.error('Error al cargar JSON:', error);
        alert(`❌ Error al cargar el diagrama: ${error instanceof Error ? error.message : 'Formato inválido'}`);
      }
    };

    reader.onerror = () => {
      alert('❌ Error al leer el archivo');
    };

    reader.readAsText(file);

    // Limpiar el input para permitir cargar el mismo archivo otra vez
    event.target.value = '';
  };

  const getSaveButtonContent = () => {
    if (isSaving) {
      return (
        <>
          <div className="spinner" style={{ width: '16px', height: '16px', border: '2px solid #fff', borderTop: '2px solid transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
          Guardando...
        </>
      );
    }
    
    if (saveStatus === 'success') {
      return (
        <>
          <Check className="h-4 w-4" />
          Guardado
        </>
      );
    }
    
    if (saveStatus === 'error') {
      return (
        <>
          <X className="h-4 w-4" />
          Error
        </>
      );
    }
    
    return (
      <>
        <Save className="h-4 w-4" />
        Guardar
      </>
    );
  };

  return (
    <header className="editor1-header">
      <div className="editor1-header-left">
        <Menu className="h-6 w-6 text-gray-600" />
        <h1 className="editor1-header-title">
          Proyecto/{projectId}
        </h1>
      </div>
      
      <div className="editor1-header-actions">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className={`header-button ${saveStatus === 'success' ? 'header-button-success' : saveStatus === 'error' ? 'header-button-error' : ''}`}
          title="Guardar diagrama (Ctrl+S)"
        >
          {getSaveButtonContent()}
        </button>
        
        <button
          onClick={handleUploadJSON}
          className="header-button"
          title="Cargar diagrama desde archivo JSON"
        >
          <Upload className="h-4 w-4" />
          Cargar JSON
        </button>
        
        {/* Input oculto para seleccionar archivo */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        
        <button
          onClick={onExport}
          className="header-button"
        >
          <Download className="h-4 w-4" />
          Exportar UML
        </button>
        
        <button
          onClick={onGenerate}
          className="header-button header-button-primary"
        >
          <Play className="h-4 w-4" />
          Generar Proyecto
        </button>
      </div>
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .header-button-success {
          background-color: #10b981;
          color: white;
        }
        .header-button-error {
          background-color: #ef4444;
          color: white;
        }
        .header-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
    </header>
  );
};

export default Header;
