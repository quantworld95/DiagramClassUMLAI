import { tool } from "langchain";
import * as z from "zod";

import {
  AddAttributeAction,
  AddClassAction,
  AddRelationAction,
  DeleteClassAction,
  DeleteRelationAction,
  EditAttributeAction,
  RemoveAttributeAction,
  RenameClassAction,
  UMLAction,
  UpdateRelationAction,
} from "../types";

function stringifyAction(action: UMLAction): string {
  return JSON.stringify(action);
}

const visibilitySchema = z
  .enum(["public", "private", "protected", "package"])
  .describe("Visibilidad del elemento. Valores permitidos: public, private, protected, package");

const attributeSchema = z.object({
  name: z.string().trim().min(1, "El nombre del atributo es obligatorio."),
  type: z
    .string()
    .trim()
    .min(1, "El tipo del atributo es obligatorio.")
    .default("String"),
  visibility: visibilitySchema.default("private"),
  defaultValue: z.string().trim().optional(),
});

const relationTypeSchema = z
  .enum(["association", "aggregation", "composition", "inheritance", "dependency"])
  .describe(
    "Tipo de relación UML. Valores permitidos: association, aggregation, composition, inheritance, dependency.",
  );

const multiplicityPattern = /^$|^\*|^\d+(\.\.(\d+|\*))?$/;

const multiplicitySchema = z
  .string()
  .trim()
  .regex(
    multiplicityPattern,
    "La multiplicidad debe estar vacía, ser '*', un número o un rango como '0..*' o '1..1'.",
  )
  .optional();

const relationIdentifierShape = {
  name: z.string().trim().optional(),
  source: z.string().trim().optional(),
  target: z.string().trim().optional(),
} as const;

const relationIdentifierRefine = (data: {
  name?: string;
  source?: string;
  target?: string;
}) =>
  (data.name && data.name.length > 0) ||
  (data.source && data.source.length > 0 && data.target && data.target.length > 0);

const diagramStateTool = tool(
  async (_: unknown, config) => {
    const diagramContext = config?.configurable?.diagramContext ?? null;
    return JSON.stringify({
      type: "diagram_state",
      payload: diagramContext,
    });
  },
  {
    name: "diagram_state",
    description:
      "Obtiene el contexto completo del diagrama actual. Úsalo para verificar si existen clases o atributos antes de sugerir cambios.",
    schema: z.object({
      hint: z
        .string()
        .optional()
        .describe("Descripción opcional de lo que se necesita consultar."),
    }),
  },
);

const createClassTool = tool(
  async ({ name, attributes }) => {
    const action: AddClassAction = {
      type: "add_class",
      payload: {
        name,
        attributes: attributes ?? [],
      },
    };

    return stringifyAction(action);
  },
  {
    name: "create_class",
    description:
      "Propone la creación de una nueva clase UML con nombre y atributos opcionales.",
    schema: z.object({
      name: z
        .string()
        .trim()
        .min(1, "El nombre de la clase es obligatorio.")
        .describe("Nombre de la clase a crear."),
      attributes: z.array(attributeSchema).optional(),
    }),
  },
);

const renameClassTool = tool(
  async ({ from, to }) => {
    const action: RenameClassAction = {
      type: "rename_class",
      payload: {
        from,
        to,
      },
    };

    return stringifyAction(action);
  },
  {
    name: "rename_class",
    description: "Propone cambiar el nombre de una clase existente.",
    schema: z.object({
      from: z
        .string()
        .trim()
        .min(1, "Debes indicar el nombre actual de la clase.")
        .describe("Nombre actual de la clase."),
      to: z
        .string()
        .trim()
        .min(1, "Debes indicar el nuevo nombre de la clase.")
        .describe("Nuevo nombre deseado para la clase."),
    }),
  },
);

