import type { AIAction } from '../types/ai-action.types';
import type { UMLClass, UMLRelationship, UMLAttribute } from '../pages/editor1/types/uml.types';
import type { DiagramContextType } from '../pages/editor1/context/DiagramContext';

/**
 * Procesador de acciones del chatbot AI
 * Mapea acciones JSON del backend a funciones del DiagramContext
 */
export class ActionProcessor {
  private diagramContext: DiagramContextType;
  private nodes: any[]; // Nodes del React Flow
  private edges: any[]; // Edges del React Flow

  constructor(
    diagramContext: DiagramContextType,
    nodes: any[],
    edges: any[]
  ) {
    this.diagramContext = diagramContext;
    this.nodes = nodes;
    this.edges = edges;
  }

  /**
   * Procesar todas las acciones
   */
  async processActions(actions: AIAction[]): Promise<void> {
    for (const action of actions) {
      try {
        await this.processAction(action);
      } catch (error) {
        console.error(`Error procesando acción ${action.action}:`, error);
        // Continuar con las siguientes acciones aunque una falle
      }
    }
  }

  /**
   * Procesar una acción individual
   */
  private async processAction(action: AIAction): Promise<void> {
    switch (action.action) {
      case 'createClass':
        this.handleCreateClass(action.params);
        break;
      case 'updateClass':
        this.handleUpdateClass(action.params);
        break;
      case 'deleteClass':
        this.handleDeleteClass(action.params);
        break;
      case 'addAttribute':
        this.handleAddAttribute(action.params);
        break;
      case 'addMultipleAttributes':
        this.handleAddMultipleAttributes(action.params);
        break;
      case 'updateAttribute':
        this.handleUpdateAttribute(action.params);
        break;
      case 'deleteAttribute':
        this.handleDeleteAttribute(action.params);
        break;
      case 'createAssociation':
        this.handleCreateAssociation(action.params);
        break;
      case 'createGeneralization':
        this.handleCreateGeneralization(action.params);
        break;
      case 'createAggregation':
        this.handleCreateAggregation(action.params);
        break;
      case 'createComposition':
        this.handleCreateComposition(action.params);
        break;
      case 'createAssociationClass':
        this.handleCreateAssociationClass(action.params);
        break;
      case 'updateRelationship':
        this.handleUpdateRelationship(action.params);
        break;
      case 'deleteRelationship':
        this.handleDeleteRelationship(action.params);
        break;
      case 'updateMultiplicity':
        this.handleUpdateMultiplicity(action.params);
        break;
      default:
        console.warn(`Acción no implementada: ${action.action}`);
    }
  }

  /**
   * Buscar nodo por ID o nombre
   */
  private findNodeByIdOrName(idOrName: string): any | null {
    // Primero buscar por ID
    let node = this.nodes.find(n => n.id === idOrName);
    if (node) return node;

    // Si no se encuentra, buscar por nombre
    node = this.nodes.find(n => {
      const data = n.data as UMLClass;
      return data?.name?.toLowerCase() === idOrName.toLowerCase();
    });
    return node || null;
  }

  /**
   * Buscar edge (relación) por ID o por source/target
   */
  private findEdgeByIdOrClasses(
    relationshipId?: string,
    sourceClassId?: string,
    targetClassId?: string
  ): any | null {
    if (relationshipId) {
      return this.edges.find(e => e.id === relationshipId) || null;
    }

    if (sourceClassId && targetClassId) {
      const sourceNode = this.findNodeByIdOrName(sourceClassId);
      const targetNode = this.findNodeByIdOrName(targetClassId);
      
      if (sourceNode && targetNode) {
        return this.edges.find(
          e => e.source === sourceNode.id && e.target === targetNode.id
        ) || null;
      }
    }

    return null;
  }

  /**
   * Generar ID único para nodos
   */
  private generateNodeId(name: string): string {
    const sanitizedName = name.toLowerCase().replace(/\s+/g, '-');
    return `class-${sanitizedName}-${Date.now()}`;
  }

  /**
   * Generar ID único para edges
   */
  private generateEdgeId(sourceId: string, targetId: string, type: string): string {
    return `edge-${sourceId}-${targetId}-${type}-${Date.now()}`;
  }

