import React, { createContext, useContext, useState, useCallback, useRef, type ReactNode } from 'react';
import { addEdge, applyNodeChanges, applyEdgeChanges } from '@xyflow/react';
import type { Node, Edge, Connection, NodeChange, EdgeChange } from '@xyflow/react';
import type { UMLClass, UMLRelationship, UMLClassStyle, HandleConfig } from '../types/uml.types';
import { DiagramService } from '../../../services/diagram.service';

export interface DiagramContextType {
  // Estado del canvas React Flow
  nodes: Node[];
  edges: Edge[];
  selectedNode: string | null;
  selectedEdge: string | null;
  
  // Estado del modo de dibujo
  drawingMode: string | null;
  
  // Manejadores de React Flow
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  
  // Acciones de nodos UML
  addUMLClass: (classData: UMLClass) => void;
  updateUMLClass: (id: string, data: Partial<UMLClass>) => void;
  deleteUMLClass: (id: string) => void;
  
  // Acciones del menú contextual
  addAttributeToClass: (classId: string) => void;
  copyClass: (classId: string) => void;
  pasteClass: (position: { x: number; y: number }) => void;
  
  // Acciones de relaciones UML
  addUMLRelationship: (relationship: UMLRelationship) => void;
  updateUMLRelationship: (id: string, data: Partial<UMLRelationship>) => void;
  deleteUMLRelationship: (id: string) => void;
  
  // Acciones de modo de dibujo
  setDrawingMode: (mode: string | null) => void;
  handleCanvasClick: (event: any) => void;
  handleNodeClickForRelationship: (nodeId: string) => void;
  
  // Utilidades
  setSelectedNode: (nodeId: string | null) => void;
  setSelectedEdge: (edgeId: string | null) => void;
  clearSelection: () => void;
  
  // Funciones de multiplicidad de handles
  updateHandleMultiplicity: (nodeId: string, handleId: string, multiplicidad: string | undefined) => void;
  getHandleMultiplicity: (nodeId: string, handleId: string) => string | undefined;
  
  // Persistencia
  saveDiagram: (projectId: number) => Promise<void>;
  exportDiagramToJSON: () => string;
  importDiagramFromJSON: (jsonString: string) => void;
  
  // Estilos por defecto
  defaultClassStyle: UMLClassStyle;
}

const DiagramContext = createContext<DiagramContextType | null>(null);

interface DiagramProviderProps {
  children: ReactNode;
}

/**
 * Hook para acceder al contexto del diagrama
 */
export const useDiagramContext = () => {
  const context = useContext(DiagramContext);
  if (!context) {
    throw new Error('useDiagramContext debe ser usado dentro de DiagramProvider');
  }
  return context;
};

/**
 * Provider del contexto del diagrama
 */