const deleteClassTool = tool(
  async ({ name, confirmed }) => {
    const action: DeleteClassAction = {
      type: "delete_class",
      payload: {
        name,
        confirmed: Boolean(confirmed),
      },
    };

    return stringifyAction(action);
  },
  {
    name: "delete_class",
    description:
      "Propone eliminar una clase existente. Debes contar con confirmación explícita del usuario.",
    schema: z.object({
      name: z
        .string()
        .trim()
        .min(1, "Debes indicar el nombre de la clase a eliminar.")
        .describe("Nombre de la clase a eliminar."),
      confirmed: z
        .boolean({
          required_error:
            "Debes indicar si existe confirmación explícita para eliminar.",
        })
        .describe(
          "Indica si el usuario confirmó explícitamente la eliminación.",
        ),
    }),
  },
);

const addAttributeTool = tool(
  async ({ className, attribute }) => {
    const action: AddAttributeAction = {
      type: "add_attribute",
      payload: {
        className,
        attribute,
      },
    };

    return stringifyAction(action);
  },
  {
    name: "add_attribute",
    description:
      "Propone agregar un nuevo atributo a una clase existente. Incluye nombre, tipo y visibilidad.",
    schema: z.object({
      className: z
        .string()
        .trim()
        .min(1, "Debes indicar a qué clase pertenece el atributo.")
        .describe("Nombre de la clase objetivo."),
      attribute: attributeSchema,
    }),
  },
);

const editAttributeTool = tool(
  async ({ className, attributeName, updates }) => {
    const action: EditAttributeAction = {
      type: "edit_attribute",
      payload: {
        className,
        attributeName,
        updates,
      },
    };

    return stringifyAction(action);
  },
  {
    name: "edit_attribute",
    description:
      "Propone modificar un atributo existente: puede cambiar nombre, tipo o visibilidad.",
    schema: z.object({
      className: z
        .string()
        .trim()
        .min(1, "Debes indicar a qué clase pertenece el atributo.")
        .describe("Nombre de la clase objetivo."),
      attributeName: z
        .string()
        .trim()
        .min(1, "Debes indicar el nombre actual del atributo.")
        .describe("Nombre actual del atributo a modificar."),
      updates: z
        .object({
          name: z.string().trim().optional(),
          type: z.string().trim().optional(),
          visibility: visibilitySchema.optional(),
          defaultValue: z.string().trim().optional(),
        })
        .refine(
          (data) =>
            data.name !== undefined ||
            data.type !== undefined ||
            data.visibility !== undefined ||
            data.defaultValue !== undefined,
          {
            message:
              "Debes indicar al menos un cambio para el atributo.",
          },
        ),
    }),
  },
);

const removeAttributeTool = tool(
  async ({ className, attributeName }) => {
    const action: RemoveAttributeAction = {
      type: "remove_attribute",
      payload: {
        className,
        attributeName,
      },
    };

    return stringifyAction(action);
  },
  {
    name: "remove_attribute",
    description: "Propone eliminar un atributo de una clase existente.",
    schema: z.object({
      className: z
        .string()
        .trim()
        .min(1, "Debes indicar a qué clase pertenece el atributo.")
        .describe("Nombre de la clase objetivo."),
      attributeName: z
        .string()
        .trim()
        .min(1, "Debes indicar el nombre del atributo a eliminar.")
        .describe("Nombre actual del atributo a eliminar."),
    }),
  },
);

const createRelationTool = tool(
  async ({
    source,
    target,
    type,
    sourceMultiplicity,
    targetMultiplicity,
    label,
    name,
  }) => {
    const action: AddRelationAction = {
      type: "add_relation",
      payload: {
        source,
        target,
        type,
        sourceMultiplicity: sourceMultiplicity?.trim(),
        targetMultiplicity: targetMultiplicity?.trim(),
        label: label?.trim(),
        name: name?.trim(),
      },
    };

    return stringifyAction(action);
  },
  {
    name: "create_relation",
    description:
      "Propone la creación de una relación UML entre dos clases, especificando tipo, multiplicidades y etiqueta.",
    schema: z.object({
      source: z
        .string()
        .trim()
        .min(1, "Debes indicar la clase origen.")
        .describe("Nombre de la clase origen."),
      target: z
        .string()
        .trim()
        .min(1, "Debes indicar la clase destino.")
        .describe("Nombre de la clase destino."),
      type: relationTypeSchema,
      sourceMultiplicity: multiplicitySchema.describe(
        "Multiplicidad del lado origen (ej: '1', '0..*').",
      ),
      targetMultiplicity: multiplicitySchema.describe(
        "Multiplicidad del lado destino (ej: '1', '0..*').",
      ),
      label: z
        .string()
        .trim()
        .optional()
        .describe("Etiqueta opcional para la relación."),
      name: z
        .string()
        .trim()
        .optional()
        .describe("Nombre interno de la relación (si no se indica se generará automáticamente)."),
    }),
  },
);

