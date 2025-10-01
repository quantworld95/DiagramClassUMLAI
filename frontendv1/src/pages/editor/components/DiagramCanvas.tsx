import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

interface DiagramCanvasProps {
  mermaidCode: string;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitToScreen: () => void;
}

export const DiagramCanvas: React.FC<DiagramCanvasProps> = ({
  mermaidCode,
  onZoomIn,
  onZoomOut,
  onFitToScreen,
}) => {
  const diagramRef = useRef<HTMLDivElement>(null);
  const lastMousePosRef = useRef({ x: 0, y: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [renderedSvg, setRenderedSvg] = useState<string>('');
  const [isPanning, setIsPanning] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });

  const isEmpty = !mermaidCode || mermaidCode.trim() === '';

  // Debug: Verificar renderizado del DiagramCanvas
  console.log('🎨 DiagramCanvas renderizando:', {
    mermaidCode: mermaidCode.length,
    isEmpty,
    renderedSvg: renderedSvg.length,
    isLoading,
    error,
    isPanning,
    panOffset: `${panOffset.x},${panOffset.y}`
  });

  // Inicializar Mermaid
  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      securityLevel: 'loose',
      fontFamily: 'Arial, sans-serif',
      fontSize: 14,
      flowchart: {
        useMaxWidth: false,
        htmlLabels: true,
      },
    });
  }, []);

  // Renderizar diagrama cuando cambie el código (sin zoom)
  useEffect(() => {
    if (isEmpty) {
      setError(null);
      return;
    }

    // Debounce para evitar renderizado excesivo
    const renderTimeout = setTimeout(async () => {
      if (!diagramRef.current) return;

      setIsLoading(true);
      setError(null);

      try {
        // Validar sintaxis básica antes de renderizar
        if (!mermaidCode.trim()) {
          return;
        }

        // Generar ID único para el diagrama
        const id = `mermaid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        // Renderizar el diagrama
        const { svg } = await mermaid.render(id, mermaidCode);
        
        // Usar React state en lugar de manipulación directa del DOM
        setRenderedSvg(svg);
      } catch (err) {
        console.error('Error rendering Mermaid diagram:', err);
        // NO limpiar el contenido anterior si hay error, mantener el último diagrama válido
        setError(err instanceof Error ? err.message : 'Error al renderizar el diagrama');
      } finally {
        setIsLoading(false);
      }
    }, 500); // Esperar 500ms después del último cambio

    return () => clearTimeout(renderTimeout);
  }, [mermaidCode]); // Solo cuando cambie el código, no el zoom

  // Aplicar zoom por separado - solo cuando cambie el zoomLevel
  useEffect(() => {
    // Esperar un tick para que el SVG se renderice
    setTimeout(() => {
      const svgElement = diagramRef.current?.querySelector('svg');
      if (svgElement) {
        console.log('🔍 Aplicando zoom:', zoomLevel);
        
        // Aplicar zoom sin transición para evitar el efecto de "salir y entrar"
        svgElement.style.transition = 'none'; // Sin transición
        
        // Combinar zoom y pan en un solo transform
        const transforms = [];
        
        if (panOffset.x !== 0 || panOffset.y !== 0) {
          transforms.push(`translate(${panOffset.x}px, ${panOffset.y}px)`);
        }
        
        if (zoomLevel !== 1) {
          transforms.push(`scale(${zoomLevel})`);
          svgElement.style.transformOrigin = 'center center';
        }
        
        if (transforms.length > 0) {
          svgElement.style.transform = transforms.join(' ');
          console.log('🔍 Transform aplicado:', svgElement.style.transform);
        } else {
          // Resetear al tamaño original
          svgElement.style.transform = '';
          svgElement.style.transformOrigin = '';
          console.log('🔍 Transform reseteado');
        }
        
        // Forzar reflow para aplicar cambios inmediatamente
        (svgElement as any).offsetHeight;
      } else {
        console.log('❌ No se encontró SVG para aplicar zoom');
      }
    }, 0);
  }, [zoomLevel, panOffset.x, panOffset.y]); // Valores primitivos en lugar del objeto

  // Aplicar estilos iniciales cuando se renderiza nuevo SVG (sin resetear zoom)
  useEffect(() => {
    if (renderedSvg) {
      setTimeout(() => {
        const svgElement = diagramRef.current?.querySelector('svg');
        if (svgElement) {
          svgElement.style.maxWidth = 'none';
          svgElement.style.display = 'block';
          // Guardar el tamaño original para el zoom
          svgElement.setAttribute('data-original-width', svgElement.getAttribute('width') || '800');
          svgElement.setAttribute('data-original-height', svgElement.getAttribute('height') || '600');
          
          // Aplicar el zoom actual inmediatamente sin transición
          if (zoomLevel !== 1) {
            svgElement.style.transition = 'none'; // Sin transición para evitar efectos raros
            svgElement.style.transform = `scale(${zoomLevel})`;
            svgElement.style.transformOrigin = 'center center';
          }
        }
      }, 0);
    }
  }, [renderedSvg, zoomLevel]);

  // Soporte para zoom con rueda del mouse
  useEffect(() => {
    let wheelTimeout: number;
    
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        
        // Debounce para evitar cambios demasiado rápidos
        clearTimeout(wheelTimeout);
        wheelTimeout = setTimeout(() => {
          if (e.deltaY < 0) {
            // Scroll hacia arriba = zoom in (más suave)
            setZoomLevel(prev => Math.min(prev + 0.05, 3));
          } else {
            // Scroll hacia abajo = zoom out (más suave)
            setZoomLevel(prev => Math.max(prev - 0.05, 0.3));
          }
        }, 30); // Esperar 30ms entre cambios (más responsivo)
      }
    };

    const container = diagramRef.current;
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: false });
    }

    return () => {
      if (container) {
        container.removeEventListener('wheel', handleWheel);
      }
      clearTimeout(wheelTimeout);
    };
  }, []);

  // Event listeners para pan (arrastrar)
  useEffect(() => {
    if (!isPanning) return;

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0) { // Solo botón izquierdo
        lastMousePosRef.current = { x: e.clientX, y: e.clientY };
        console.log('🖱️ Pan: Mouse down', e.clientX, e.clientY);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (e.buttons === 1) { // Botón izquierdo presionado
        const deltaX = e.clientX - lastMousePosRef.current.x;
        const deltaY = e.clientY - lastMousePosRef.current.y;
        
        setPanOffset(prev => ({
          x: prev.x + deltaX,
          y: prev.y + deltaY
        }));
        
        lastMousePosRef.current = { x: e.clientX, y: e.clientY };
        console.log('🖱️ Pan: Mouse move', deltaX, deltaY);
      }
    };

    const handleMouseUp = () => {
      console.log('🖱️ Pan: Mouse up');
    };

    const container = diagramRef.current;
    if (container) {
      container.addEventListener('mousedown', handleMouseDown);
      container.addEventListener('mousemove', handleMouseMove);
      container.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      if (container) {
        container.removeEventListener('mousedown', handleMouseDown);
        container.removeEventListener('mousemove', handleMouseMove);
        container.removeEventListener('mouseup', handleMouseUp);
      }
    };
  }, [isPanning]);

  const handleZoomIn = () => {
    const newZoom = Math.min(zoomLevel + 0.1, 3);
    console.log('🔍 Zoom In:', zoomLevel, '→', newZoom);
    setZoomLevel(newZoom);
    onZoomIn();
  };

  const handleZoomOut = () => {
    const newZoom = Math.max(zoomLevel - 0.1, 0.3);
    console.log('🔍 Zoom Out:', zoomLevel, '→', newZoom);
    setZoomLevel(newZoom);
    onZoomOut();
  };

  const handleFitToScreen = () => {
    console.log('🔍 Fit to Screen:', zoomLevel, '→', 1);
    setZoomLevel(1); // Resetear a 100%
    setPanOffset({ x: 0, y: 0 }); // Resetear pan también
    onFitToScreen();
  };

  const handleTogglePan = () => {
    console.log('🖱️ Toggle Pan clicked!', isPanning, '→', !isPanning);
    setIsPanning(!isPanning);
  };

  console.log('🔧 DiagramCanvas return - isPanning:', isPanning);
  
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header del Canvas */}
      <div className="canvas-header">
        <h3 className="canvas-title">Vista Previa del Diagrama</h3>
        <div className="canvas-controls">
          <span className="zoom-indicator" title="Zoom: Ctrl + Rueda del mouse | Pan: 🖱️ botón">
            {Math.round(zoomLevel * 100)}% {isPanning && '🖱️'}
          </span>
          <button 
            onClick={handleZoomOut}
            className="control-button"
            title="Zoom Out"
          >
            −
          </button>
          <button 
            onClick={handleZoomIn}
            className="control-button"
            title="Zoom In"
          >
            +
          </button>
          <button 
            onClick={handleFitToScreen}
            className="control-button"
            title="Fit to Screen"
          >
            ⤢
          </button>
          <button 
            onClick={handleTogglePan}
            style={{
              padding: '8px 12px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              backgroundColor: isPanning ? '#007bff' : 'white',
              color: isPanning ? 'white' : 'black',
              cursor: 'pointer',
              marginLeft: '8px'
            }}
            title={isPanning ? "Desactivar Pan" : "Activar Pan - Arrastrar para mover"}
          >
            {isPanning ? '🖱️ ON' : '🖱️ OFF'}
          </button>
        </div>
      </div>

      {/* Canvas del Diagrama */}
      <div className="canvas-body">
        {isEmpty ? (
          <div className="empty-canvas">
            <div className="empty-canvas-content">
              <div className="empty-canvas-icon">📊</div>
              <p className="empty-canvas-text">El diagrama aparecerá aquí</p>
              <p className="empty-canvas-subtext">Escribe código Mermaid en el panel izquierdo</p>
            </div>
          </div>
        ) : (
          <div className="diagram-container">
            <div className="diagram-content">
              {isLoading ? (
                <div className="loading-state">
                  <div className="loading-content">
                    <div className="loading-icon">🔄</div>
                    <p>Renderizando diagrama...</p>
                  </div>
                </div>
              ) : error ? (
                <div className="error-state">
                  <div className="error-content">
                    <div className="error-icon">⚠️</div>
                    <p className="error-title">Error de sintaxis</p>
                    <p className="error-message">{error}</p>
                    <p className="error-subtitle">El último diagrama válido se mantiene visible</p>
                  </div>
                </div>
              ) : (
                <div 
                  ref={diagramRef}
                  className="diagram-render"
                  style={{ 
                    minHeight: '200px',
                    overflow: 'auto',
                    width: '100%',
                    height: '100%',
                    padding: '1rem',
                    boxSizing: 'border-box',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    position: 'relative',
                    backgroundColor: '#fafafa',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}
                  dangerouslySetInnerHTML={{ __html: renderedSvg }}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
