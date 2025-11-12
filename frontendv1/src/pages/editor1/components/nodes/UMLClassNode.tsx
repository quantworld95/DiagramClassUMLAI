import React, { useState, useEffect } from 'react';
import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { UMLClass, HandleConfig } from '../../types/uml.types';
import { useDiagramContext } from '../../context/DiagramContext';
import { MoreVertical, Plus, Trash2, Copy, Clipboard, ArrowUp, ArrowDown, X } from 'lucide-react';

interface UMLClassNodeProps extends NodeProps {
  data: UMLClass & Record<string, unknown>;
}

/**
 * Nodo personalizado para clases UML
 * Renderiza una caja de clase UML con atributos y métodos
 */
const UMLClassNode: React.FC<UMLClassNodeProps> = ({ data, selected }) => {
  const { name, attributes, methods, style, handles } = data;
  const { deleteUMLClass, updateUMLClass, handleNodeClickForRelationship, drawingMode } = useDiagramContext();

  // Función auxiliar para obtener la multiplicidad de un handle
  const getHandleMultiplicity = (handleId: string): string | undefined => {
    if (!handles) return undefined;
    const handle = handles.find(h => h.id === handleId);
    return handle?.multiplicidad;
  };

  // Función auxiliar para obtener la posición del label de multiplicidad según el lado y posición del handle
  const getMultiplicityLabelStyle = (handleId: string, handleStyle: React.CSSProperties): React.CSSProperties => {
    // Determinar el lado del handle basándose en su ID
    if (handleId.includes('left-')) {
      // Handles izquierdos: label a la izquierda del handle
      const baseStyle: React.CSSProperties = {
        left: '-35px',
        transform: 'translateY(-50%)'
      };
      // Copiar la posición vertical del handle (top o bottom)
      if (handleStyle.top) baseStyle.top = handleStyle.top;
      if (handleStyle.bottom) baseStyle.bottom = handleStyle.bottom;
      return baseStyle;
    } else if (handleId.includes('right-')) {
      // Handles derechos: label a la derecha del handle
      const baseStyle: React.CSSProperties = {
        right: '-35px',
        transform: 'translateY(-50%)'
      };
      // Copiar la posición vertical del handle (top o bottom)
      if (handleStyle.top) baseStyle.top = handleStyle.top;
      if (handleStyle.bottom) baseStyle.bottom = handleStyle.bottom;
      return baseStyle;
    } else if (handleId.includes('top-')) {
      // Handles superiores: label arriba del handle
      const baseStyle: React.CSSProperties = {
        top: '-25px',
        transform: 'translateX(-50%)'
      };
      // Copiar la posición horizontal del handle (left o right)
      if (handleStyle.left) baseStyle.left = handleStyle.left;
      if (handleStyle.right) baseStyle.right = handleStyle.right;
      return baseStyle;
    } else if (handleId.includes('bottom-')) {
      // Handles inferiores: label abajo del handle
      const baseStyle: React.CSSProperties = {
        bottom: '-25px',
        transform: 'translateX(-50%)'
      };
      // Copiar la posición horizontal del handle (left o right)
      if (handleStyle.left) baseStyle.left = handleStyle.left;
      if (handleStyle.right) baseStyle.right = handleStyle.right;
      return baseStyle;
    }
    return {};
  };

  // Helper component para renderizar el label de multiplicidad
  const MultiplicityLabel: React.FC<{ handleId: string; handleStyle: React.CSSProperties }> = ({ handleId, handleStyle }) => {
    const multiplicity = getHandleMultiplicity(handleId);
    if (!multiplicity) return null;
    
    return (
      <div
        style={{
          position: 'absolute',
          ...getMultiplicityLabelStyle(handleId, handleStyle),
          fontSize: '11px',
          color: '#666',
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
          zIndex: 10,
          fontWeight: 700
        }}
      >
        {multiplicity}
      </div>
    );
  };
  const [showMenu, setShowMenu] = useState(false);
  const [showAddAttribute, setShowAddAttribute] = useState(false);
  const [editingAttribute, setEditingAttribute] = useState<string | null>(null);
  const [selectedAttribute, setSelectedAttribute] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newAttribute, setNewAttribute] = useState({
    text: ''
  });

  const handleMenuToggle = (event: React.MouseEvent) => {
    event.stopPropagation();
    setShowMenu(!showMenu);
  };

  const handleAddAttribute = () => {
    setShowAddAttribute(true);
    setShowMenu(false);
  };

  const handleDeleteClass = () => {
    deleteUMLClass(data.id);
    setShowMenu(false);
  };

  const handleCopyClass = () => {
    console.log('Copy class clicked for node:', data.id);
    setShowMenu(false);
  };

  const handlePasteClass = () => {
    console.log('Paste class clicked for node:', data.id);
    setShowMenu(false);
  };

  const handleAttributeChange = (value: string) => {
    setNewAttribute({ text: value });
  };

  const handleAttributeBlur = () => {
    if (newAttribute.text.trim()) {
      // Parsear el texto para extraer nombre y tipo
      const text = newAttribute.text.trim();
      const colonIndex = text.indexOf(':');
      
      let name = text;
      let type = 'string';
      
      if (colonIndex > 0) {
        name = text.substring(0, colonIndex).trim();
        type = text.substring(colonIndex + 1).trim() || 'string';
      }
      
      if (name) {
        const attribute = {
          id: `attr-${Date.now()}`,
          name: name,
          type: type,
          visibility: 'private' as const,
          isStatic: false
        };

        const updatedClass = {
          ...data,
          attributes: [...attributes, attribute]
        };

        updateUMLClass(data.id, updatedClass);
      }
    }
    
    // Resetear y ocultar el input
    setNewAttribute({ text: '' });
    setShowAddAttribute(false);
  };

  const handleAttributeSelect = (attributeId: string) => {
    console.log('Attribute selected:', attributeId);
    setSelectedAttribute(attributeId);
  };

  const handleTitleDoubleClick = () => {
    setEditingTitle(true);
    setNewTitle(name);
  };

  const handleTitleBlur = () => {
    if (newTitle.trim() && newTitle.trim() !== name) {
      const updatedClass = {
        ...data,
        name: newTitle.trim()
      };
      updateUMLClass(data.id, updatedClass);
    }
    setEditingTitle(false);
    setNewTitle('');
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleTitleBlur();
    }
    if (e.key === 'Escape') {
      setEditingTitle(false);
      setNewTitle('');
    }
  };

  const handleAttributeDoubleClick = (attributeId: string) => {
    const attribute = attributes.find(attr => attr.id === attributeId);
    if (attribute) {
      setEditingAttribute(attributeId);
      setNewAttribute({ text: `${attribute.name}: ${attribute.type}` });
    }
  };

  const handleEditAttributeBlur = () => {
    if (editingAttribute && newAttribute.text.trim()) {
      const text = newAttribute.text.trim();
      const colonIndex = text.indexOf(':');
      
      let name = text;
      let type = 'string';
      
      if (colonIndex > 0) {
        name = text.substring(0, colonIndex).trim();
        type = text.substring(colonIndex + 1).trim() || 'string';
      }
      
      if (name) {
        const updatedAttributes = attributes.map(attr => 
          attr.id === editingAttribute 
            ? { ...attr, name, type }
            : attr
        );
        
        const updatedClass = {
          ...data,
          attributes: updatedAttributes
        };
        
        updateUMLClass(data.id, updatedClass);
      }
    }
    
    // Resetear y ocultar la edición
    setNewAttribute({ text: '' });
    setEditingAttribute(null);
  };

  const handleAddAttributeAfter = (afterAttributeId: string) => {
    setShowAddAttribute(true);
    setSelectedAttribute(afterAttributeId);
  };

  const handleDeleteAttribute = (attributeId: string) => {
    const updatedAttributes = attributes.filter(attr => attr.id !== attributeId);
    const updatedClass = {
      ...data,
      attributes: updatedAttributes
    };
    updateUMLClass(data.id, updatedClass);
    setSelectedAttribute(null);
  };

  const handleMoveAttributeUp = (attributeId: string) => {
    const currentIndex = attributes.findIndex(attr => attr.id === attributeId);
    if (currentIndex > 0) {
      const newAttributes = [...attributes];
      [newAttributes[currentIndex - 1], newAttributes[currentIndex]] = 
      [newAttributes[currentIndex], newAttributes[currentIndex - 1]];
      
      const updatedClass = {
        ...data,
        attributes: newAttributes
      };
      updateUMLClass(data.id, updatedClass);
    }
  };

  const handleMoveAttributeDown = (attributeId: string) => {
    const currentIndex = attributes.findIndex(attr => attr.id === attributeId);
    if (currentIndex < attributes.length - 1) {
      const newAttributes = [...attributes];
      [newAttributes[currentIndex], newAttributes[currentIndex + 1]] = 
      [newAttributes[currentIndex + 1], newAttributes[currentIndex]];
      
      const updatedClass = {
        ...data,
        attributes: newAttributes
      };
      updateUMLClass(data.id, updatedClass);
    }
  };

  // Efecto para cerrar el menú al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = () => {
      if (showMenu) {
        setShowMenu(false);
      }
      if (selectedAttribute) {
        setSelectedAttribute(null);
      }
      if (editingAttribute) {
        handleEditAttributeBlur();
      }
      if (editingTitle) {
        handleTitleBlur();
      }
    };

    if (showMenu || selectedAttribute || editingAttribute || editingTitle) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [showMenu, selectedAttribute, editingAttribute, editingTitle]);


  const handleNodeClick = (e: React.MouseEvent) => {
    // Solo manejar la selección si estamos en modo de relación
    if (drawingMode && drawingMode !== 'class' && drawingMode !== 'association-class') {
      e.stopPropagation();
      handleNodeClickForRelationship(data.id);
    }
    // Si no estamos en modo de relación, no hacer nada especial
    // React Flow manejará la selección normalmente
  };

  return (
    <div
      className={`uml-class-node ${selected ? 'uml-class-node-selected' : ''}`}
      style={{
        borderColor: style.borderColor,
        borderWidth: `${style.borderWidth}px`,
        fontSize: `${style.fontSize}px`,
        fontFamily: style.fontFamily,
        backgroundColor: style.backgroundColor,
        minWidth: '200px',
        minHeight: '140px',
        cursor: drawingMode && drawingMode !== 'class' ? 'pointer' : 'grab',
        position: 'relative',
        overflow: 'visible'
      }}
      onClick={handleNodeClick}
    >
      {/* Handles bidireccionales para conexiones - 3 por lado = 24 handles totales */}
      
      {/* Left side - 3 handles (top, center, bottom) */}
      <Handle
        id="left-top-source"
        type="source"
        position={Position.Left}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          left: '-4px',
          top: '15%'
        }}
      />
      <MultiplicityLabel handleId="left-top-source" handleStyle={{ left: '-4px', top: '8%' }} />
      <Handle
        id="left-top-target"
        type="target"
        position={Position.Left}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          left: '-4px',
          top: '15%'
        }}
      />
      <MultiplicityLabel handleId="left-top-target" handleStyle={{ left: '-4px', top: '15%' }} />
      <Handle
        id="left-center-source"
        type="source"
        position={Position.Left}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          left: '-4px',
          top: '50%',
          //transform: 'translateY(-50%)'
        }}
      />
      <MultiplicityLabel handleId="left-center-source" handleStyle={{ left: '-4px', top: '50%' }} />
      <Handle
        id="left-center-target"
        type="target"
        position={Position.Left}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          left: '-4px',
          top: '50%',
        //  transform: 'translateY(-50%)'
        }}
      />
      <MultiplicityLabel handleId="left-center-target" handleStyle={{ left: '-4px', top: '50%' }} />
      <Handle
        id="left-bottom-source"
        type="source"
        position={Position.Left}
        style={{
          background: '#8b5cf6',//green
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          left: '-4px',
          top: '85%'
        }}
      />
      <MultiplicityLabel handleId="left-bottom-source" handleStyle={{ left: '-4px', top: '85%' }} />
      <Handle
        id="left-bottom-target"
        type="target"
        position={Position.Left}
        style={{
          background: '#8b5cf6', //blue
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          left: '-4px',
          top: '85%'
        }}
      />
      <MultiplicityLabel handleId="left-bottom-target" handleStyle={{ left: '-4px', top: '85%' }} />
      
      {/* Right side - 3 handles (top, center, bottom) */}
      <Handle
        id="right-top-source"
        type="source"
        position={Position.Right}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          right: '-4px',
          top: '15%'
        }}
      />
      <MultiplicityLabel handleId="right-top-source" handleStyle={{ right: '-4px', top: '15%' }} />
      <Handle
        id="right-top-target"
        type="target"
        position={Position.Right}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          right: '-4px',
          top: '15%'
        }}
      />
      <MultiplicityLabel handleId="right-top-target" handleStyle={{ right: '-4px', top: '15%' }} />
      <Handle
        id="right-center-source"
        type="source"
        position={Position.Right}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          right: '-4px',
          top: '50%',
        //  transform: 'translateY(-50%)'
        }}
      />
      <MultiplicityLabel handleId="right-center-source" handleStyle={{ right: '-4px', top: '50%' }} />
      <Handle
        id="right-center-target"
        type="target"
        position={Position.Right}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          right: '-4px',
          top: '50%',
        //  transform: 'translateY(-50%)'
        }}
      />
      <MultiplicityLabel handleId="right-center-target" handleStyle={{ right: '-4px', top: '50%' }} />
      <Handle
        id="right-bottom-source"
        type="source"
        position={Position.Right}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          right: '-4px',
          top: '85%'
        }}
      />
      <MultiplicityLabel handleId="right-bottom-source" handleStyle={{ right: '-4px', top: '85%' }} />
      <Handle
        id="right-bottom-target"
        type="target"
        position={Position.Right}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          right: '-4px',
          top: '85%'
        }}
      />
      <MultiplicityLabel handleId="right-bottom-target" handleStyle={{ right: '-4px', top: '85%' }} />
      
      {/* Top side - 3 handles (left, center, right) */}
      <Handle
        id="top-left-source"
        type="source"
        position={Position.Top}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          top: '-4px',
          left: '15%'
        }}
      />
      <MultiplicityLabel handleId="top-left-source" handleStyle={{ top: '-4px', left: '15%' }} />
      <Handle
        id="top-left-target"
        type="target"
        position={Position.Top}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          top: '-4px',
          left: '15%'
        }}
      />
      <MultiplicityLabel handleId="top-left-target" handleStyle={{ top: '-4px', left: '15%' }} />
      <Handle
        id="top-center-source"
        type="source"
        position={Position.Top}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          top: '-4px',
          left: '50%',
         // transform: 'translateX(-50%)'
        }}
      />
      <MultiplicityLabel handleId="top-center-source" handleStyle={{ top: '-4px', left: '50%' }} />
      <Handle
        id="top-center-target"
        type="target"
        position={Position.Top}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          top: '-4px',
          left: '50%',
        //  transform: 'translateX(-50%)'
        }}
      />
      <MultiplicityLabel handleId="top-center-target" handleStyle={{ top: '-4px', left: '50%' }} />
      <Handle
        id="top-right-source"
        type="source"
        position={Position.Top}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          top: '-4px',
          left: '85%'
        }}
      />
      <MultiplicityLabel handleId="top-right-source" handleStyle={{ top: '-4px', left: '85%' }} />
      <Handle
        id="top-right-target"
        type="target"
        position={Position.Top}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          top: '-4px',
          left: '85%'
        }}
      />
      <MultiplicityLabel handleId="top-right-target" handleStyle={{ top: '-4px', left: '85%' }} />
      
      {/* Bottom side - 3 handles (left, center, right) */}
      <Handle
        id="bottom-left-source"
        type="source"
        position={Position.Bottom}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          bottom: '-4px',
          left: '15%'
        }}
      />
      <MultiplicityLabel handleId="bottom-left-source" handleStyle={{ bottom: '-4px', left: '15%' }} />
      <Handle
        id="bottom-left-target"
        type="target"
        position={Position.Bottom}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          bottom: '-4px',
          left: '15%'
        }}
      />
      <MultiplicityLabel handleId="bottom-left-target" handleStyle={{ bottom: '-4px', left: '15%' }} />
      <Handle
        id="bottom-center-source"
        type="source"
        position={Position.Bottom}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          bottom: '-4px',
          left: '50%',
        //  transform: 'translateX(-50%)'
        }}
      />
      <MultiplicityLabel handleId="bottom-center-source" handleStyle={{ bottom: '-4px', left: '50%' }} />
      <Handle
        id="bottom-center-target"
        type="target"
        position={Position.Bottom}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          bottom: '-4px',
          left: '50%',
          //transform: 'translateX(-50%)'
        }}
      />
      <MultiplicityLabel handleId="bottom-center-target" handleStyle={{ bottom: '-4px', left: '50%' }} />
      <Handle
        id="bottom-right-source"
        type="source"
        position={Position.Bottom}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          bottom: '-4px',
          left: '85%'
        }}
      />
      <MultiplicityLabel handleId="bottom-right-source" handleStyle={{ bottom: '-4px', left: '85%' }} />
      <Handle
        id="bottom-right-target"
        type="target"
        position={Position.Bottom}
        style={{
          background: '#8b5cf6',
          width: '8px',
          height: '8px',
          border: '2px solid white',
          borderRadius: '50%',
          bottom: '-4px',
          left: '85%'
        }}
      />
      <MultiplicityLabel handleId="bottom-right-target" handleStyle={{ bottom: '-4px', left: '85%' }} />

      {/* Header de la clase con botón de tres puntos */}
      <div
        className="uml-class-header"
        style={{ 
          backgroundColor: style.borderColor,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '0.75rem'
        }}
      >
        {editingTitle ? (
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={handleTitleKeyDown}
            style={{
              background: 'rgba(255,255,255,0.9)',
              border: '1px solid #8b5cf6',
              borderRadius: '0.25rem',
              padding: '0.25rem 0.5rem',
              color: '#374151',
              fontWeight: '600',
              fontSize: '0.875rem',
              flex: 1,
              marginRight: '0.5rem'
            }}
            autoFocus
          />
        ) : (
          <span 
            style={{ 
              color: 'white', 
              fontWeight: '600',
              cursor: 'pointer',
              padding: '0.25rem',
              borderRadius: '0.25rem',
              flex: 1,
              marginRight: '0.5rem'
            }}
            onDoubleClick={handleTitleDoubleClick}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            {name}
          </span>
        )}
        <button
          onClick={handleMenuToggle}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            padding: '0.25rem',
            borderRadius: '0.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <MoreVertical size={16} />
        </button>
      </div>

      {/* Menú desplegable */}
      {showMenu && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            right: '0',
            zIndex: 1000,
            background: 'white',
            border: '1px solid #d1d5db',
            borderRadius: '0.5rem',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            minWidth: '150px',
            padding: '0.25rem 0'
          }}
        >
          <div
            onClick={handleAddAttribute}
            style={{
              padding: '0.5rem 0.75rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.875rem',
              color: '#374151'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Plus size={16} />
            Add Attribute
          </div>
          <div
            onClick={handleDeleteClass}
            style={{
              padding: '0.5rem 0.75rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.875rem',
              color: '#dc2626'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fef2f2'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Trash2 size={16} />
            Delete Class
          </div>
          <div
            onClick={handleCopyClass}
            style={{
              padding: '0.5rem 0.75rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.875rem',
              color: '#374151'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Copy size={16} />
            Copy Class
          </div>
          <div
            onClick={handlePasteClass}
            style={{
              padding: '0.5rem 0.75rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.875rem',
              color: '#374151'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <Clipboard size={16} />
            Paste Class
          </div>
        </div>
      )}

      {/* Separador */}
      <div className="uml-class-separator" />

      {/* Atributos - siempre mostrar la sección */}
      <div className="uml-class-attributes">
        {attributes.length > 0 ? (
          attributes.map((attr, index) => (
            <div key={attr.id || index} className="uml-class-attribute-container">
              {editingAttribute === (attr.id || index) ? (
                // Modo de edición
                <div className="uml-class-item uml-class-add-attribute">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', width: '100%' }}>
                    <span className="uml-class-visibility" style={{ fontSize: '10px' }}>-</span>
                    <input
                      type="text"
                      value={newAttribute.text}
                      onChange={(e) => handleAttributeChange(e.target.value)}
                      onBlur={handleEditAttributeBlur}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleEditAttributeBlur();
                        }
                        if (e.key === 'Escape') {
                          setNewAttribute({ text: '' });
                          setEditingAttribute(null);
                        }
                      }}
                      style={{
                        flex: 1,
                        padding: '1px 3px',
                        border: '1px solid #8b5cf6',
                        borderRadius: '1px',
                        fontSize: '0.875rem',
                        height: '20px',
                        background: 'white'
                      }}
                      autoFocus
                    />
                  </div>
                </div>
              ) : (
                // Modo de visualización
                <div 
                  className={`uml-class-item ${selectedAttribute === (attr.id || index) ? 'uml-class-item-selected' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    handleAttributeSelect(String(attr.id || index));
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    handleAttributeDoubleClick(String(attr.id || index));
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <span className="uml-class-visibility">
                    {attr.visibility === 'public' ? '+' : 
                     attr.visibility === 'private' ? '-' : '-'}
                  </span>
                  <span>
                    {attr.name ? `${attr.name}: ${attr.type}` : attr.text}
                  </span>
                  {attr.isStatic && (
                    <span className="uml-class-static">static</span>
                  )}
                </div>
              )}
              
              {/* Botones de acción para atributo seleccionado */}
              {selectedAttribute === (attr.id || index) && (
                <div className="uml-class-attribute-actions" style={{ display: 'flex' }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddAttributeAfter(attr.id || String(index));
                    }}
                    className="uml-class-action-btn uml-class-action-add"
                    title="Add attribute"
                  >
                    <Plus size={12} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteAttribute(attr.id || String(index));
                    }}
                    className="uml-class-action-btn uml-class-action-delete"
                    title="Delete attribute"
                  >
                    <X size={12} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMoveAttributeUp(attr.id || String(index));
                    }}
                    className="uml-class-action-btn uml-class-action-up"
                    title="Move up"
                    disabled={index === 0}
                  >
                    <ArrowUp size={12} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleMoveAttributeDown(attr.id || String(index));
                    }}
                    className="uml-class-action-btn uml-class-action-down"
                    title="Move down"
                    disabled={index === attributes.length - 1}
                  >
                    <ArrowDown size={12} />
                  </button>
                </div>
              )}
            </div>
          ))
        ) : (
          !showAddAttribute && attributes.length === 0 && (
            <div className="uml-class-item uml-class-empty">
              <span className="uml-class-visibility">-</span>
              <span>atributo: tipo</span>
            </div>
          )
        )}
        
        {/* Input para agregar nuevo atributo */}
        {showAddAttribute && (
          <div className="uml-class-item uml-class-add-attribute">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', width: '100%' }}>
              <span className="uml-class-visibility" style={{ fontSize: '10px' }}>-</span>
              <input
                type="text"
                placeholder="nombre: tipo"
                value={newAttribute.text}
                onChange={(e) => handleAttributeChange(e.target.value)}
                onBlur={handleAttributeBlur}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAttributeBlur();
                  }
                  if (e.key === 'Escape') {
                    setNewAttribute({ text: '' });
                    setShowAddAttribute(false);
                  }
                }}
                style={{
                  flex: 1,
                  padding: '1px 3px',
                  border: '1px solid #8b5cf6',
                  borderRadius: '1px',
                  fontSize: '0.875rem',
                  height: '20px',
                  background: 'white'
                }}
                autoFocus
              />
            </div>
          </div>
        )}
      </div>

      {/* Separador entre atributos y métodos */}
      <div className="uml-class-separator" />

      {/* Métodos - siempre mostrar la sección */}
      <div className="uml-class-methods">
        {methods.length > 0 ? (
          methods.map((method, index) => (
            <div key={method.id || index} className="uml-class-item">
              <span className="uml-class-visibility">
                {method.visibility === 'public' ? '+' : 
                 method.visibility === 'private' ? '-' : '-'}
              </span>
              <span>
                {method.name ? (
                  <>
                    {method.name}(
                    {method.parameters?.map((param, paramIndex) => (
                      <span key={param.id || paramIndex}>
                        {param.name}: {param.type}
                        {paramIndex < (method.parameters?.length || 0) - 1 && ', '}
                      </span>
                    ))}
                    ): {method.returnType}
                  </>
                ) : (
                  method.text
                )}
              </span>
              {method.isStatic && (
                <span className="uml-class-static">static</span>
              )}
              {method.isAbstract && (
                <span className="uml-class-abstract">abstract</span>
              )}
            </div>
          ))
        ) : (
          <div className="uml-class-item uml-class-empty">
            <span className="uml-class-visibility">-</span>
            <span>metodo(): tipo</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default UMLClassNode;