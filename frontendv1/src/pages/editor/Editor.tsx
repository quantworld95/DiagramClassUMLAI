import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { CodeEditor } from './components/CodeEditor';
import { DiagramCanvas } from './components/DiagramCanvas';
import { Toolbar } from './components/Toolbar';
import { AIAssistant } from './components/AIAssistant';
import { useDiagram } from '../../hooks/useDiagram';
import { AIService } from '../../services/ai.service';
import mermaid from 'mermaid';
import './Editor.css';

export const Editor: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  
  // Hook para manejar el diagrama del backend
  const { 
    diagram, 
    isLoading: diagramLoading, 
    error: diagramError, 
    updateContent 
  } = useDiagram(projectId ? parseInt(projectId) : 0);
  
  const [mermaidCode, setMermaidCode] = useState('');
  
  const [isSaving, setIsSaving] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [isAIGenerating, setIsAIGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [leftPanelWidth, setLeftPanelWidth] = useState(50); // Porcentaje
  const [isResizing, setIsResizing] = useState(false);
  const [isSidebarHidden, setIsSidebarHidden] = useState(false);
  const [parseMessage, setParseMessage] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  // Debug: Verificar renderizado del componente
  console.log('🎨 Editor renderizando:', {
    projectId,
    diagramLoading,
    diagramError,
    diagram: diagram?.title,
    mermaidCode: mermaidCode.length,
    leftPanelWidth
  });

  useEffect(() => {
    // Simular carga inicial
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const stringifyAst = (value: unknown) => {
    const seen = new WeakSet<object>();

    const toSerializable = (input: unknown): unknown => {
      if (input === null || typeof input !== 'object') {
        return input;
      }

      if (seen.has(input as object)) {
        return '[Circular]';
      }

      if (Array.isArray(input)) {
        seen.add(input);
        return input.map((item) => toSerializable(item));
      }

      if (input instanceof Date) {
        return input.toISOString();
      }

      if (input instanceof Map) {
        seen.add(input);
        return Array.from(input.entries()).map(([key, val]) => ({
          key,
          value: toSerializable(val),
        }));
      }

      if (input instanceof Set) {
        seen.add(input);
        return Array.from(input.values()).map((item) => toSerializable(item));
      }

      const plain: Record<string, unknown> = {};
      seen.add(input as object);

      for (const key of Object.getOwnPropertyNames(input)) {
        const descriptor = Object.getOwnPropertyDescriptor(input, key);
        if (!descriptor || typeof descriptor.value === 'function') {
          continue;
        }
        plain[key] = toSerializable(descriptor.value);
      }

      return plain;
    };

    return JSON.stringify(toSerializable(value), null, 2);
  };

  const downloadAstFile = (content: string) => {
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mermaid-ast-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      securityLevel: 'loose',
    });
  }, []);

  // Cargar contenido del diagrama cuando se obtenga del backend
  useEffect(() => {
    if (diagram?.content) {
      setMermaidCode(diagram.content);
    } else if (!diagramLoading && !diagramError) {
      // Fallback: código de ejemplo cuando no hay diagrama
      setMermaidCode(`classDiagram
%% Diagrama de ejemplo - Sistema de Gestión
class Usuario {
    +id: string
    +nombre: string
    +email: string
    +fechaCreacion: Date
    +login(): boolean
    +logout(): void
}

class Proyecto {
    +id: string
    +titulo: string
    +descripcion: string
    +fechaInicio: Date
    +estado: string
    +crear(): void
    +actualizar(): void
}

class Diagrama {
    +id: string
    +nombre: string
    +contenido: string
    +tipo: string
    +renderizar(): void
    +guardar(): void
}

Usuario "1" --> "0..*" Proyecto : crea
Proyecto "1" --> "0..*" Diagrama : contiene
Usuario "1" --> "0..*" Diagrama : edita
`);
    }
  }, [diagram, diagramLoading, diagramError]);

  // Efecto para ocultar sidebar principal cuando estamos en cualquier /editor/id
  useEffect(() => {
    // Detectar si estamos en cualquier ruta del editor (/editor/cualquier-id)
    const isEditorRoute = location.pathname.startsWith('/editor/');
    
    if (isEditorRoute) {
      // Ocultar el sidebar principal
      setIsSidebarHidden(true);
      console.log('🎯 Editor detectado:', location.pathname, '- Sidebar principal ocultado');
    } else {
      // Mostrar el sidebar principal para otras rutas
      setIsSidebarHidden(false);
    }
  }, [location.pathname]);

  // Atajos de teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 's':
            e.preventDefault();
            handleSave();
            break;
          case 'z':
            e.preventDefault();
            handleUndo();
            break;
          case 'y':
            e.preventDefault();
            handleRedo();
            break;
          case '\\':
            e.preventDefault();
            handleTogglePanels();
            break;
          case '=':
            e.preventDefault();
            handleResetPanels();
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handlers para las funciones del editor
  const handleSave = async () => {
    setIsSaving(true);
    try {
      console.log('💾 Guardando diagrama actualizado...');
      console.log('📝 Contenido a guardar:', mermaidCode);
      console.log('🎯 Project ID:', projectId);
      
      // Guardar en el backend usando el hook
      await updateContent(mermaidCode);
      
      console.log('✅ Diagrama guardado exitosamente en backend');
      
      // Opcional: Mostrar mensaje de éxito al usuario
      // TODO: Implementar toast/notificación de éxito
      
    } catch (error) {
      console.error('❌ Error al guardar el diagrama:', error);
      // TODO: Mostrar mensaje de error al usuario
    } finally {
      setIsSaving(false);
    }
  };

  const handleUseAI = () => {
    setAiError(null); // Limpiar errores al abrir
    setIsAIOpen(true);
  };

  const handleAIGenerate = async (prompt: string) => {
    setIsAIGenerating(true);
    setAiError(null); // Limpiar errores previos
    
    try {
      console.log('🤖 Generando diagrama con IA:', prompt);
      
      // Llamar al servicio de IA
      const response = await AIService.generateDiagram(
        parseInt(projectId || '0'), 
        prompt
      );
      
      console.log('✅ Diagrama generado por IA:', response);
      
      // Actualizar el código del diagrama
      setMermaidCode(response.mermaidCode);
      
      // Cerrar el modal
      setIsAIOpen(false);
      
      // Mostrar información adicional si está disponible
      if (response.metadata?.tokensUsed) {
        console.log(`📊 Tokens utilizados: ${response.metadata.tokensUsed}`);
      }
      if (response.metadata?.cacheHit) {
        console.log('🚀 Respuesta desde caché');
      }
      
    } catch (error) {
      console.error('❌ Error generando diagrama con IA:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido al generar el diagrama';
      setAiError(errorMessage);
    } finally {
      setIsAIGenerating(false);
    }
  };

  const handleUndo = () => {
    console.log('Deshacer');
  };

  const handleRedo = () => {
    console.log('Rehacer');
  };

  const handleExport = () => {
    console.log('Exportar diagrama');
  };

  const handleTogglePanels = () => {
    setLeftPanelWidth(prev => prev === 50 ? 80 : prev === 80 ? 20 : 50);
  };

  const handleResetPanels = () => {
    setLeftPanelWidth(50);
  };

  const handleToggleSidebar = () => {
    setIsSidebarHidden(!isSidebarHidden);
  };

  // Las funciones de zoom se manejan internamente en DiagramCanvas

  const handleParseDiagram = async () => {
    if (!mermaidCode.trim()) {
      setParseError('El diagrama está vacío, no hay nada para parsear.');
      setParseMessage(null);
      return;
    }

    try {
      setParseError(null);
      const parsedResult = (await mermaid.parse(mermaidCode)) as unknown;
      const ast =
        typeof parsedResult === 'object' &&
        parsedResult !== null &&
        'parseDiagram' in parsedResult &&
        (parsedResult as { parseDiagram: unknown }).parseDiagram !== undefined
          ? (parsedResult as { parseDiagram: unknown }).parseDiagram
          : parsedResult;

      const mermaidApi = (mermaid as unknown as {
        mermaidAPI?: {
          getDiagramFromText?: (code: string, parseError?: boolean) => Promise<unknown>;
        };
      }).mermaidAPI;

      let diagramInfo: unknown = null;
      if (mermaidApi?.getDiagramFromText) {
        try {
          const diagram = await mermaidApi.getDiagramFromText(mermaidCode, true);
          diagramInfo = diagram;
        } catch (diagramError) {
          console.warn('⚠️ No se pudo obtener información adicional del diagrama:', diagramError);
        }
      }

      console.log('🧩 Resultado parseDiagram:', ast);
      if (diagramInfo) {
        console.log('🧾 Información de diagrama Mermaid:', diagramInfo);
      }

      const exportPayload = {
        generatedAt: new Date().toISOString(),
        mermaidCode,
        ast,
        diagramInfo,
      };

      const serializedAst = stringifyAst(exportPayload);
      if (!serializedAst || serializedAst.trim() === '{}' || serializedAst.trim() === '') {
        setParseMessage(null);
        setParseError(
          'El parseo se completó, pero no se pudo serializar información útil. Revisa la consola para detalles.'
        );
        return;
      }

      downloadAstFile(serializedAst);
      setParseMessage(
        `Diagrama parseado correctamente (${new Date().toLocaleTimeString()}). AST registrado en consola y descargado.`
      );
    } catch (error) {
      console.error('❌ Error al parsear el diagrama Mermaid:', error);
      const message =
        error instanceof Error
          ? error.message
          : 'Error desconocido al parsear el diagrama';
      setParseError(message);
      setParseMessage(null);
    }
  };

  // Handlers para redimensionamiento de paneles
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isResizing) return;
    
    const containerWidth = window.innerWidth;
    const newLeftWidth = (e.clientX / containerWidth) * 100;
    
    // Limitar entre 20% y 80%
    const clampedWidth = Math.min(Math.max(newLeftWidth, 20), 80);
    setLeftPanelWidth(clampedWidth);
  };

  const handleMouseUp = () => {
    setIsResizing(false);
  };

  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing]);

  if (!projectId) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-red-500">Error: Project ID no encontrado</div>
        </div>
      </Layout>
    );
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-gray-600">Cargando editor...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout hideSidebar={isSidebarHidden}>
      <div className="editor-container">
        {/* Header del Editor */}
        <div className="editor-header">
          <div className="editor-header-content">
            <div className="editor-nav">
              <button
                onClick={() => window.history.back()}
                className="back-button"
              >
                ← Volver
              </button>
              <div className="project-info">
                <span className="project-title">
                  Proyecto ID: {projectId}
                  {diagram && (
                    <span style={{ marginLeft: '0.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
                      • {diagram.title}
                    </span>
                  )}
                </span>
                <span className="project-subtitle">• Diagrama UML</span>
                <span className="project-subtitle" style={{ marginLeft: '1rem', fontSize: '0.75rem' }}>
                  Editor: {Math.round(leftPanelWidth)}% | Canvas: {Math.round(100 - leftPanelWidth)}%
                  {diagramLoading && (
                    <span style={{ marginLeft: '0.5rem', color: '#7c3aed' }}>
                      🔄 Cargando...
                    </span>
                  )}
                  {diagramError && (
                    <span style={{ marginLeft: '0.5rem', color: '#dc2626' }}>
                      ❌ Error
                    </span>
                  )}
                </span>
              </div>
            </div>

            {(parseMessage || parseError) && (
              <div style={{ marginTop: '0.5rem', fontSize: '0.75rem' }}>
                {parseMessage && (
                  <span style={{ color: '#047857' }}>{parseMessage}</span>
                )}
                {parseError && (
                  <span style={{ color: '#dc2626' }}>{parseError}</span>
                )}
              </div>
            )}
            
            {/* Toolbar */}
            <Toolbar
              onSave={handleSave}
              onParse={handleParseDiagram}
              onUseAI={handleUseAI}
              onUndo={handleUndo}
              onRedo={handleRedo}
              onExport={handleExport}
              onTogglePanels={handleTogglePanels}
              onResetPanels={handleResetPanels}
              onToggleSidebar={handleToggleSidebar}
              canUndo={true}
              canRedo={false}
              isSaving={isSaving}
              isSidebarHidden={isSidebarHidden}
            />
          </div>
        </div>

        {/* Contenido Principal - Split Screen */}
        <div className="editor-main">
          {/* Panel Izquierdo - Editor de Código */}
          <div 
            className="editor-panel"
            style={{ width: `${leftPanelWidth}%` }}
          >
            <div className="editor-panel-content">
              <div className="editor-panel-header">
                <h3 className="editor-panel-title">Editor de Código Mermaid</h3>
              </div>
              <div className="editor-panel-body">
                <CodeEditor
                  value={mermaidCode}
                  onChange={(value) => setMermaidCode(value || '')}
                  placeholder="Escribe tu código Mermaid aquí..."
                />
              </div>
            </div>
          </div>

          {/* Redimensionador */}
          <div 
            className="panel-resizer"
            onMouseDown={handleMouseDown}
          />

          {/* Panel Derecho - Canvas del Diagrama */}
          <div 
            className="canvas-panel"
            style={{ width: `${100 - leftPanelWidth}%` }}
          >
            <DiagramCanvas
              mermaidCode={mermaidCode}
              onZoomIn={() => {}}
              onZoomOut={() => {}}
              onFitToScreen={() => {}}
            />
          </div>
        </div>

        {/* AI Assistant Modal */}
        <AIAssistant
          isOpen={isAIOpen}
          onClose={() => setIsAIOpen(false)}
          onGenerate={handleAIGenerate}
          isLoading={isAIGenerating}
          error={aiError}
          projectId={projectId ? parseInt(projectId) : 0}
        />
      </div>
    </Layout>
  );
};