  /**
   * Calcular posición para nueva clase (evitar superposición)
   */
  private calculateNewClassPosition(): { x: number; y: number } {
    const spacing = 250;
    const existingPositions = this.nodes.map(n => n.position);
    
    if (existingPositions.length === 0) {
      return { x: 100, y: 100 };
    }

    // Encontrar posición disponible
    let x = 100;
    let y = 100;
    let found = false;
    let attempts = 0;

    while (!found && attempts < 50) {
      const isOccupied = existingPositions.some(
        pos => Math.abs(pos.x - x) < spacing && Math.abs(pos.y - y) < spacing
      );

      if (!isOccupied) {
        found = true;
      } else {
        x += spacing;
        if (x > 1000) {
          x = 100;
          y += spacing;
        }
        attempts++;
      }
    }

    return { x, y };
  }

  // ========== HANDLERS DE ACCIONES ==========

  private handleCreateClass(params: any): void {
    const { name, attributes = [], position } = params;
    
    if (!name) {
      console.error('createClass requiere el parámetro "name"');
      return;
    }

    const newClass: UMLClass = {
      id: this.generateNodeId(name),
      name,
      attributes: attributes.map((attr: any) => ({
        id: `attr-${Date.now()}-${Math.random()}`,
        name: attr.name || 'sinNombre',
        type: attr.type || 'string',
        visibility: attr.visibility || 'private',
        isStatic: attr.isStatic || false,
      })),
      methods: [],
      position: position || this.calculateNewClassPosition(),
      style: this.diagramContext.defaultClassStyle,
    };

    this.diagramContext.addUMLClass(newClass);
    console.log(`✅ Clase "${name}" creada`);
  }

  private handleUpdateClass(params: any): void {
    const { classId, name } = params;
    
    if (!classId) {
      console.error('updateClass requiere el parámetro "classId"');
      return;
    }

    const node = this.findNodeByIdOrName(classId);
    if (!node) {
      console.error(`Clase no encontrada: ${classId}`);
      return;
    }

    const updates: Partial<UMLClass> = {};
    if (name) {
      updates.name = name;
    }

    this.diagramContext.updateUMLClass(node.id, updates);
    console.log(`✅ Clase "${classId}" actualizada`);
  }

  private handleDeleteClass(params: any): void {
    const { classId } = params;
    
    if (!classId) {
      console.error('deleteClass requiere el parámetro "classId"');
      return;
    }

    const node = this.findNodeByIdOrName(classId);
    if (!node) {
      console.error(`Clase no encontrada: ${classId}`);
      return;
    }

    this.diagramContext.deleteUMLClass(node.id);
    console.log(`✅ Clase "${classId}" eliminada`);
  }

  private handleAddAttribute(params: any): void {
    const { classId, attribute } = params;
    
    if (!classId || !attribute) {
      console.error('addAttribute requiere "classId" y "attribute"');
      return;
    }

    const node = this.findNodeByIdOrName(classId);
    if (!node) {
      console.error(`Clase no encontrada: ${classId}`);
      return;
    }

    const classData = node.data as UMLClass;
    const newAttribute: UMLAttribute = {
      id: `attr-${Date.now()}-${Math.random()}`,
      name: attribute.name || 'sinNombre',
      type: attribute.type || 'string',
      visibility: attribute.visibility || 'private',
      isStatic: attribute.isStatic || false,
    };

    const updatedClass: Partial<UMLClass> = {
      ...classData,
      attributes: [...classData.attributes, newAttribute],
    };

    this.diagramContext.updateUMLClass(node.id, updatedClass);
    console.log(`✅ Atributo agregado a "${classData.name}"`);
  }

