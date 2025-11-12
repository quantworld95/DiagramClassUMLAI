/**
 * Tipos TypeScript para elementos UML del Editor1
 */

// Configuración de handle con multiplicidad
export interface HandleConfig {
  id: string;
  type: 'source' | 'target';
  multiplicidad?: string; // Opcional, se asigna cuando se crea una relación
}

export interface UMLClass {
  id: string;
  name: string;
  attributes: UMLAttribute[];
  methods: UMLMethod[];
  position: { x: number; y: number };
  style: UMLClassStyle;
  handles?: HandleConfig[]; // Array de handles con sus multiplicidades
}

// Tipos para multiplicidades
export type MultiplicityType = 
  | '1 : 0..1'
  | '1 : 1'
  | '1 : 0..*'
  | '1 : 1..*'
  | '0..1 : 1..*';

export interface UMLRelationship {
  id: string;
  source: string;
  target: string;
  type: string;
  label: string;
  multiplicity?: MultiplicityType;
}

export interface UMLAttribute {
  id?: string;
  name?: string;
  type?: string;
  visibility?: 'public' | 'private' | 'protected';
  isStatic?: boolean;
  text?: string; // Para atributos simples del panel derecho
}

export interface UMLMethod {
  id?: string;
  name?: string;
  parameters?: UMLParameter[];
  returnType?: string;
  visibility?: 'public' | 'private' | 'protected';
  isStatic?: boolean;
  isAbstract?: boolean;
  text?: string; // Para métodos simples del panel derecho
}

export interface UMLParameter {
  id: string;
  name: string;
  type: string;
}

export interface UMLRelationship {
  id: string;
  type: 'association' | 'generalization' | 'aggregation' | 'composition';
  sourceClassId: string;
  targetClassId: string;
  label?: string;
  sourceMultiplicity?: string;
  targetMultiplicity?: string;
}

export interface UMLClassStyle {
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  fontSize: number;
  fontFamily: string;
}

export interface UMLDiagramState {
  classes: UMLClass[];
  relationships: UMLRelationship[];
  metadata: {
    title: string;
    version: string;
    lastModified: Date;
  };
}
