import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { useDiagramContext } from '../../context/DiagramContext';

/**
 * Panel derecho del Editor1
 * Contiene secciones de Estilo y Propiedades
 */
const RightPanel: React.FC = () => {
  const [isStyleExpanded, setIsStyleExpanded] = useState(true);
  const [isPropertiesExpanded, setIsPropertiesExpanded] = useState(true);
  const { selectedNode, selectedEdge, nodes, edges, updateUMLClass, updateHandleMultiplicity, getHandleMultiplicity } = useDiagramContext();
  
  // Estado para manejar atributos y métodos
  const [newAttribute, setNewAttribute] = useState('');
  const [newMethod, setNewMethod] = useState('');

  const fontOptions = ['Inter', 'Roboto', 'Arial', 'Helvetica'];
  const fontSizeOptions = ['12px', '14px', '16px', '18px', '20px', '24px'];
  const backgroundColors = ['#ffffff', '#f0f9ff', '#f0fdf4', '#faf5ff', '#fef2f2'];
  const borderColors = ['#000000', '#8b5cf6', '#3b82f6', '#ef4444', '#6b7280'];
  
  // Opciones para edges
  const lineTypeOptions = [
    { value: 'bezier', label: 'Curva' },
    { value: 'straight', label: 'Recta' }
  ];
  const relationshipTypes = [
    { value: 'generalization', label: 'Herencia' },
    { value: 'association', label: 'Asociación' },
    { value: 'aggregation', label: 'Agregación' },
    { value: 'composition', label: 'Composición' }
  ];
  
  // Obtener datos del elemento seleccionado
  const selectedNodeData = selectedNode ? nodes.find(n => n.id === selectedNode) : null;
  const selectedEdgeData = selectedEdge ? edges.find(e => e.id === selectedEdge) : null;
  
  // Obtener datos de los nodos source y target del edge seleccionado
  const sourceNodeData = selectedEdgeData?.source ? nodes.find(n => n.id === selectedEdgeData.source) : null;
  const targetNodeData = selectedEdgeData?.target ? nodes.find(n => n.id === selectedEdgeData.target) : null;
  
  // Obtener multiplicidades actuales de los handles
  const sourceMultiplicity = selectedEdgeData?.source && selectedEdgeData?.sourceHandle
    ? getHandleMultiplicity(selectedEdgeData.source, selectedEdgeData.sourceHandle)
    : undefined;
  const targetMultiplicity = selectedEdgeData?.target && selectedEdgeData?.targetHandle
    ? getHandleMultiplicity(selectedEdgeData.target, selectedEdgeData.targetHandle)
    : undefined;
  

  // Funciones para manejar atributos y métodos
  const handleAddAttribute = () => {
    if (!selectedNodeData || !newAttribute.trim()) return;
    
    const updatedClass = {
      ...selectedNodeData.data,
      attributes: [...(selectedNodeData.data.attributes || []), { text: newAttribute.trim() }]
    };
    
    updateUMLClass(selectedNodeData.id, updatedClass);
    setNewAttribute('');
  };

  const handleRemoveAttribute = (index: number) => {
    if (!selectedNodeData) return;
    
    const updatedClass = {
      ...selectedNodeData.data,
      attributes: selectedNodeData.data.attributes.filter((_: any, i: number) => i !== index)
    };
    
    updateUMLClass(selectedNodeData.id, updatedClass);
  };

  const handleAddMethod = () => {
    if (!selectedNodeData || !newMethod.trim()) return;
    
    const updatedClass = {
      ...selectedNodeData.data,
      methods: [...(selectedNodeData.data.methods || []), { text: newMethod.trim() }]
    };
    
    updateUMLClass(selectedNodeData.id, updatedClass);
    setNewMethod('');
  };

  const handleRemoveMethod = (index: number) => {
    if (!selectedNodeData) return;
    
    const updatedClass = {
      ...selectedNodeData.data,
      methods: selectedNodeData.data.methods.filter((_: any, i: number) => i !== index)
    };
    
    updateUMLClass(selectedNodeData.id, updatedClass);
  };

  // Renderizar contenido según selección
  const renderContent = () => {
    if (selectedEdge) {
      // Edge seleccionado: Estilo de edge + Propiedades de edge
      return (
        <>
          {/* Estilo de Edge */}
          <div className="panel-section">
            <button
              onClick={() => setIsStyleExpanded(!isStyleExpanded)}
              className="panel-header"
            >
              <span className="panel-title">Estilo de Edge</span>
              {isStyleExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
            
            {isStyleExpanded && (
              <div className="panel-content">
                {/* Tipo de línea */}
                <div className="form-group">
                  <label className="form-label">Tipo de línea</label>
                  <select className="form-select">
                    {lineTypeOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Propiedades de Edge */}
          <div className="panel-section">
            <button
              onClick={() => setIsPropertiesExpanded(!isPropertiesExpanded)}
              className="panel-header"
            >
              <span className="panel-title">Propiedades de Edge</span>
              {isPropertiesExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
            
            {isPropertiesExpanded && (
              <div className="panel-content scrollable">
                {/* Tipo de relación */}
                <div className="form-group">
                  <label className="form-label">Tipo de relación</label>
                  <select className="form-select" defaultValue={selectedEdgeData?.data?.type || 'association'}>
                    {relationshipTypes.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>

                {/* Label */}
                <div className="form-group">
                  <label className="form-label">Label</label>
                  <input
                    type="text"
                    placeholder="Nombre de la relación"
                    className="form-input"
                    defaultValue={selectedEdgeData?.data?.label || ''}
                  />
                </div>

                {/* Source */}
                <div className="form-group">
                  <label className="form-label">Source</label>
                  <input
                    type="text"
                    className="form-input"
                    value={selectedNodeData?.data?.name || selectedEdgeData?.source || ''}
                    readOnly
                    style={{ backgroundColor: '#f3f4f6', color: '#6b7280' }}
                  />
                </div>

                {/* Target */}
                <div className="form-group">
                  <label className="form-label">Target</label>
                  <input
                    type="text"
                    className="form-input"
                    value={targetNodeData?.data?.name || selectedEdgeData?.target || ''}
                    readOnly
                    style={{ backgroundColor: '#f3f4f6', color: '#6b7280' }}
                  />
                </div>

                {/* Multiplicidades - Solo para asociaciones */}
                {selectedEdgeData?.data?.type === 'association' && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Multiplicidad Source ({sourceNodeData?.data?.name || 'N/A'})</label>
                      <input
                        type="text"
                        placeholder="Ej: 1, 0..1, 1..*, 0..*"
                        className="form-input"
                        value={sourceMultiplicity || ''}
                        onChange={(e) => {
                          if (selectedEdgeData.source && selectedEdgeData.sourceHandle) {
                            const value = e.target.value.trim();
                            updateHandleMultiplicity(selectedEdgeData.source, selectedEdgeData.sourceHandle, value || undefined);
                          }
                        }}
                      />
                      <small style={{ color: '#6b7280', fontSize: '0.75rem' }}>
                        Dejar vacío para eliminar la multiplicidad
                      </small>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Multiplicidad Target ({targetNodeData?.data?.name || 'N/A'})</label>
                      <input
                        type="text"
                        placeholder="Ej: 1, 0..1, 1..*, 0..*"
                        className="form-input"
                        value={targetMultiplicity || ''}
                        onChange={(e) => {
                          if (selectedEdgeData.target && selectedEdgeData.targetHandle) {
                            const value = e.target.value.trim();
                            updateHandleMultiplicity(selectedEdgeData.target, selectedEdgeData.targetHandle, value || undefined);
                          }
                        }}
                      />
                      <small style={{ color: '#6b7280', fontSize: '0.75rem' }}>
                        Dejar vacío para eliminar la multiplicidad
                      </small>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </>
      );
    } else if (selectedNode) {
      // Nodo seleccionado: Estilo de nodo + Propiedades de nodo
      return (
        <>
          {/* Estilo de Nodo */}
          <div className="panel-section">
            <button
              onClick={() => setIsStyleExpanded(!isStyleExpanded)}
              className="panel-header"
            >
              <span className="panel-title">Estilo de Nodo</span>
              {isStyleExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
            
            {isStyleExpanded && (
              <div className="panel-content">
                {/* Font */}
                <div className="form-group">
                  <label className="form-label">Font</label>
                  <select className="form-select">
                    {fontOptions.map(font => (
                      <option key={font} value={font}>{font}</option>
                    ))}
                  </select>
                </div>

                {/* Font Size */}
                <div className="form-group">
                  <label className="form-label">Font size</label>
                  <select className="form-select">
                    {fontSizeOptions.map(size => (
                      <option key={size} value={size}>{size}</option>
                    ))}
                  </select>
                </div>

                {/* Color de fondo */}
                <div className="form-group">
                  <label className="form-label">Color de fondo</label>
                  <div className="color-palette">
                    {backgroundColors.map((color, index) => (
                      <button
                        key={index}
                        className="color-button"
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>

                {/* Color de borde */}
                <div className="form-group">
                  <label className="form-label">Color de borde</label>
                  <div className="color-palette">
                    {borderColors.map((color, index) => (
                      <button
                        key={index}
                        className="color-button"
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>

                {/* Grosor de borde */}
                <div className="form-group">
                  <label className="form-label">Grosor de borde</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    defaultValue="2"
                    className="form-input"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Propiedades de Nodo */}
          <div className="panel-section">
            <button
              onClick={() => setIsPropertiesExpanded(!isPropertiesExpanded)}
              className="panel-header"
            >
              <span className="panel-title">Propiedades de Nodo</span>
              {isPropertiesExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
            
            {isPropertiesExpanded && (
              <div className="panel-content">
                {/* Nombre */}
                <div className="form-group">
                  <label className="form-label">Nombre</label>
                  <input
                    type="text"
                    placeholder="NombreClase"
                    className="form-input"
                    defaultValue={selectedNodeData?.data?.name || ''}
                  />
                </div>

                {/* Tipo */}
                <div className="form-group">
                  <label className="form-label">Tipo</label>
                  <select className="form-select">
                    <option value="class">Clase</option>
                    <option value="interface">Interface</option>
                    <option value="abstract">Clase Abstracta</option>
                    <option value="enum">Enum</option>
                  </select>
                </div>

                {/* Atributos */}
                <div className="form-group">
                  <label className="form-label">Atributos</label>
                  
                  {/* Lista de atributos existentes */}
                  {selectedNodeData?.data?.attributes?.length > 0 ? (
                    selectedNodeData.data.attributes.map((attr: any, index: number) => {
                      return (
                        <div key={index} className="attribute-item">
                          <span className="attribute-text">
                            {attr.text || `${attr.name}: ${attr.type}`}
                          </span>
                          <button
                            onClick={() => handleRemoveAttribute(index)}
                            className="remove-attribute-button"
                            title="Eliminar atributo"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })
                  ) : (
                    <div style={{ color: '#6b7280', fontSize: '0.875rem', fontStyle: 'italic' }}>
                      No hay atributos
                    </div>
                  )}
                  
                  {/* Input para agregar nuevo atributo */}
                  <div className="attribute-input">
                    <input
                      type="text"
                      placeholder="- atributo: tipo"
                      className="form-input"
                      value={newAttribute}
                      onChange={(e) => setNewAttribute(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddAttribute()}
                    />
                    <button 
                      onClick={handleAddAttribute}
                      className="add-attribute-button"
                      disabled={!newAttribute.trim()}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Métodos */}
                <div className="form-group">
                  <label className="form-label">Métodos</label>
                  
                  {/* Lista de métodos existentes */}
                  {selectedNodeData?.data?.methods?.length > 0 ? (
                    selectedNodeData.data.methods.map((method: any, index: number) => {
                      return (
                        <div key={index} className="attribute-item">
                          <span className="attribute-text">
                            {method.text || `${method.name}(): ${method.returnType}`}
                          </span>
                          <button
                            onClick={() => handleRemoveMethod(index)}
                            className="remove-attribute-button"
                            title="Eliminar método"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })
                  ) : (
                    <div style={{ color: '#6b7280', fontSize: '0.875rem', fontStyle: 'italic' }}>
                      No hay métodos
                    </div>
                  )}
                  
                  {/* Input para agregar nuevo método */}
                  <div className="attribute-input">
                    <input
                      type="text"
                      placeholder="+ método(): tipo"
                      className="form-input"
                      value={newMethod}
                      onChange={(e) => setNewMethod(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddMethod()}
                    />
                    <button 
                      onClick={handleAddMethod}
                      className="add-attribute-button"
                      disabled={!newMethod.trim()}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      );
    } else {
      // Sin selección: Solo Estilo de nodo (global)
      return (
        <div className="panel-section">
          <button
            onClick={() => setIsStyleExpanded(!isStyleExpanded)}
            className="panel-header"
          >
            <span className="panel-title">Estilo de Nodo</span>
            {isStyleExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          
          {isStyleExpanded && (
            <div className="panel-content">
              {/* Font */}
              <div className="form-group">
                <label className="form-label">Font</label>
                <select className="form-select">
                  {fontOptions.map(font => (
                    <option key={font} value={font}>{font}</option>
                  ))}
                </select>
              </div>

              {/* Font Size */}
              <div className="form-group">
                <label className="form-label">Font size</label>
                <select className="form-select">
                  {fontSizeOptions.map(size => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              </div>

              {/* Color de fondo */}
              <div className="form-group">
                <label className="form-label">Color de fondo</label>
                <div className="color-palette">
                  {backgroundColors.map((color, index) => (
                    <button
                      key={index}
                      className="color-button"
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
              </div>

              {/* Color de borde */}
              <div className="form-group">
                <label className="form-label">Color de borde</label>
                <div className="color-palette">
                  {borderColors.map((color, index) => (
                    <button
                      key={index}
                      className="color-button"
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
              </div>

              {/* Grosor de borde */}
              <div className="form-group">
                <label className="form-label">Grosor de borde</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  defaultValue="2"
                  className="form-input"
                />
              </div>
            </div>
          )}
        </div>
      );
    }
  };

  return (
    <div className="right-panel">
      {renderContent()}
    </div>
  );
};

export default RightPanel;
