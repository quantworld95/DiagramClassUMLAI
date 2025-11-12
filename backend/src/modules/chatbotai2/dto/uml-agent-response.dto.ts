import { UMLAction } from "../types";

export class UmlAgentResponseDto {
  mensaje!: string;
  acciones!: UMLAction[];
  diagramMermaid?: string;
}