  private handleAddMultipleAttributes(params: any): void {
    const { classId, attributes } = params;
    
    if (!classId || !Array.isArray(attributes)) {
      console.error('addMultipleAttributes requiere "classId" y array de "attributes"');
      return;
    }

    const node = this.findNodeByIdOrName(classId);
    if (!node) {
      console.error(`Clase no encontrada: ${classId}`);
      return;
    }

    const classData = node.data as UMLClass;
    const newAttributes: UMLAttribute[] = attributes.map((attr: any) => ({
      id: `attr-${Date.now()}-${Math.random()}`,
      name: attr.name || 'sinNombre',
      type: attr.type || 'string',
      visibility: attr.visibility || 'private',
      isStatic: attr.isStatic || false,
    }));

    const updatedClass: Partial<UMLClass> = {
      ...classData,
      attributes: [...classData.attributes, ...newAttributes],
    };

    this.diagramContext.updateUMLClass(node.id, updatedClass);
    console.log(`✅ ${attributes.length} atributos agregados a "${classData.name}"`);
  }

  private handleUpdateAttribute(params: any): void {
    const { classId, attributeId, updates } = params;
    
    if (!classId || !attributeId || !updates) {
      console.error('updateAttribute requiere "classId", "attributeId" y "updates"');
      return;
    }

    const node = this.findNodeByIdOrName(classId);
    if (!node) {
      console.error(`Clase no encontrada: ${classId}`);
      return;
    }

    const classData = node.data as UMLClass;
    const updatedAttributes = classData.attributes.map(attr =>
      attr.id === attributeId ? { ...attr, ...updates } : attr
    );

    const updatedClass: Partial<UMLClass> = {
      ...classData,
      attributes: updatedAttributes,
    };

    this.diagramContext.updateUMLClass(node.id, updatedClass);
    console.log(`✅ Atributo "${attributeId}" actualizado`);
  }

  private handleDeleteAttribute(params: any): void {
    const { classId, attributeId } = params;
    
    if (!classId || !attributeId) {
      console.error('deleteAttribute requiere "classId" y "attributeId"');
      return;
    }

    const node = this.findNodeByIdOrName(classId);
    if (!node) {
      console.error(`Clase no encontrada: ${classId}`);
      return;
    }

    const classData = node.data as UMLClass;
    const updatedAttributes = classData.attributes.filter(
      attr => attr.id !== attributeId
    );

    const updatedClass: Partial<UMLClass> = {
      ...classData,
      attributes: updatedAttributes,
    };

    this.diagramContext.updateUMLClass(node.id, updatedClass);
    console.log(`✅ Atributo "${attributeId}" eliminado`);
  }

  private handleCreateAssociation(params: any): void {
    this.handleCreateRelationship('association', params);
  }

  private handleCreateGeneralization(params: any): void {
    this.handleCreateRelationship('generalization', params);
  }

  private handleCreateAggregation(params: any): void {
    this.handleCreateRelationship('aggregation', params);
  }

  private handleCreateComposition(params: any): void {
    this.handleCreateRelationship('composition', params);
  }

  private handleCreateRelationship(type: string, params: any): void {
    const sourceKey = type === 'generalization' ? 'childClassId' : 'sourceClassId';
    const targetKey = type === 'generalization' ? 'parentClassId' : 'targetClassId';
    
    const sourceClassId = params[sourceKey];
    const targetClassId = params[targetKey];
    const label = params.label || '';

    if (!sourceClassId || !targetClassId) {
      console.error(`${type} requiere "${sourceKey}" y "${targetKey}"`);
      return;
    }

    const sourceNode = this.findNodeByIdOrName(sourceClassId);
    const targetNode = this.findNodeByIdOrName(targetClassId);

    if (!sourceNode || !targetNode) {
      console.error(`Clases no encontradas: ${sourceClassId} -> ${targetClassId}`);
      return;
    }

    const relationship = {
      id: this.generateEdgeId(sourceNode.id, targetNode.id, type),
      type: type as any,
      sourceClassId: sourceNode.id,
      targetClassId: targetNode.id,
      label,
      sourceMultiplicity: params.sourceMultiplicity,
      targetMultiplicity: params.targetMultiplicity,
    } as UMLRelationship;

    this.diagramContext.addUMLRelationship(relationship);
    console.log(`✅ Relación ${type} creada entre "${sourceClassId}" y "${targetClassId}"`);
  }

