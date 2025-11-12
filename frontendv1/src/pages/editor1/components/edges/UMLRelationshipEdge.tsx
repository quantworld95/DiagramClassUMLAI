import React, { useState, useEffect } from 'react';
import { getBezierPath, EdgeLabelRenderer, useReactFlow } from '@xyflow/react';
import type { EdgeProps } from '@xyflow/react';

interface UMLRelationshipEdgeProps extends EdgeProps {
  data?: {
    type?: string;
    label?: string;
    multiplicity?: string;
    sourceMultiplicity?: string;
    targetMultiplicity?: string;
  };
  interactionWidth?: number;
}

/**
 * Edge personalizado para relaciones UML
 * Renderiza diferentes tipos de relaciones con sus respectivos símbolos
 */
const UMLRelationshipEdge: React.FC<UMLRelationshipEdgeProps> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data = {},
  selected,
  interactionWidth = 20
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [labelText, setLabelText] = useState(data?.label || '');
  const { updateEdge } = useReactFlow();
  
  // Sincronizar el label cuando cambia data
  useEffect(() => {
    if (data?.label !== undefined) {
      setLabelText(data.label);
    }
  }, [data?.label]);
  
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const getEdgeStyle = () => {
    const type = edgeType;
    const baseStyle = {
      strokeWidth: 1,
      fill: 'none',
      filter: 'none',
      strokeLinecap: 'round' as const,
      strokeLinejoin: 'round' as const,
      cursor: 'pointer',
    };

    // Estilos específicos por tipo de relación
    switch (type) {
      case 'generalization':
        return {
          ...baseStyle,
          stroke: selected ? '#3b82f6' : '#6b7280',
          strokeDasharray: 'none',
          opacity: selected ? 1 : 0.8
        };
      
      case 'association':
        return {
          ...baseStyle,
          stroke: selected ? '#3b82f6' : '#6b7280',
          strokeDasharray: 'none',
          opacity: selected ? 1 : 0.8
        };
      
      case 'aggregation':
        return {
          ...baseStyle,
          stroke: selected ? '#3b82f6' : '#6b7280',
          strokeDasharray: 'none',
          opacity: selected ? 1 : 0.8
        };
      
      case 'composition':
        return {
          ...baseStyle,
          stroke: selected ? '#3b82f6' : '#6b7280',
          strokeDasharray: 'none',
          opacity: selected ? 1 : 0.8
        };
      
      default:
        return {
          ...baseStyle,
          stroke: selected ? '#3b82f6' : '#6b7280',
          strokeDasharray: 'none',
          opacity: selected ? 1 : 0.8
        };
    }
  };

  // Renderizar marcadores diferentes para cada tipo de relación
  const renderMarker = () => {
    const type = edgeType;

    switch (type) {
      case 'generalization':
        // Triángulo hueco para herencia (UML estándar) - Tamaño normal, orientación corregida
        return (
          <marker
            id={markerId}
            markerWidth="15"
            markerHeight="15"
            refX="12"
            refY="7.5"
            orient="auto"
            markerUnits="userSpaceOnUse"
            viewBox="0 0 15 15"
          >
            <path
              d="M15,0 L15,15 L0,7.5 z"
              fill="none"
              stroke="#6b7280"
              strokeWidth="2"
            />
          </marker>
        );
      
      case 'association':
        // Flecha simple para asociación
        return (
          <marker
            id={markerId}
            markerWidth="15"
            markerHeight="15"
            refX="14"
            refY="7.5"
            orient="auto"
            markerUnits="userSpaceOnUse"
            viewBox="0 0 15 15"
          >
            <path
              d="M0,0 L0,15 L15,7.5 z"
              fill="#6b7280"
              stroke="#6b7280"
              strokeWidth="1"
            />
          </marker>
        );
      
      case 'aggregation':
        // Diamante hueco para agregación - Color gris, 30% más pequeño
        return (
          <>
            <marker
              id={markerId}
              markerWidth="20"
              markerHeight="20"
              refX="18"
              refY="10"
              orient="auto"
              markerUnits="userSpaceOnUse"
              viewBox="0 0 20 20"
            >
              <path
                d="M0,10 L10,0 L20,10 L10,20 z"
                fill="white"
                stroke="#6b7280"
                strokeWidth="2"
              />
            </marker>
            <marker
              id={`${markerId}-start`}
              markerWidth="20"
              markerHeight="20"
              refX="10"
              refY="10"
              orient="auto"
              markerUnits="userSpaceOnUse"
              viewBox="0 0 20 20"
            >
              <path
                d="M0,10 L10,0 L20,10 L10,20 z"
                fill="white"
                stroke="#6b7280"
                strokeWidth="2"
              />
            </marker>
          </>
        );
      
      case 'composition':
        // Diamante lleno para composición - Color gris, 30% más pequeño
        return (
          <>
            <marker
              id={markerId}
              markerWidth="20"
              markerHeight="20"
              refX="18"
              refY="10"
              orient="auto"
              markerUnits="userSpaceOnUse"
              viewBox="0 0 20 20"
            >
              <path
                d="M0,10 L10,0 L20,10 L10,20 z"
                fill="#6b7280"
                stroke="#6b7280"
                strokeWidth="2"
              />
            </marker>
            <marker
              id={`${markerId}-start`}
              markerWidth="20"
              markerHeight="20"
              refX="10"
              refY="10"
              orient="auto"
              markerUnits="userSpaceOnUse"
              viewBox="0 0 20 20"
            >
              <path
                d="M0,10 L10,0 L20,10 L10,20 z"
                fill="#6b7280"
                stroke="#6b7280"
                strokeWidth="2"
              />
            </marker>
          </>
        );
      
      default:
        return (
          <marker
            id={markerId}
            markerWidth="15"
            markerHeight="15"
            refX="14"
            refY="7.5"
            orient="auto"
            markerUnits="userSpaceOnUse"
            viewBox="0 0 15 15"
          >
            <path
              d="M0,0 L0,15 L15,7.5 z"
              fill="#6b7280"
              stroke="#6b7280"
              strokeWidth="1"
            />
          </marker>
        );
    }
  };

  // Forzar el tipo correcto si viene undefined
  const edgeType = data?.type || 'default';
  const markerId = `arrowhead-${edgeType}-${id}`;
  
  console.log('🔍 UMLRelationshipEdge - edgeType:', edgeType);
  console.log('🔍 UMLRelationshipEdge - markerId:', markerId);
  console.log('🔍 UMLRelationshipEdge - data:', data);
  console.log('🔍 UMLRelationshipEdge - selected:', selected);
  
  // Debug específico para herencia
  if (edgeType === 'generalization') {
    console.log('🔺 HERENCIA - Marcador debería ser triángulo hueco');
    console.log('🔺 HERENCIA - markerId:', markerId);
    console.log('🔺 HERENCIA - markerEnd URL:', `url(#${markerId})`);
    console.log('🔺 HERENCIA - data.type:', data?.type);
  }
  
  console.log('🔍 UMLRelationshipEdge - edgeType after fix:', edgeType);
  
  // Debug: Log para verificar el tipo y marcador
  console.log('🔍 UMLRelationshipEdge - data:', data);
  console.log('🔍 UMLRelationshipEdge - type:', data?.type, 'markerId:', markerId);
  console.log('🔍 UMLRelationshipEdge - markerEnd URL:', `url(#${markerId})`);
  console.log('🔍 UMLRelationshipEdge - markerStart URL:', data?.type === 'aggregation' || data?.type === 'composition' ? `url(#${markerId}-start)` : 'none');

  return (
    <>
      <defs>
        {renderMarker()}
        {/* Marcador de inicio para agregación y composición - Diamante en el origen */}
        {(edgeType === 'aggregation' || edgeType === 'composition') && (
          <marker
            id={`${markerId}-start`}
            markerWidth="18"
            markerHeight="18"
            refX="3"
            refY="9"
            orient="auto"
            markerUnits="userSpaceOnUse"
            viewBox="0 0 18 18"
          >
            <path
              d="M0,9 L9,0 L18,9 L9,18 z"
              fill={edgeType === 'composition' ? '#6b7280' : 'white'}
              stroke="#6b7280"
              strokeWidth="2"
            />
          </marker>
        )}
        
        {/* Marcador de destino para agregación y composición - Sin marcador (línea simple) */}
        {/* No se define marcador para el destino, termina en línea simple */}
      </defs>
      
      {/* Path visible del edge */}
      <path
        id={id}
        style={{
          ...getEdgeStyle(),
          markerEnd: edgeType === 'aggregation' || edgeType === 'composition' ? `url(#${markerId}-start)` : undefined,
          markerStart: edgeType === 'generalization' ? `url(#${markerId})` : undefined
        }}
        d={edgePath}
        className="react-flow__edge-path"
        fill="none"
      />
      
      {/* Debug logs - temporal */}
      {(() => {
        console.log('🔧 FINAL - edgeType:', edgeType);
        console.log('🔧 FINAL - condition:', edgeType === 'aggregation' || edgeType === 'composition');
        console.log('🔧 FINAL - markerEnd aplicado:', edgeType === 'aggregation' || edgeType === 'composition' ? `url(#${markerId}-start)` : undefined);
        console.log('🔧 FINAL - markerStart aplicado:', edgeType === 'generalization' ? `url(#${markerId})` : undefined);
        console.log('🔧 LÓGICA CORREGIDA - Composición/Agregación: diamante en target | Herencia: triángulo en source | Asociación/Clase Asociación: línea simple');
        console.log('🔧 HANDLES BIDIRECCIONALES - sourceX:', sourceX, 'sourceY:', sourceY);
        console.log('🔧 HANDLES BIDIRECCIONALES - targetX:', targetX, 'targetY:', targetY);
        console.log('🔧 HANDLES BIDIRECCIONALES - sourcePosition:', sourcePosition, 'targetPosition:', targetPosition);
        console.log('🔧 MARKER ID:', markerId);
        console.log('🔧 MARKER ID START:', `${markerId}-start`);
        console.log('🔧 RENDERIZANDO MARCADORES:', edgeType);
        return null;
      })()}
      
      
      {/* Path invisible para interacción - debe ir después del path visible */}
      <path
        id={`${id}-interaction`}
        d={edgePath}
        fill="none"
        strokeWidth={Math.max(interactionWidth, 100)}
        className="react-flow__edge-interaction"
        style={{ 
          pointerEvents: 'stroke', 
          stroke: 'transparent',
          cursor: 'pointer'
        }}
      />

      {/* Etiqueta de la relación */}
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            background: 'transparent',
            padding: '4px 8px',
            fontSize: '5px',
            fontWeight: 400,
            pointerEvents: 'auto',
            userSelect: 'none',
            whiteSpace: 'nowrap',
            color: '#000000',
            textAlign: 'center',
            zIndex: 1000
          }}
          className="nodrag nopan"
          onClick={(e) => {
            e.stopPropagation();
            if (!isEditing) {
              setIsEditing(true);
            }
          }}
        >
          {isEditing ? (
            <input
              type="text"
              value={labelText}
              onChange={(e) => setLabelText(e.target.value)}
              onBlur={() => {
                // Guardar el label actualizado en el edge
                const updatedData = {
                  ...data,
                  label: labelText
                };
                console.log('🔵 updateEdge onBlur - id:', id, 'data:', updatedData);
                updateEdge(id, {
                  data: updatedData
                });
                setIsEditing(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  // Guardar el label actualizado en el edge
                  const updatedData = {
                    ...data,
                    label: labelText
                  };
                  console.log('🔵 updateEdge onEnter - id:', id, 'data:', updatedData);
                  updateEdge(id, {
                    data: updatedData
                  });
                  setIsEditing(false);
                }
                if (e.key === 'Escape') {
                  setLabelText(data?.label || '');
                  setIsEditing(false);
                }
              }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: 'white',
                border: '1px solid #8b5cf6',
                borderRadius: '4px',
                padding: '2px 4px',
                fontSize: '8px',
                width: '100px',
                outline: 'none',
                cursor: 'text'
              }}
              autoFocus
            />
          ) : (
            <div
              style={{ cursor: 'pointer' }}
            >
              {labelText || 'conecta con'}
            </div>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
};

export default UMLRelationshipEdge;
