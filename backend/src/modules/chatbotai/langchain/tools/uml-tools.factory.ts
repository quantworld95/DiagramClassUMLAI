import * as z from 'zod';
import { tool } from 'langchain';
import { AIAction } from '../../dto/ai-action.dto';

/**
 * Factory para crear tools de LangChain v1.0
 * Usa tool() de langchain/tools según documentación oficial
 * @see https://docs.langchain.com/oss/javascript/langchain/tools
 */

/**
 * Tool para crear una clase UML
 */
export const createClassTool = tool(
  async ({ name, attributes, position }) => {
    // Esta función será ejecutada por el agente cuando se llame
    // Por ahora retornamos la acción estructurada
    return JSON.stringify({
      action: 'createClass',
      params: {
        name,
        attributes: attributes || [],
        position: position || null,
      },
    });
  },
  {
    name: 'createClass',
    description: 'Crea una nueva clase UML en el diagrama',
    schema: z.object({
      name: z.string().describe('Nombre de la clase (requerido)'),
      attributes: z
        .array(
          z.object({
            name: z.string(),
            type: z.string().default('string'),
            visibility: z.enum(['public', 'private', 'protected']).default('private'),
            isStatic: z.boolean().default(false),
          })
        )
        .optional()
        .describe('Lista de atributos iniciales'),
      position: z
        .object({
          x: z.number(),
          y: z.number(),
        })
        .optional()
        .describe('Posición sugerida en el canvas {x, y} (opcional)'),
    }),
  }
);

/**
 * Tool para agregar atributo a una clase
 */
export const addAttributeTool = tool(
  async ({ classId, attribute }) => {
    return JSON.stringify({
      action: 'addAttribute',
      params: {
        classId,
        attribute,
      },
    });
  },
  {
    name: 'addAttribute',
    description: 'Agrega un atributo a una clase existente',
    schema: z.object({
      classId: z.string().describe('ID o nombre de la clase'),
      attribute: z.object({
        name: z.string(),
        type: z.string().default('string'),
        visibility: z.enum(['public', 'private', 'protected']).default('private'),
        isStatic: z.boolean().default(false),
      }),
    }),
  }
);

/**
 * Tool para crear asociación
 */
export const createAssociationTool = tool(
  async ({ sourceClassId, targetClassId, label, sourceMultiplicity, targetMultiplicity }) => {
    return JSON.stringify({
      action: 'createAssociation',
      params: {
        sourceClassId,
        targetClassId,
        label: label || undefined,
        sourceMultiplicity: sourceMultiplicity || undefined,
        targetMultiplicity: targetMultiplicity || undefined,
      },
    });
  },
  {
    name: 'createAssociation',
    description:
      'Crea una relación de asociación entre dos clases. IMPORTANTE: Las multiplicidades se especifican en formato "origen:destino" donde sourceMultiplicity es el handle source y targetMultiplicity es el handle target.',
    schema: z.object({
      sourceClassId: z.string().describe('ID o nombre de la clase origen (source)'),
      targetClassId: z.string().describe('ID o nombre de la clase destino (target)'),
      label: z.string().optional().describe('Etiqueta opcional de la relación'),
      sourceMultiplicity: z
        .enum(['1', '0..1', '1..*', '0..*'])
        .optional()
        .describe('Multiplicidad en el handle de la clase origen. Valores: "1", "0..1", "1..*", "0..*"'),
      targetMultiplicity: z
        .enum(['1', '0..1', '1..*', '0..*'])
        .optional()
        .describe('Multiplicidad en el handle de la clase destino. Valores: "1", "0..1", "1..*", "0..*"'),
    }),
  }
);

/**
 * Tool para crear herencia
 */
export const createGeneralizationTool = tool(
  async ({ childClassId, parentClassId }) => {
    return JSON.stringify({
      action: 'createGeneralization',
      params: {
        childClassId,
        parentClassId,
      },
    });
  },
  {
    name: 'createGeneralization',
    description:
      'Crea una relación de herencia (generalization) entre dos clases. La relación va de la clase hija a la clase padre.',
    schema: z.object({
      childClassId: z.string().describe('ID o nombre de la clase hija'),
      parentClassId: z.string().describe('ID o nombre de la clase padre'),
    }),
  }
);

/**
 * Tool para eliminar clase
 */
export const deleteClassTool = tool(
  async ({ classId }) => {
    return JSON.stringify({
      action: 'deleteClass',
      params: {
        classId,
      },
      requiresConfirmation: true,
    });
  },
  {
    name: 'deleteClass',
    description: 'Elimina una clase del diagrama',
    schema: z.object({
      classId: z.string().describe('ID o nombre de la clase'),
    }),
  }
);

/**
 * Tool para actualizar multiplicidad
 */
export const updateMultiplicityTool = tool(
  async ({ relationshipId, nodeId, sourceMultiplicity, targetMultiplicity }) => {
    return JSON.stringify({
      action: 'updateMultiplicity',
      params: {
        relationshipId,
        nodeId: nodeId || undefined,
        sourceMultiplicity: sourceMultiplicity || undefined,
        targetMultiplicity: targetMultiplicity || undefined,
      },
    });
  },
  {
    name: 'updateMultiplicity',
    description:
      'Actualiza la multiplicidad de una relación. IMPORTANTE: El formato es "origen:destino" donde sourceMultiplicity es el handle source y targetMultiplicity es el handle target.',
    schema: z.object({
      relationshipId: z.string().describe('ID de la relación'),
      nodeId: z.string().optional().describe('ID del nodo donde actualizar la multiplicidad'),
      sourceMultiplicity: z
        .enum(['1', '0..1', '1..*', '0..*', ''])
        .optional()
        .describe('Nueva multiplicidad en el handle source. "" (vacío) para eliminar'),
      targetMultiplicity: z
        .enum(['1', '0..1', '1..*', '0..*', ''])
        .optional()
        .describe('Nueva multiplicidad en el handle target. "" (vacío) para eliminar'),
    }),
  }
);

/**
 * Lista completa de tools disponibles para el agente
 */
export function getUMLTools() {
  return [
    createClassTool,
    addAttributeTool,
    createAssociationTool,
    createGeneralizationTool,
    deleteClassTool,
    updateMultiplicityTool,
    // Agregar más tools según necesidad
  ];
}