export const DiagramProvider: React.FC<DiagramProviderProps> = ({ children }) => {
  // Canvas vacío por defecto
  const initialNodes: Node[] = [];

  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<string | null>(null);
  const [drawingMode, setDrawingMode] = useState<string | null>(null);
  const [relationshipSource, setRelationshipSource] = useState<string | null>(null);
  
  const [copiedClass, setCopiedClass] = useState<UMLClass | null>(null);
  
  // Referencia para evitar guardados duplicados
  const lastSavedStateRef = useRef<string>('');

  // Estilos por defecto para clases UML
  const defaultClassStyle: UMLClassStyle = {
    backgroundColor: '#ffffff',
    borderColor: '#8b5cf6',
    borderWidth: 2,
    fontSize: 16,
    fontFamily: 'Inter'
  };

  // Función para generar los 24 handles iniciales sin multiplicidad
  const createInitialHandles = (): HandleConfig[] => {
    const handleIds = [
      // Left side (3 handles × 2 types = 6)
      'left-top-source', 'left-top-target',
      'left-center-source', 'left-center-target',
      'left-bottom-source', 'left-bottom-target',
      // Right side (3 handles × 2 types = 6)
      'right-top-source', 'right-top-target',
      'right-center-source', 'right-center-target',
      'right-bottom-source', 'right-bottom-target',
      // Top side (3 handles × 2 types = 6)
      'top-left-source', 'top-left-target',
      'top-center-source', 'top-center-target',
      'top-right-source', 'top-right-target',
      // Bottom side (3 handles × 2 types = 6)
      'bottom-left-source', 'bottom-left-target',
      'bottom-center-source', 'bottom-center-target',
      'bottom-right-source', 'bottom-right-target'
    ];

    return handleIds.map(handleId => ({
      id: handleId,
      type: handleId.includes('-source') ? 'source' : 'target'
      // multiplicidad no se define inicialmente (queda undefined)
    }));
  };

  // Función para actualizar la multiplicidad de un handle en un nodo
  // Si multiplicidad es una cadena vacía o undefined, se limpia (se establece como undefined)
  const updateHandleMultiplicity = useCallback((
    nodeId: string,
    handleId: string,
    multiplicidad: string | undefined
  ) => {
    setNodes((nds) => nds.map(node => {
      if (node.id === nodeId && node.data) {
        const classData = node.data as unknown as UMLClass;
        if (classData.handles) {
          const updatedHandles = classData.handles.map(handle =>
            handle.id === handleId
              ? { ...handle, multiplicidad: multiplicidad?.trim() || undefined }
              : handle
          );
          return {
            ...node,
            data: { ...classData, handles: updatedHandles }
          };
        }
      }
      return node;
    }));
  }, []);

  // Función helper para obtener la multiplicidad de un handle de un nodo
  const getHandleMultiplicity = useCallback((nodeId: string, handleId: string): string | undefined => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node || !node.data) return undefined;
    
    const classData = node.data as unknown as UMLClass;
    if (!classData.handles) return undefined;
    
    const handle = classData.handles.find(h => h.id === handleId);
    return handle?.multiplicidad;
  }, [nodes]);

  // Función para limpiar la multiplicidad de un handle (establecer como undefined)
  const clearHandleMultiplicity = (
    nodeId: string,
    handleId: string
  ) => {
    setNodes((nds) => nds.map(node => {
      if (node.id === nodeId && node.data) {
        const classData = node.data as unknown as UMLClass;
        if (classData.handles) {
          const updatedHandles = classData.handles.map(handle =>
            handle.id === handleId
              ? { ...handle, multiplicidad: undefined }
              : handle
          );
          return {
            ...node,
            data: { ...classData, handles: updatedHandles }
          };
        }
      }
      return node;
    }));
  };

  // Función para limpiar múltiples multiplicidades de handles en una sola operación
  const clearMultipleHandleMultiplicities = (
    handlesToClear: Array<{ nodeId: string; handleId: string }>
  ) => {
    if (handlesToClear.length === 0) return;
    
    setNodes((nds) => nds.map(node => {
      // Crear un mapa de handles a limpiar para este nodo
      const handlesToClearForNode = handlesToClear.filter(h => h.nodeId === node.id);
      if (handlesToClearForNode.length === 0) return node;
      
      if (node.data) {
        const classData = node.data as unknown as UMLClass;
        if (classData.handles) {
          const handleIdsToClear = new Set(handlesToClearForNode.map(h => h.handleId));
          const updatedHandles = classData.handles.map(handle =>
            handleIdsToClear.has(handle.id)
              ? { ...handle, multiplicidad: undefined }
              : handle
          );
          return {
            ...node,
            data: { ...classData, handles: updatedHandles }
          };
        }
      }
      return node;
    }));
  };

  // Manejadores de React Flow
  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      // Almacenar información de handles a limpiar antes de aplicar cambios
      const handlesToClear: Array<{ nodeId: string; handleId: string }> = [];

      // Obtener el estado actual de edges antes de aplicar cambios
      setEdges((currentEdges) => {
        // Detectar edges que se eliminan y recolectar información de handles a limpiar
        changes.forEach(change => {
          if (change.type === 'remove') {
            const edgeToRemove = currentEdges.find(e => e.id === change.id);
            if (edgeToRemove) {
              // Agregar handle source a la lista de limpieza
              if (edgeToRemove.source && edgeToRemove.sourceHandle) {
                handlesToClear.push({
                  nodeId: edgeToRemove.source,
                  handleId: edgeToRemove.sourceHandle
                });
              }
              // Agregar handle target a la lista de limpieza
              if (edgeToRemove.target && edgeToRemove.targetHandle) {
                handlesToClear.push({
                  nodeId: edgeToRemove.target,
                  handleId: edgeToRemove.targetHandle
                });
              }
              
              // Si es una relación association-class, también limpiar los handles de la tabla intermedia
              const edgeData = edgeToRemove.data as { type?: string; intermediateTableId?: string };
              if (edgeData?.type === 'association-class' && edgeData?.intermediateTableId) {
                // Limpiar el handle de la tabla intermedia que está en este edge
                if (edgeToRemove.targetHandle) {
                  handlesToClear.push({
                    nodeId: edgeData.intermediateTableId,
                    handleId: edgeToRemove.targetHandle
                  });
                }
                // Buscar el segundo edge que conecta la tabla intermedia con el target original
                const secondEdge = currentEdges.find(e => 
                  e.source === edgeData.intermediateTableId && 
                  e.target === edgeToRemove.target &&
                  e.id !== edgeToRemove.id
                );
                if (secondEdge && secondEdge.sourceHandle) {
                  handlesToClear.push({
                    nodeId: edgeData.intermediateTableId,
                    handleId: secondEdge.sourceHandle
                  });
                }
              }
            }
          }
        });

        // Aplicar los cambios normalmente
        return applyEdgeChanges(changes, currentEdges);
      });

      // Limpiar multiplicidades después de aplicar los cambios (en una sola operación)
      if (handlesToClear.length > 0) {
        clearMultipleHandleMultiplicities(handlesToClear);
      }
    },
    []
  );

  // Obtener etiqueta para el tipo de relación
  const getRelationshipLabel = (type: string): string => {
    const labels: { [key: string]: string } = {
      'generalization': 'herencia',
      'association': 'asociación',
      'aggregation': 'agregación',
      'composition': 'composición'
    };
    return labels[type] || type;
  };

  const onConnect = useCallback(
    (connection: Connection) => {
      console.log('🔍 onConnect - Called with connection:', connection);
      console.log('🔍 onConnect - Current drawingMode:', drawingMode);
      console.log('🔍 onConnect - drawingMode type:', typeof drawingMode);
      console.log('🔍 onConnect - drawingMode === generalization:', drawingMode === 'generalization');
      
      // Mapeo de handles que comparten la misma posición física
      // Si un handle está ocupado, su pareja en la misma posición también debe considerarse ocupada
      const getPairedHandle = (handleId: string): string => {
        if (handleId.includes('-source')) {
          return handleId.replace('-source', '-target');
        } else if (handleId.includes('-target')) {
          return handleId.replace('-target', '-source');
        }
        return handleId; // Si no tiene -source o -target, no tiene pareja
      };

      // Utilidades: validar por handle individual - cada handle solo puede tener un edge máximo
      // Con 3 handles por lado, necesitamos validar por handle específico, no por lado completo
      // IMPORTANTE: Si un handle está ocupado, su pareja en la misma posición física también se considera ocupada
      // Y viceversa: cuando se ocupa un handle, automáticamente su pareja queda bloqueada
      const isHandleOccupied = (nodeId?: string | null, handleId?: string | null): boolean => {
        if (!nodeId || !handleId) return false;
        
        // Verificar si este handle específico está ocupado directamente en algún edge
        const thisHandleOccupied = edges.some(e =>
          (e.source === nodeId && e.sourceHandle === handleId) ||
          (e.target === nodeId && e.targetHandle === handleId)
        );
        
        if (thisHandleOccupied) return true;
        
        // Verificar si su pareja (misma posición física) está ocupada
        // Si la pareja está ocupada, este handle también se considera ocupado
        // Esto significa que cuando se ocupa left-top-source, automáticamente left-top-target queda bloqueado
        const pairedHandleId = getPairedHandle(handleId);
        const pairedHandleOccupied = edges.some(e =>
          (e.source === nodeId && e.sourceHandle === pairedHandleId) ||
          (e.target === nodeId && e.targetHandle === pairedHandleId)
        );
        
        // Si la pareja está ocupada, este handle también se considera ocupado
        // Ejemplo: Si left-top-source está ocupado, entonces left-top-target también está ocupado (bloqueado)
        return pairedHandleOccupied;
      };

      // Verificar si ya existe un edge que use el mismo handle exacto
      const sourceHandleOccupied = isHandleOccupied(connection.source, connection.sourceHandle);
      const targetHandleOccupied = isHandleOccupied(connection.target, connection.targetHandle);
      
      // Solo agregar el edge si ambos handles están libres
      if (!sourceHandleOccupied && !targetHandleOccupied) {
        // Si estamos en modo de relación, agregar data personalizado
        if (drawingMode && drawingMode !== 'class' && drawingMode !== 'select') {
          // Manejo especial para asociación clase (muchos a muchos)
          if (drawingMode === 'association-class') {
            console.log('🔗 onConnect - ASOCIACIÓN CLASE: Creando tabla intermedia automáticamente');
            
            // Obtener posiciones de los nodos para calcular posición óptima de la tabla intermedia
            const sourceNode = nodes.find(n => n.id === connection.source);
            const targetNode = nodes.find(n => n.id === connection.target);
            
            // Calcular posición de la tabla intermedia
            let intermediateX, intermediateY;
            
            if (sourceNode && targetNode) {
              // Posición X: punto medio entre los dos nodos
              intermediateX = (sourceNode.position.x + targetNode.position.x) / 2;
              
              // Posición Y: debajo del nodo más bajo + margen
              const maxY = Math.max(sourceNode.position.y, targetNode.position.y);
              const nodeHeight = 120; // Altura aproximada de un nodo
              intermediateY = maxY + nodeHeight + 50; // 50px de margen
            } else {
              // Fallback a posición por defecto
              intermediateX = 300;
              intermediateY = 200;
            }
            
            // Crear tabla intermedia automáticamente
            const intermediateTableId = `class-${Date.now()}`;
            const intermediateTable: UMLClass = {
              id: intermediateTableId,
              name: 'TablaIntermedia',
              position: {
                x: intermediateX,
                y: intermediateY
              },
              attributes: [],
              methods: [],
              style: defaultClassStyle,
              handles: createInitialHandles() // Inicializar handles sin multiplicidad
            };
            
            // Agregar la tabla intermedia
            addUMLClass(intermediateTable);
            
            // USAR LOS HANDLES QUE EL USUARIO SELECCIONÓ para los nodos normales
            // La validación de handles ocupados ya se hizo antes (líneas 352-353),
            // y isHandleOccupied ya considera que si un handle source/target está ocupado,
            // su pareja (misma posición física) también está ocupada
            // Para la tabla intermedia: solo left-center-target o right-center-target (recibir)
            // y left-center-source o right-center-source (enviar)
            const sourceHandle1 = connection.sourceHandle || 'right-center-source'; // Handle seleccionado por usuario
            const targetHandle2 = connection.targetHandle || 'left-center-target'; // Handle seleccionado por usuario
            
            // Determinar handles de la tabla intermedia basándose en la posición relativa
            // Solo puede usar left-center-target o right-center-target para recibir
            // y left-center-source o right-center-source para enviar
            let targetHandle1, sourceHandle2;
            
            if (sourceNode && targetNode) {
              const sourceX = sourceNode.position.x;
              const targetX = targetNode.position.x;
              
              // Edge 1: Handle de tabla intermedia para RECIBIR (solo left-center-target o right-center-target)
              if (sourceX < intermediateX) {
                // Nodo fuente está a la izquierda -> tabla intermedia recibe por la izquierda
                targetHandle1 = 'left-center-target';
              } else {
                // Nodo fuente está a la derecha -> tabla intermedia recibe por la derecha
                targetHandle1 = 'right-center-target';
              }
              
              // Edge 2: Handle de tabla intermedia para ENVIAR (solo left-center-source o right-center-source)
              if (targetX > intermediateX) {
                // Nodo destino está a la derecha -> tabla intermedia envía por la derecha
                sourceHandle2 = 'right-center-source';
              } else {
                // Nodo destino está a la izquierda -> tabla intermedia envía por la izquierda
                sourceHandle2 = 'left-center-source';
              }
            } else {
              // Fallback a handles por defecto
              targetHandle1 = 'left-center-target';
              sourceHandle2 = 'right-center-source';
            }
            
            // Verificar que no haya conflicto de handles en la tabla intermedia
            // Si ambos handles de la tabla intermedia intentan usar la misma posición física
            // (left-center-target y left-center-source comparten posición, o right-center-target y right-center-source)
            const targetHandle1Paired = targetHandle1.replace('-target', '-source');
            if (targetHandle1Paired === sourceHandle2) {
              console.log('⚠️ Conflicto de handles detectado en tabla intermedia, ajustando...');
              // Si hay conflicto en la misma posición física, ajustar el handle de envío
              // pero manteniendo la restricción de solo left-center o right-center
              if (sourceHandle2 === 'left-center-source') {
                // Si está en left-center, cambiar a right-center
                sourceHandle2 = 'right-center-source';
              } else {
                // Si está en right-center, cambiar a left-center
                sourceHandle2 = 'left-center-source';
              }
            }
            
            // Validar que los handles de la tabla intermedia no estén ocupados
            if (isHandleOccupied(intermediateTableId, targetHandle1)) {
              console.log('❌ El handle de recepción de la tabla intermedia ya está ocupado:', targetHandle1);
              return;
            }
            
            if (isHandleOccupied(intermediateTableId, sourceHandle2)) {
              console.log('❌ El handle de envío de la tabla intermedia ya está ocupado:', sourceHandle2);
              return;
            }
            
            console.log('🔗 Posiciones calculadas - sourceX:', sourceNode?.position.x, 'targetX:', targetNode?.position.x, 'intermediateX:', intermediateX, 'intermediateY:', intermediateY);
            console.log('🔗 Handles asignados - Edge1:', sourceHandle1, '->', targetHandle1, '| Edge2:', sourceHandle2, '->', targetHandle2);
            
            // Crear dos edges: uno desde cada clase a la tabla intermedia
            // Edge 1: Desde la primera clase hacia la clase intermedia
            // NO incluir multiplicity en data, se maneja automáticamente con updateHandleMultiplicity
            const edge1 = {
              ...connection,
              sourceHandle: sourceHandle1,
              target: intermediateTableId,
              targetHandle: targetHandle1,
              type: 'umlRelationship',
              data: {
                type: 'association',
                label: 'asociación'
              }
            };
            
            // Edge 2: Desde la clase intermedia hacia la segunda clase
            // NO incluir multiplicity en data, se maneja automáticamente con updateHandleMultiplicity
            // Usar addEdge para que React Flow genere el ID con el mismo patrón
            const edge2 = {
              source: intermediateTableId,
              sourceHandle: sourceHandle2,
              target: connection.target,
              targetHandle: targetHandle2,
              type: 'umlRelationship',
              data: {
                type: 'association',
                label: 'asociación'
              }
            };
            
            console.log('🔗 Creando edge 1:', edge1);
            console.log('🔗 Creando edge 2:', edge2);

            setEdges((eds) => {
              // Crear ambas conexiones usando addEdge para que React Flow genere IDs consistentes
              const edgesAfterFirst = addEdge(edge1, eds);
              const edgesAfterSecond = addEdge(edge2, edgesAfterFirst);
              return edgesAfterSecond;
            });

            // Autoasignar multiplicidades para association-class
            // Nodos normales: multiplicidad "1" (usando los handles que el usuario seleccionó)
            updateHandleMultiplicity(connection.source, sourceHandle1, '1');
            updateHandleMultiplicity(connection.target, targetHandle2, '1');
            // Tabla intermedia: multiplicidad "1..*" en ambos handles usados
            updateHandleMultiplicity(intermediateTableId, targetHandle1, '1..*');
            updateHandleMultiplicity(intermediateTableId, sourceHandle2, '1..*');
            
            console.log('✅ Asociación-clase creada - Handles usados:');
            console.log('  Nodo fuente:', sourceHandle1, '(seleccionado por usuario)');
            console.log('  Tabla intermedia recibir:', targetHandle1);
            console.log('  Tabla intermedia enviar:', sourceHandle2);
            console.log('  Nodo destino:', targetHandle2, '(seleccionado por usuario)');
          } else {
            // Comportamiento normal para otros tipos de relación
            const edgeWithData = {
              ...connection,
              type: 'umlRelationship',
              data: {
                type: drawingMode,
                label: getRelationshipLabel(drawingMode)
              }
            };
            console.log('🔍 onConnect - Creating edge with data:', edgeWithData.data);
            console.log('🔍 onConnect - Edge type:', edgeWithData.type);
            
            // Debug específico para herencia
            if (drawingMode === 'generalization') {
              console.log('🔺 onConnect - HERENCIA: Creando edge con triángulo hueco');
            }
            
            setEdges((eds) => addEdge(edgeWithData, eds));

            // Autoasignar multiplicidades según el tipo de relación
            if (drawingMode === 'composition') {
              // Composición: source: '1..*', target: '1'
              updateHandleMultiplicity(connection.source, connection.sourceHandle || '', '1..*');
              updateHandleMultiplicity(connection.target, connection.targetHandle || '', '1');
            } else if (drawingMode === 'aggregation') {
              // Agregación: source: '0..*', target: '1'
              updateHandleMultiplicity(connection.source, connection.sourceHandle || '', '0..*');
              updateHandleMultiplicity(connection.target, connection.targetHandle || '', '1');
            }
            // Para 'association' y 'generalization', no autoasignar (será configurable)
          }
        } else {
          console.log('🔍 onConnect - Modo no válido, usando edge por defecto');
          setEdges((eds) => addEdge(connection, eds));
        }
        } else {
          if (sourceHandleOccupied) {
            console.log('❌ Handle ya en uso - Source:', connection.source, 'Handle:', connection.sourceHandle);
          }
          if (targetHandleOccupied) {
            console.log('❌ Handle ya en uso - Target:', connection.target, 'Handle:', connection.targetHandle);
          }
          console.log('❌ No se puede crear el edge: handle ya está en uso');
        }
    },
    [edges, drawingMode, nodes]
  );

  // Acciones de nodos UML
  const addUMLClass = useCallback((classData: UMLClass) => {
    // Asegurar que el nodo tenga handles inicializados (si no los tiene)
    const classWithHandles: UMLClass = {
      ...classData,
      handles: classData.handles || createInitialHandles()
    };
    
    const newNode: Node = {
      id: classWithHandles.id,
      type: 'umlClass',
      position: classWithHandles.position,
      data: classWithHandles as any // Cast to any to avoid type conflicts
    };
    setNodes((nds) => [...nds, newNode]);
  }, [createInitialHandles]);

  const updateUMLClass = useCallback((id: string, data: Partial<UMLClass>) => {
    setNodes((nds) => nds.map(node => 
      node.id === id ? { ...node, data: { ...node.data, ...data } } : node
    ));
  }, []);

  const deleteUMLClass = useCallback((id: string) => {
    setNodes((nds) => nds.filter(node => node.id !== id));
    setEdges((eds) => eds.filter(edge => 
      edge.source !== id && edge.target !== id
    ));
    if (selectedNode === id) {
      setSelectedNode(null);
    }
  }, [selectedNode]);

  // Acciones de relaciones UML
  const addUMLRelationship = useCallback((relationship: UMLRelationship) => {
    // Buscar handles disponibles en el nodo origen y destino (3 handles por lado = 12 source, 12 target)
    const sourceHandles = [
      'left-top-source', 'left-center-source', 'left-bottom-source',
      'right-top-source', 'right-center-source', 'right-bottom-source',
      'top-left-source', 'top-center-source', 'top-right-source',
      'bottom-left-source', 'bottom-center-source', 'bottom-right-source'
    ];
    const targetHandles = [
      'left-top-target', 'left-center-target', 'left-bottom-target',
      'right-top-target', 'right-center-target', 'right-bottom-target',
      'top-left-target', 'top-center-target', 'top-right-target',
      'bottom-left-target', 'bottom-center-target', 'bottom-right-target'
    ];
    
    // Encontrar el primer handle source disponible
    const availableSourceHandle = sourceHandles.find(handleId => 
      !edges.some(edge => edge.source === relationship.sourceClassId && edge.sourceHandle === handleId)
    );
    
    // Encontrar el primer handle target disponible
    const availableTargetHandle = targetHandles.find(handleId => 
      !edges.some(edge => edge.target === relationship.targetClassId && edge.targetHandle === handleId)
    );
    
    // Solo crear el edge si hay handles disponibles
    if (availableSourceHandle && availableTargetHandle) {
      const newEdge: Edge = {
        id: relationship.id,
        type: 'umlRelationship',
        source: relationship.sourceClassId,
        target: relationship.targetClassId,
        sourceHandle: availableSourceHandle,
        targetHandle: availableTargetHandle,
        data: relationship as any // Cast to any to avoid type conflicts
      };
      setEdges((eds) => [...eds, newEdge]);
    } else {
      console.log('No available handles. Cannot create edge for relationship:', relationship.id);
    }
  }, [edges]);

  const updateUMLRelationship = useCallback((id: string, data: Partial<UMLRelationship>) => {
    setEdges((eds) => eds.map(edge => 
      edge.id === id ? { ...edge, data: { ...edge.data, ...data } } : edge
    ));
  }, []);

  const deleteUMLRelationship = useCallback((id: string) => {
    setEdges((eds) => eds.filter(edge => edge.id !== id));
  }, []);

  // Acciones del menú contextual
  const addAttributeToClass = useCallback((classId: string) => {
    const node = nodes.find(n => n.id === classId);
    if (node && node.data) {
      const classData = node.data as unknown as UMLClass;
      const newAttribute = {
        id: `attr-${Date.now()}`,
        name: 'nuevoAtributo',
        type: 'string',
        visibility: 'private' as const,
        isStatic: false
      };
      
      const updatedClass = {
        ...classData,
        attributes: [...classData.attributes, newAttribute]
      };
      
      updateUMLClass(classId, updatedClass);
    }
  }, [nodes, updateUMLClass]);

  const copyClass = useCallback((classId: string) => {
    const node = nodes.find(n => n.id === classId);
    if (node && node.data) {
      const classData = node.data as unknown as UMLClass;
      setCopiedClass(classData);
      console.log('Class copied:', classData.name);
    }
  }, [nodes]);

  const pasteClass = useCallback((position: { x: number; y: number }) => {
    if (copiedClass) {
      const newClassId = `class-${Date.now()}`;
      const newClass: UMLClass = {
        ...copiedClass,
        id: newClassId,
        name: `${copiedClass.name}_Copy`,
        position: position,
        handles: createInitialHandles() // Resetear handles al copiar (sin multiplicidad)
      };
      
      addUMLClass(newClass);
      console.log('Class pasted:', newClass.name);
    }
  }, [copiedClass, addUMLClass, createInitialHandles]);

  // Acciones de modo de dibujo
  const handleCanvasClick = useCallback((event: any) => {
    console.log('handleCanvasClick called with:', event);
    console.log('drawingMode is:', drawingMode);
    
    // Solo procesar si estamos en modo de dibujo de clase (no en modo select)
    if (drawingMode === 'class') {
      const { x, y } = event;
      
      console.log(`Creating new class at position: x=${x}, y=${y}`);
      
      const newClassId = `class-${Date.now()}`;
      const newClass: UMLClass = {
        id: newClassId,
        name: 'NuevaClase',
        attributes: [],
        methods: [],
        position: { x, y },
        style: defaultClassStyle,
        handles: createInitialHandles() // Inicializar handles sin multiplicidad
      };
      
      const newNode: Node = {
        id: newClassId,
        type: 'umlClass',
        position: { x, y },
        data: newClass as any // Cast to any to avoid type conflicts
      };
      
      console.log('Adding node:', newNode);
      setNodes(prev => [...prev, newNode]);
      
      // Resetear el modo de dibujo después de crear el nodo
      console.log('Resetting drawing mode after creating class');
      setDrawingMode(null);
      
      // Deseleccionar cualquier nodo seleccionado
      setSelectedNode(null);
    }
  }, [drawingMode, defaultClassStyle]);

  // Utilidades
  const clearSelection = useCallback(() => {
    setSelectedNode(null);
    setSelectedEdge(null);
  }, []);

  // Manejar selección de nodos para relaciones
  const handleNodeClickForRelationship = useCallback((nodeId: string) => {
    // Solo procesar si estamos en modo de relación (no en modo select o class)
    if (!drawingMode || drawingMode === 'class' || drawingMode === 'association-class' || drawingMode === 'select') {
      return;
    }
    if (!relationshipSource) {
      // Primera selección: nodo origen
      setRelationshipSource(nodeId);
      setSelectedNode(nodeId);
    } else if (relationshipSource !== nodeId) {
        // Segunda selección: nodo destino
        // Buscar handles disponibles en el nodo origen y destino (3 handles por lado = 12 source, 12 target)
        const sourceHandles = [
          'left-top-source', 'left-center-source', 'left-bottom-source',
          'right-top-source', 'right-center-source', 'right-bottom-source',
          'top-left-source', 'top-center-source', 'top-right-source',
          'bottom-left-source', 'bottom-center-source', 'bottom-right-source'
        ];
        const targetHandles = [
          'left-top-target', 'left-center-target', 'left-bottom-target',
          'right-top-target', 'right-center-target', 'right-bottom-target',
          'top-left-target', 'top-center-target', 'top-right-target',
          'bottom-left-target', 'bottom-center-target', 'bottom-right-target'
        ];
        
        // Encontrar el primer handle source disponible
        const availableSourceHandle = sourceHandles.find(handleId => 
          !edges.some(edge => edge.source === relationshipSource && edge.sourceHandle === handleId)
        );
        
        // Encontrar el primer handle target disponible
        const availableTargetHandle = targetHandles.find(handleId => 
          !edges.some(edge => edge.target === nodeId && edge.targetHandle === handleId)
        );
        
        // Solo crear el edge si hay handles disponibles
        if (availableSourceHandle && availableTargetHandle) {
          const newEdgeId = `edge-${Date.now()}`;
          console.log('🔍 Creating edge with drawingMode:', drawingMode);
          
          const newEdge: Edge = {
            id: newEdgeId,
            source: relationshipSource,
            target: nodeId,
            sourceHandle: availableSourceHandle,
            targetHandle: availableTargetHandle,
            type: 'umlRelationship',
            data: {
              type: drawingMode,
              label: getRelationshipLabel(drawingMode)
            }
          };
          
          console.log('🔍 New edge data:', newEdge.data);
          console.log('🔍 drawingMode value:', drawingMode);
          console.log('🔍 getRelationshipLabel result:', getRelationshipLabel(drawingMode));
          
          setEdges(prev => [...prev, newEdge]);
          
          // Resetear el modo de dibujo y selección
          console.log('🔄 Resetting drawing mode after creating relationship');
          setDrawingMode(null);
          setRelationshipSource(null);
          setSelectedNode(null);
          console.log('✅ Drawing mode reset completed');
      } else {
        alert('Todos los handles están ocupados. Elimina un edge existente o usa otro nodo.');
      }
    }
  }, [drawingMode, relationshipSource, edges, setDrawingMode]);

  // Funciones de persistencia - GUARDAR DIAGRAMA

  // 1.1 Función de serialización: convierte el estado del diagrama a JSON
  const exportDiagramToJSON = useCallback((): string => {
    const diagramState = {
      version: '1.0',
      diagramType: 'uml-class-diagram',
      timestamp: new Date().toISOString(),
      nodes: nodes.map(node => ({
        id: node.id,
        type: node.type,
        position: node.position,
        data: node.data
      })),
      edges: edges.map(edge => ({
        id: edge.id,
        type: edge.type,
        source: edge.source,
        target: edge.target,
        sourceHandle: edge.sourceHandle,
        targetHandle: edge.targetHandle,
        data: edge.data
      }))
    };
    
    return JSON.stringify(diagramState, null, 2);
  }, [nodes, edges]);

  // 1.2 Función de guardado: guarda el diagrama en el backend
  const saveDiagram = useCallback(async (projectId: number): Promise<void> => {
    try {
      // Serializar el estado actual del diagrama
      const diagramJSON = exportDiagramToJSON();
      
      // Comparar con el último estado guardado para evitar guardados duplicados
      if (diagramJSON === lastSavedStateRef.current) {
        console.log('💾 No hay cambios desde el último guardado, omitiendo...');
        return;
      }

      // Llamar al servicio para guardar en el backend
      await DiagramService.updateDiagramContent(projectId, diagramJSON);
      
      // Actualizar la referencia del último estado guardado
      lastSavedStateRef.current = diagramJSON;
      
      // Para propósitos de prueba: generar y descargar archivo JSON
      try {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const filename = `diagrama-uml-proyecto-${projectId}-${timestamp}.json`;
        
        // Crear Blob del JSON
        const blob = new Blob([diagramJSON], { type: 'application/json' });
        
        // Crear URL temporal
        const url = URL.createObjectURL(blob);
        
        // Crear elemento <a> para descargar
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.style.display = 'none';
        
        // Agregar al DOM, hacer clic y remover
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Limpiar URL temporal
        URL.revokeObjectURL(url);
        
        console.log('📥 Archivo JSON descargado:', filename);
      } catch (downloadError) {
        // Si falla la descarga, solo loguear pero no fallar el guardado
        console.warn('⚠️ No se pudo descargar el archivo JSON (solo para pruebas):', downloadError);
      }
      
      console.log('✅ Diagrama guardado exitosamente en el proyecto:', projectId);
    } catch (error) {
      console.error('❌ Error al guardar diagrama:', error);
      throw error;
    }
  }, [exportDiagramToJSON]);

  // Función de importación: carga un diagrama desde JSON string
  const importDiagramFromJSON = useCallback((jsonString: string): void => {
    try {
      // Parsear el JSON
      const diagramState = JSON.parse(jsonString);
      
      // Validar estructura básica
      if (!diagramState || typeof diagramState !== 'object') {
        throw new Error('El JSON no tiene una estructura válida');
      }
      
      // Restaurar nodos si existen
      if (diagramState.nodes && Array.isArray(diagramState.nodes)) {
        setNodes(diagramState.nodes);
        console.log(`✅ ${diagramState.nodes.length} nodo(s) cargado(s)`);
      } else {
        console.warn('⚠️ No se encontraron nodos en el JSON, iniciando con canvas vacío');
        setNodes([]);
      }
      
      // Restaurar edges si existen
      if (diagramState.edges && Array.isArray(diagramState.edges)) {
        setEdges(diagramState.edges);
        console.log(`✅ ${diagramState.edges.length} relación(es) cargada(s)`);
      } else {
        console.warn('⚠️ No se encontraron relaciones en el JSON');
        setEdges([]);
      }
      
      // Actualizar referencia del último estado guardado
      lastSavedStateRef.current = jsonString;
      
      console.log('✅ Diagrama importado correctamente desde JSON');
    } catch (error) {
      console.error('❌ Error al importar diagrama desde JSON:', error);
      throw new Error(`Error al importar diagrama: ${error instanceof Error ? error.message : 'Formato JSON inválido'}`);
    }
  }, []);

  const value: DiagramContextType = {
    nodes,
    edges,
    selectedNode,
    drawingMode,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addUMLClass,
    updateUMLClass,
    deleteUMLClass,
    addAttributeToClass,
    copyClass,
    pasteClass,
    addUMLRelationship,
    updateUMLRelationship,
    deleteUMLRelationship,
    setDrawingMode,
    handleCanvasClick,
    handleNodeClickForRelationship,
    selectedEdge,
    setSelectedNode,
    setSelectedEdge,
    clearSelection,
    updateHandleMultiplicity,
    getHandleMultiplicity,
    saveDiagram,
    exportDiagramToJSON,
    importDiagramFromJSON,
    defaultClassStyle
  };

  return (
    <DiagramContext.Provider value={value}>
      {children}
    </DiagramContext.Provider>
  );
};