  private handleCreateAssociationClass(params: any): void {
    const { sourceClassId, targetClassId, intermediateClassName = 'TablaIntermedia' } = params;
    
    if (!sourceClassId || !targetClassId) {
      console.error('createAssociationClass requiere "sourceClassId" y "targetClassId"');
      return;
    }

    // Buscar nodos source y target
    const sourceNode = this.findNodeByIdOrName(sourceClassId);
    const targetNode = this.findNodeByIdOrName(targetClassId);

    if (!sourceNode || !targetNode) {
      console.error(`Clases no encontradas: ${sourceClassId} -> ${targetClassId}`);
      return;
    }

    // 1. Crear clase intermedia
    const intermediateClass: UMLClass = {
      id: this.generateNodeId(intermediateClassName),
      name: intermediateClassName,
      attributes: [],
      methods: [],
      position: this.calculateNewClassPosition(),
      style: this.diagramContext.defaultClassStyle,
    };
    this.diagramContext.addUMLClass(intermediateClass);

    // 2. Crear relación source -> intermedia
    const rel1 = {
      id: this.generateEdgeId(sourceNode.id, intermediateClass.id, 'association'),
      type: 'association' as const,
      sourceClassId: sourceNode.id,
      targetClassId: intermediateClass.id,
    } as UMLRelationship;
    this.diagramContext.addUMLRelationship(rel1);

    // 3. Crear relación intermedia -> target
    const rel2 = {
      id: this.generateEdgeId(intermediateClass.id, targetNode.id, 'association'),
      type: 'association' as const,
      sourceClassId: intermediateClass.id,
      targetClassId: targetNode.id,
    } as UMLRelationship;
    this.diagramContext.addUMLRelationship(rel2);

    console.log(`✅ Clase asociación "${intermediateClassName}" creada`);
  }

  private handleUpdateRelationship(params: any): void {
    const { relationshipId, label, sourceMultiplicity, targetMultiplicity } = params;
    
    if (!relationshipId) {
      console.error('updateRelationship requiere "relationshipId"');
      return;
    }

    const edge = this.findEdgeByIdOrClasses(relationshipId);
    if (!edge) {
      console.error(`Relación no encontrada: ${relationshipId}`);
      return;
    }

    const updates: Partial<UMLRelationship> = {};
    if (label !== undefined) updates.label = label;
    if (sourceMultiplicity !== undefined) updates.sourceMultiplicity = sourceMultiplicity;
    if (targetMultiplicity !== undefined) updates.targetMultiplicity = targetMultiplicity;

    this.diagramContext.updateUMLRelationship(edge.id, updates);
    console.log(`✅ Relación "${relationshipId}" actualizada`);
  }

  private handleDeleteRelationship(params: any): void {
    const { relationshipId, sourceClassId, targetClassId } = params;
    
    const edge = relationshipId
      ? this.findEdgeByIdOrClasses(relationshipId)
      : this.findEdgeByIdOrClasses(undefined, sourceClassId, targetClassId);

    if (!edge) {
      console.error(`Relación no encontrada`);
      return;
    }

    this.diagramContext.deleteUMLRelationship(edge.id);
    console.log(`✅ Relación "${edge.id}" eliminada`);
  }

  private handleUpdateMultiplicity(params: any): void {
    const { relationshipId, nodeId, handleId, sourceMultiplicity, targetMultiplicity } = params;
    
    if (!relationshipId) {
      console.error('updateMultiplicity requiere "relationshipId"');
      return;
    }

    const edge = this.findEdgeByIdOrClasses(relationshipId);
    if (!edge) {
      console.error(`Relación no encontrada: ${relationshipId}`);
      return;
    }

    // Si se especifica handleId y nodeId, actualizar directamente
    if (handleId && nodeId) {
      this.diagramContext.updateHandleMultiplicity(
        nodeId,
        handleId,
        sourceMultiplicity || targetMultiplicity || undefined
      );
    } else {
      // Actualizar multiplicidades en la relación
      const updates: Partial<UMLRelationship> = {};
      if (sourceMultiplicity !== undefined) updates.sourceMultiplicity = sourceMultiplicity;
      if (targetMultiplicity !== undefined) updates.targetMultiplicity = targetMultiplicity;
      
      this.diagramContext.updateUMLRelationship(edge.id, updates);
    }

    console.log(`✅ Multiplicidad actualizada para relación "${relationshipId}"`);
  }
}

