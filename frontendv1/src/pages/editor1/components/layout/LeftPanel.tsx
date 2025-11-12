import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, Box, ArrowRight, Diamond, Hexagon, Triangle, MousePointer } from 'lucide-react';
import { useDiagramContext } from '../../context/DiagramContext';

/**
 * Panel izquierdo del Editor1
 * Contiene Toolbox y Asistente IA
 */
const LeftPanel: React.FC = () => {
  const [isToolboxExpanded, setIsToolboxExpanded] = useState(true);
  const [isAIExpanded, setIsAIExpanded] = useState(true);
  const { drawingMode, setDrawingMode } = useDiagramContext();
  
  // Forzar re-render cuando cambie drawingMode
  const [renderKey, setRenderKey] = useState(0);
  
  useEffect(() => {
    setRenderKey(prev => prev + 1);
  }, [drawingMode]);
  
  // Debug: Log cuando cambie drawingMode
  useEffect(() => {
    console.log('🟡 LeftPanel - drawingMode cambió a:', drawingMode);
  }, [drawingMode]);
  
  
  


  const toolboxItems = [
    { id: 'select', name: 'Seleccionar', icon: MousePointer, color: 'text-gray-600' },
    { id: 'class', name: 'Clase', icon: Box, color: 'text-blue-600' },
    { id: 'generalization', name: 'Herencia', icon: Triangle, color: 'text-indigo-600' },
    { id: 'association', name: 'Asociación', icon: ArrowRight, color: 'text-green-600' },
    { id: 'aggregation', name: 'Agregación', icon: Diamond, color: 'text-orange-600' },
    { id: 'composition', name: 'Composición', icon: Diamond, color: 'text-red-600' },
    { id: 'association-class', name: 'Asociación Clase', icon: Hexagon, color: 'text-purple-600' }
  ];

  return (
    <div className="left-panel">
      {/* Toolbox Section */}
      <div className="panel-section">
        <button
          onClick={() => setIsToolboxExpanded(!isToolboxExpanded)}
          className="panel-header"
        >
          <span className="panel-title">Toolbox</span>
          {isToolboxExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        
        {isToolboxExpanded && (
          <div className="panel-content">
            <div className="toolbox-items">
              {toolboxItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <button
                    key={`${item.id}-${drawingMode}-${renderKey}`}
                    className={`toolbox-item ${drawingMode === item.id ? 'toolbox-item-active' : ''}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      
                      if (drawingMode === item.id) {
                        setDrawingMode(null); // Deseleccionar si ya está activo
                      } else {
                        setDrawingMode(item.id); // Activar modo de dibujo
                      }
                    }}
                  >
                    <IconComponent className={`toolbox-item-icon ${item.color}`} />
                    <span className="toolbox-item-text">{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* AI Assistant Section */}
      <div className="ai-assistant">
        <button
          onClick={() => setIsAIExpanded(!isAIExpanded)}
          className="panel-header"
        >
          <span className="panel-title">Asistente IA</span>
          {isAIExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        
        {isAIExpanded && (
          <div className="panel-content">
            <div className="ai-welcome">
              <p className="ai-welcome-text">
                ¡Hola! Soy tu asistente IA para diagramas UML. Puedo ayudarte a crear y modificar clases. Por ejemplo, prueba:
              </p>
              <div className="ai-examples">
                <p>• "Crear clase Usuario con atributos nombre y email"</p>
                <p>• "Agregar método login a la clase Usuario"</p>
                <p>• "Crear clase Pedido con precio y fecha"</p>
              </div>
            </div>
            
            <div className="ai-input-container">
              <textarea
                placeholder="Escribe un prompt o graba audio..."
                className="ai-textarea"
              />
              
              <div className="ai-buttons">
                <button className="ai-send-button">
                  <span>Enviar</span>
                </button>
                <button className="ai-audio-button">
                  🎤
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeftPanel;
