import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ReactFlowProvider } from '@xyflow/react';
import { Layout } from '../../components/layout/Layout';
import { DiagramProvider, useDiagramContext } from './context/DiagramContext';
import Header from './components/layout/Header';
import LeftPanel from './components/layout/LeftPanel';
import Canvas from './components/layout/Canvas';
import RightPanel from './components/layout/RightPanel';
import './Editor1.css';

// Componente interno para usar el contexto
const Editor1Content: React.FC<{ projectId: string }> = ({ projectId }) => {
  const { saveDiagram } = useDiagramContext();

  // Atajo de teclado Ctrl+S para guardar
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 's') {
        event.preventDefault();
        if (projectId && projectId !== '0') {
          saveDiagram(parseInt(projectId)).catch(console.error);
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [projectId, saveDiagram]);

  return (
    <div className="editor1-container">
      {/* Header fijo */}
      <Header 
        projectId={projectId || '0'} 
        onExport={() => console.log('Exportar UML')}
        onGenerate={() => console.log('Generar Proyecto')}
      />
      
      {/* Contenido principal - 3 columnas */}
      <div className="editor1-main">
        {/* Panel izquierdo (20%) */}
        <div className="editor1-left-panel">
          <LeftPanel />
        </div>
        
        {/* Canvas central (60%) */}
        <div className="editor1-canvas">
          <Canvas />
        </div>
        
        {/* Panel derecho (20%) */}
        <div className="editor1-right-panel">
          <RightPanel />
        </div>
      </div>
    </div>
  );
};

/**
 * Editor1 - Editor UML con React Flow
 * Layout de 3 columnas: 20% izquierda, 60% centro, 20% derecha
 */
const Editor1: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();

  return (
    <Layout hideSidebar={true}>
      <ReactFlowProvider>
        <DiagramProvider>
          <Editor1Content projectId={projectId || '0'} />
        </DiagramProvider>
      </ReactFlowProvider>
    </Layout>
  );
};

export default Editor1;
