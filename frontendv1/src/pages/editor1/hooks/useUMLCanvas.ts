import { useState, useCallback } from 'react';
import { Node, Edge } from 'reactflow';
import { useDiagram } from '../../../hooks/useDiagram';
import type { UMLClass, UMLRelationship } from '../types/uml.types';

/**
 * Hook para manejar el estado del canvas UML
 * Integra con el hook global useDiagram para persistencia
 */
export const useUMLCanvas = (projectId: number) => {
  const { diagram, updateContent } = useDiagram(projectId);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  /**
   * Agregar una nueva clase UML al canvas
   */
  const addUMLClass = useCallback((classData: UMLClass) => {
    const newNode: Node = {
      id: classData.id,
      type: 'umlClass',
      position: classData.position,
      data: classData
    };
    setNodes(prev => [...prev, newNode]);
  }, []);

  /**
   * Actualizar una clase UML existente
   */
  const updateUMLClass = useCallback((id: string, data: Partial<UMLClass>) => {
    setNodes(prev => prev.map(node => 
      node.id === id ? { ...node, data: { ...node.data, ...data } } : node
    ));
  }, []);

  /**
   * Eliminar una clase UML del canvas
   */
  const deleteUMLClass = useCallback((id: string) => {
    setNodes(prev => prev.filter(node => node.id !== id));
    setEdges(prev => prev.filter(edge => 
      edge.source !== id && edge.target !== id
    ));
    if (selectedNode === id) {
      setSelectedNode(null);
    }
  }, [selectedNode]);

  /**
   * Agregar una nueva relación UML
   */
  const addUMLRelationship = useCallback((relationship: UMLRelationship) => {
    const newEdge: Edge = {
      id: relationship.id,
      type: 'umlRelationship',
      source: relationship.sourceClassId,
      target: relationship.targetClassId,
      data: relationship
    };
    setEdges(prev => [...prev, newEdge]);
  }, []);

  /**
   * Actualizar una relación UML existente
   */
  const updateUMLRelationship = useCallback((id: string, data: Partial<UMLRelationship>) => {
    setEdges(prev => prev.map(edge => 
      edge.id === id ? { ...edge, data: { ...edge.data, ...data } } : edge
    ));
  }, []);

  /**
   * Eliminar una relación UML
   */
  const deleteUMLRelationship = useCallback((id: string) => {
    setEdges(prev => prev.filter(edge => edge.id !== id));
  }, []);

  /**
   * Guardar el diagrama en el backend
   */
  const saveDiagram = useCallback(async () => {
    const diagramState = {
      nodes,
      edges,
      metadata: { 
        type: 'uml-class', 
        version: '1.0',
        lastModified: new Date()
      }
    };
    await updateContent(JSON.stringify(diagramState));
  }, [nodes, edges, updateContent]);

  /**
   * Cargar diagrama desde el backend
   */
  const loadDiagram = useCallback(() => {
    if (diagram?.content) {
      try {
        const diagramState = JSON.parse(diagram.content);
        if (diagramState.nodes) {
          setNodes(diagramState.nodes);
        }
        if (diagramState.edges) {
          setEdges(diagramState.edges);
        }
      } catch (error) {
        console.error('Error cargando diagrama:', error);
      }
    }
  }, [diagram]);

  return {
    // Estado
    nodes,
    edges,
    selectedNode,
    
    // Acciones de clases
    addUMLClass,
    updateUMLClass,
    deleteUMLClass,
    
    // Acciones de relaciones
    addUMLRelationship,
    updateUMLRelationship,
    deleteUMLRelationship,
    
    // Acciones de persistencia
    saveDiagram,
    loadDiagram,
    
    // Utilidades
    setSelectedNode
  };
};
