import React, { useCallback, useEffect } from 'react';
import { ReactFlow, Background, Controls, MiniMap, BackgroundVariant, useReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useDiagramContext } from '../../context/DiagramContext';
import UMLClassNode from '../nodes/UMLClassNode';
import UMLRelationshipEdge from '../edges/UMLRelationshipEdge';

// Configuración de tipos de nodos y edges personalizados (fuera del componente)
const nodeTypes = {
  umlClass: UMLClassNode,
};

const edgeTypes = {
  umlRelationship: UMLRelationshipEdge,
};


/**
 * Canvas del Editor1 con React Flow
 * Área central donde se renderizarán los nodos y edges UML
 */
const Canvas: React.FC = () => {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    handleCanvasClick,
    drawingMode,
    setDrawingMode,
    setSelectedNode,
    setSelectedEdge,
    clearSelection
  } = useDiagramContext();

  const { screenToFlowPosition } = useReactFlow();

  // Efecto para manejar la tecla Escape y limpiar el modo de dibujo
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && drawingMode) {
        setDrawingMode(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [drawingMode, setDrawingMode]);


  const onPaneClick = useCallback((event: any) => {
    console.log('onPaneClick event:', event);
    console.log('drawingMode:', drawingMode);
    
    // Solo procesar si estamos en modo de dibujo
    if (drawingMode === 'class') {
      // Prevenir cualquier interacción con nodos existentes
      event.stopPropagation();
      event.preventDefault();
      
      const flowPosition = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY
      });
      console.log('Converted flow position:', flowPosition);
      handleCanvasClick(flowPosition);
    }
  }, [drawingMode, handleCanvasClick, screenToFlowPosition]);

  const onNodeDragStart = useCallback((event: any) => {
    // Prevenir drag de nodos cuando estamos en modo de dibujo
    if (drawingMode === 'class') {
      event.stopPropagation();
      event.preventDefault();
      return false;
    }
  }, [drawingMode]);

  // Manejar selección de edges
  const onSelectionChange = useCallback(({ nodes: selectedNodes, edges: selectedEdges }: any) => {
    if (selectedNodes.length > 0) {
      setSelectedNode(selectedNodes[0].id);
      setSelectedEdge(null);
    } else if (selectedEdges.length > 0) {
      setSelectedEdge(selectedEdges[0].id);
      setSelectedNode(null);
    } else {
      clearSelection();
    }
  }, [setSelectedNode, setSelectedEdge, clearSelection]);

  return (
    <div 
      className={drawingMode === 'class' ? 'crosshair-mode' : ''}
      style={{ 
        height: '100%',
        backgroundColor: 'white'
      }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onPaneClick={onPaneClick}
        onNodeDragStart={onNodeDragStart}
        onSelectionChange={onSelectionChange}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        defaultEdgeOptions={{
          style: { strokeWidth: 2 },
          markerEnd: undefined, // Deshabilitar marcadores por defecto
          markerStart: undefined,
        }}
        connectionLineStyle={{ strokeWidth: 2 }}
        snapToGrid={true}
        snapGrid={[20, 20]}
        attributionPosition="bottom-left"
        panOnDrag={drawingMode !== 'class'}
        panOnScroll={drawingMode !== 'class'}
        selectionOnDrag={false}
        selectNodesOnDrag={false}
        nodesDraggable={drawingMode !== 'class'}
        nodesConnectable={drawingMode !== 'class'}
        nodesFocusable={false}
        style={{
          cursor: drawingMode === 'class' ? 'crosshair' : 'default'
        }}
        deleteKeyCode="Delete"
        multiSelectionKeyCode="Shift"
      >
        {/* Grid de fondo */}
        <Background 
          variant={BackgroundVariant.Dots} 
          gap={20} 
          size={1} 
          color="#e5e7eb"
          style={{ opacity: 0.3 }}
        />
        
        {/* Controles de zoom y navegación */}
        <Controls 
          position="bottom-right"
          showZoom={true}
          showFitView={true}
          showInteractive={false}
        />
        
        {/* Mini mapa */}
        <MiniMap
          position="bottom-left"
          nodeColor={(node) => {
            if (node.type === 'umlClass') {
              return '#8b5cf6';
            }
            return '#6b7280';
          }}
          nodeStrokeWidth={3}
          nodeBorderRadius={2}
          maskColor="rgba(0, 0, 0, 0.1)"
        />
      </ReactFlow>
    </div>
  );
};

export default Canvas;