const updateRelationTool = tool(
  async ({ name, source, target, updates }) => {
    const action: UpdateRelationAction = {
      type: "update_relation",
      payload: {
        name: name?.trim(),
        source: source?.trim(),
        target: target?.trim(),
        updates: {
          name: updates.name?.trim(),
          source: updates.source?.trim(),
          target: updates.target?.trim(),
          type: updates.type,
          sourceMultiplicity: updates.sourceMultiplicity?.trim(),
          targetMultiplicity: updates.targetMultiplicity?.trim(),
          label:
            updates.label !== undefined ? updates.label?.trim() ?? "" : undefined,
        },
      },
    };

    return stringifyAction(action);
  },
  {
    name: "update_relation",
    description:
      "Propone modificar una relación existente: puede cambiar tipo, etiqueta, multiplicidades o reasignar clases.",
    schema: z
      .object({
        ...relationIdentifierShape,
        updates: z
          .object({
            name: z
              .string()
              .trim()
              .optional()
              .describe("Nuevo nombre interno para la relación."),
            source: z
              .string()
              .trim()
              .optional()
              .describe("Nueva clase origen."),
            target: z
              .string()
              .trim()
              .optional()
              .describe("Nueva clase destino."),
            type: relationTypeSchema.optional(),
            sourceMultiplicity: multiplicitySchema,
            targetMultiplicity: multiplicitySchema,
            label: z
              .string()
              .trim()
              .optional()
              .describe("Nueva etiqueta para la relación."),
          })
          .refine(
            (data) =>
              data.name !== undefined ||
              data.source !== undefined ||
              data.target !== undefined ||
              data.type !== undefined ||
              data.sourceMultiplicity !== undefined ||
              data.targetMultiplicity !== undefined ||
              data.label !== undefined,
            {
              message: "Debes indicar al menos un campo para actualizar.",
              path: ["name"],
            },
          ),
      })
      .refine(relationIdentifierRefine, {
        message:
          "Debes indicar el nombre de la relación o la combinación de clase origen y destino.",
        path: ["name"],
      }),
  },
);

const deleteRelationTool = tool(
  async ({ name, source, target, confirmed }) => {
    const action: DeleteRelationAction = {
      type: "delete_relation",
      payload: {
        name: name?.trim(),
        source: source?.trim(),
        target: target?.trim(),
        confirmed: Boolean(confirmed),
      },
    };

    return stringifyAction(action);
  },
  {
    name: "delete_relation",
    description:
      "Propone eliminar una relación existente. Requiere confirmación explícita del usuario.",
    schema: z
      .object({
        ...relationIdentifierShape,
        confirmed: z
          .boolean({
            required_error:
              "Debes indicar si existe confirmación explícita para eliminar la relación.",
          })
          .describe("Confirma si el usuario autorizó eliminar la relación."),
      })
      .refine(relationIdentifierRefine, {
        message:
          "Debes indicar el nombre de la relación o la combinación de clase origen y destino.",
        path: ["name"],
      }),
  },
);

export function buildUmlTools() {
  return [
    diagramStateTool,
    createClassTool,
    renameClassTool,
    deleteClassTool,
    addAttributeTool,
    editAttributeTool,
    removeAttributeTool,
    createRelationTool,
    updateRelationTool,
    deleteRelationTool,
  ];
}

