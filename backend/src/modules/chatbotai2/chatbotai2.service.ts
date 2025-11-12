import { Injectable, Logger } from "@nestjs/common";

import { resetAgentThread, runUmlAgent } from "./agent";
import { createAzureModelFromEnv } from "./models/azure-openai.model";
import {
  ResetThreadDto,
  UmlAgentRequestDto,
  UmlAgentResponseDto,
} from "./dto";
import { systemPrompt } from "./prompts/system.prompt";
import {
  DiagramContext,
  UMLAction,
  UMLAttribute,
  UMLRelationType,
  Visibility,
} from "./types";

@Injectable()
export class ChatbotAi2Service {
  private readonly logger = new Logger(ChatbotAi2Service.name);

  private static readonly DEFAULT_VISIBILITY: Visibility = "public";
  private static readonly VALID_VISIBILITIES = new Set<Visibility>([
    "public",
    "private",
    "protected",
    "package",
  ]);
  private static readonly VALID_RELATION_TYPES = new Set<UMLRelationType>([
    "association",
    "aggregation",
    "composition",
    "inheritance",
    "dependency",
  ]);
  private static readonly RELATION_TYPE_TO_CONNECTOR: Record<
    UMLRelationType,
    string
  > = {
    association: "-->",
    aggregation: "o--",
    composition: "*--",
    inheritance: "--|>",
    dependency: "..>",
  };

  async execute({
    projectId,
    diagramContext,
    diagramMermaid,
    prompt,
  }: UmlAgentRequestDto): Promise<UmlAgentResponseDto> {
    const start = Date.now();
    this.logger.log(`Ejecutando agente UML (prompt: ${prompt.length} chars)`);

    try {
      const parsedDiagramContext =
        diagramContext ??
        (diagramMermaid ? this.parseMermaidDiagram(diagramMermaid) : undefined);

      const threadId = projectId ? `project:${projectId}` : undefined;

      const response = await runUmlAgent(
        {
          systemMessage: systemPrompt,
          diagramContext: parsedDiagramContext,
          userPrompt: prompt,
          threadId,
        },
        { model: createAzureModelFromEnv() },
      );

      const updatedDiagram = this.applyActionsToDiagramContext(
        parsedDiagramContext,
        response.acciones ?? [],
      );
      const serializedDiagram = this.serializeDiagramContext(updatedDiagram);
      const updatedMermaid = this.formatDiagramToMermaid(serializedDiagram);

      const elapsed = Date.now() - start;
      this.logger.log(
        `Agente UML completado en ${elapsed}ms (${response.acciones.length} acción[es])`,
      );

      return {
        mensaje: response.mensaje,
        acciones: response.acciones,
        diagramMermaid: updatedMermaid,
      };
    } catch (error) {
      const elapsed = Date.now() - start;
      this.logger.error(
        `Error ejecutando agente UML después de ${elapsed}ms`,
        error instanceof Error ? error.stack : error,
      );
      throw error;
    }
  }

  async resetThread({ projectId }: ResetThreadDto): Promise<void> {
    const threadId = projectId ? `project:${projectId}` : undefined;
    if (!threadId) {
      throw new Error("projectId es obligatorio para resetear la conversación.");
    }

    const removed = resetAgentThread(threadId);
    if (removed) {
      this.logger.log(`Historial del agente UML reiniciado (${threadId})`);
    } else {
      this.logger.log(
        `Solicitud de reinicio sin historial previo (${threadId})`,
      );
    }
  }

  parseMermaidPreview(
    mermaidCode: string,
  ): Record<string, unknown> | undefined {
    return this.parseMermaidDiagram(mermaidCode);
  }

  formatDiagramToMermaidPreview(
    context: Record<string, unknown> | undefined,
  ): string {
    return this.formatDiagramToMermaid(context);
  }

  private applyActionsToDiagramContext(
    context: Record<string, unknown> | undefined,
    actions: UMLAction[],
  ): DiagramInternalModel {
    const diagram = this.normalizeDiagramContext(context);
    if (!actions || actions.length === 0) {
      return diagram;
    }

    const classMap = new Map<string, DiagramInternalClass>();
    diagram.classes.forEach((klass) => classMap.set(klass.name, klass));
    const relationMap = new Map<string, DiagramInternalRelation>();
    diagram.relations.forEach((relation) => relationMap.set(relation.name, relation));

    for (const action of actions) {
      switch (action.type) {
        case "add_class": {
          const className = action.payload.name.trim();
          if (!className || classMap.has(className)) {
            break;
          }

          const attributes = Array.isArray(action.payload.attributes)
            ? action.payload.attributes.reduce<UMLAttribute[]>(
                (acc, attribute) => {
                  const attrName = attribute.name?.trim();
                  if (!attrName) {
                    return acc;
                  }
                  acc.push({
                    name: attrName,
                    type: attribute.type ?? "string",
                    visibility:
                      attribute.visibility ??
                      ChatbotAi2Service.DEFAULT_VISIBILITY,
                    defaultValue: attribute.defaultValue,
                  });
                  return acc;
                },
                [],
              )
            : [];

          const newClass: DiagramInternalClass = {
            name: className,
            attributes,
          };
          diagram.classes.push(newClass);
          classMap.set(className, newClass);
          break;
        }
        case "rename_class": {
          const from = action.payload.from.trim();
          const to = action.payload.to.trim();
          if (!from || !to || from === to || classMap.has(to)) {
            break;
          }
          const klass = classMap.get(from);
          if (!klass) {
            break;
          }
          klass.name = to;
          classMap.delete(from);
          classMap.set(to, klass);
          diagram.relations.forEach((relation) => {
            if (relation.source === from) {
              relation.source = to;
            }
            if (relation.target === from) {
              relation.target = to;
            }
          });
          break;
        }
        case "delete_class": {
          const className = action.payload.name.trim();
          if (!className || !action.payload.confirmed || !classMap.has(className)) {
            break;
          }
          diagram.classes = diagram.classes.filter(
            (klass) => klass.name !== className,
          );
          classMap.delete(className);
          diagram.relations = diagram.relations.filter(
            (relation) =>
              relation.source !== className && relation.target !== className,
          );
          break;
        }
        case "add_attribute": {
          const className = action.payload.className.trim();
          const klass = classMap.get(className);
          if (!klass) {
            break;
          }
          const attributeName = action.payload.attribute.name.trim();
          if (!attributeName) {
            break;
          }
          const existing = klass.attributes.find(
            (attr) => attr.name === attributeName,
          );
          if (existing) {
            existing.type =
              action.payload.attribute.type ?? existing.type ?? "string";
            existing.visibility =
              action.payload.attribute.visibility ??
              existing.visibility ??
              ChatbotAi2Service.DEFAULT_VISIBILITY;
            existing.defaultValue =
              action.payload.attribute.defaultValue ?? existing.defaultValue;
          } else {
            klass.attributes.push({
              name: attributeName,
              type: action.payload.attribute.type ?? "string",
              visibility:
                action.payload.attribute.visibility ??
                ChatbotAi2Service.DEFAULT_VISIBILITY,
              defaultValue: action.payload.attribute.defaultValue,
            });
          }
          break;
        }
        case "edit_attribute": {
          const className = action.payload.className.trim();
          const klass = classMap.get(className);
          if (!klass) {
            break;
          }
          const attributeName = action.payload.attributeName.trim();
          if (!attributeName) {
            break;
          }
          const attribute = klass.attributes.find(
            (attr) => attr.name === attributeName,
          );
          if (!attribute) {
            break;
          }
          if (action.payload.updates.name) {
            const newName = action.payload.updates.name.trim();
            if (newName) {
              attribute.name = newName;
            }
          }
          if (action.payload.updates.type) {
            attribute.type = action.payload.updates.type;
          }
          if (action.payload.updates.visibility) {
            attribute.visibility = action.payload.updates.visibility;
          }
          if (
            Object.prototype.hasOwnProperty.call(
              action.payload.updates,
              "defaultValue",
            )
          ) {
            attribute.defaultValue = action.payload.updates.defaultValue;
          }
          break;
        }
        case "remove_attribute": {
          const className = action.payload.className.trim();
          const klass = classMap.get(className);
          if (!klass) {
            break;
          }
          const attributeName = action.payload.attributeName.trim();
          if (!attributeName) {
            break;
          }
          klass.attributes = klass.attributes.filter(
            (attr) => attr.name !== attributeName,
          );
          break;
        }
        case "add_relation": {
          const source = action.payload.source.trim();
          const target = action.payload.target.trim();
          if (!source || !target) {
            break;
          }
          const relationType = ChatbotAi2Service.normalizeRelationType(
            action.payload.type,
          );
          const requestedName = action.payload.name?.trim();
          const baseName =
            requestedName && requestedName.length > 0
              ? requestedName
              : `${source}${target}`;
          const relationName = this.ensureUniqueRelationName(
            relationMap,
            baseName,
          );

          const relation: DiagramInternalRelation = {
            name: relationName,
            source,
            target,
            relation: {
              type: relationType,
              label: action.payload.label?.trim() ?? "",
              sourceMult: this.normalizeMultiplicity(
                action.payload.sourceMultiplicity,
              ),
              targetMult: this.normalizeMultiplicity(
                action.payload.targetMultiplicity,
              ),
            },
          };
          diagram.relations.push(relation);
          relationMap.set(relationName, relation);
          break;
        }
        case "update_relation": {
          const identifier = {
            name: action.payload.name?.trim(),
            source: action.payload.source?.trim(),
            target: action.payload.target?.trim(),
          };

          const relation = this.findRelation(
            diagram,
            relationMap,
            identifier,
          );
          if (!relation) {
            break;
          }

          const { updates } = action.payload;

          if (updates.name) {
            const newName = updates.name.trim();
            if (
              newName &&
              (relation.name === newName || !relationMap.has(newName))
            ) {
              relationMap.delete(relation.name);
              relation.name = newName;
              relationMap.set(newName, relation);
            }
          }

          if (updates.source) {
            const newSource = updates.source.trim();
            if (newSource) {
              relation.source = newSource;
            }
          }

          if (updates.target) {
            const newTarget = updates.target.trim();
            if (newTarget) {
              relation.target = newTarget;
            }
          }

          if (updates.type) {
            relation.relation.type = ChatbotAi2Service.normalizeRelationType(
              updates.type,
            );
          }

          if (updates.label !== undefined) {
            relation.relation.label = updates.label
              ? updates.label.trim()
              : "";
          }

          if (updates.sourceMultiplicity !== undefined) {
            relation.relation.sourceMult = this.normalizeMultiplicity(
              updates.sourceMultiplicity,
            );
          }

          if (updates.targetMultiplicity !== undefined) {
            relation.relation.targetMult = this.normalizeMultiplicity(
              updates.targetMultiplicity,
            );
          }
          break;
        }
        case "delete_relation": {
          if (!action.payload.confirmed) {
            break;
          }

          const identifier = {
            name: action.payload.name?.trim(),
            source: action.payload.source?.trim(),
            target: action.payload.target?.trim(),
          };

          const relation = this.findRelation(
            diagram,
            relationMap,
            identifier,
          );
          if (!relation) {
            break;
          }

          diagram.relations = diagram.relations.filter(
            (candidate) => candidate !== relation,
          );
          relationMap.delete(relation.name);
          break;
        }
        default:
          break;
      }
    }

    return diagram;
  }

  private serializeDiagramContext(
    diagram: DiagramInternalModel,
  ): Record<string, unknown> {
    return {
      classes: diagram.classes.map((klass) => ({
        name: klass.name,
        attributes: klass.attributes.map((attribute) => ({
          name: attribute.name,
          type: attribute.type ?? "string",
          visibility:
            attribute.visibility ?? ChatbotAi2Service.DEFAULT_VISIBILITY,
          defaultValue: attribute.defaultValue,
        })),
      })),
      relations: diagram.relations.map((relation) => ({
        name: relation.name,
        source: relation.source,
        target: relation.target,
        relation: {
          type: relation.relation.type,
          label: relation.relation.label,
          sourceMult: relation.relation.sourceMult,
          targetMult: relation.relation.targetMult,
        },
      })),
    };
  }

  private ensureUniqueRelationName(
    relationMap: Map<string, DiagramInternalRelation>,
    baseName: string,
  ): string {
    const sanitizedBase = baseName && baseName.length > 0 ? baseName : "relation";
    let candidate = sanitizedBase;
    let counter = 1;
    while (relationMap.has(candidate)) {
      candidate = `${sanitizedBase}${counter}`;
      counter += 1;
    }
    return candidate;
  }

  private normalizeMultiplicity(value?: string): string {
    return value ? value.trim() : "";
  }

  private findRelation(
    diagram: DiagramInternalModel,
    relationMap: Map<string, DiagramInternalRelation>,
    identifier: { name?: string | null; source?: string | null; target?: string | null },
  ): DiagramInternalRelation | undefined {
    if (identifier.name) {
      const found = relationMap.get(identifier.name);
      if (found) {
        return found;
      }
    }
    if (identifier.source && identifier.target) {
      return diagram.relations.find(
        (relation) =>
          relation.source === identifier.source && relation.target === identifier.target,
      );
    }
    return undefined;
  }

  private static normalizeRelationType(
    type: UMLRelationType | string | undefined,
  ): UMLRelationType {
    if (type && ChatbotAi2Service.VALID_RELATION_TYPES.has(type as UMLRelationType)) {
      return type as UMLRelationType;
    }
    const normalized = (type ?? "").toString().trim().toLowerCase();
    switch (normalized) {
      case "aggregation":
      case "aggregate":
        return "aggregation";
      case "composition":
        return "composition";
      case "inheritance":
      case "generalization":
        return "inheritance";
      case "dependency":
        return "dependency";
      default:
        return "association";
    }
  }

  private static relationTypeFromConnector(connector: string): UMLRelationType {
    const normalized = connector.replace(/\s/g, "");
    if (normalized.includes("<|--") || normalized.includes("--|>")) {
      return "inheritance";
    }
    if (normalized.includes("--*") || normalized.includes("*--")) {
      return "composition";
    }
    if (normalized.includes("--o") || normalized.includes("o--")) {
      return "aggregation";
    }
    if (normalized.includes("..>") || normalized.includes("<..")) {
      return "dependency";
    }
    return "association";
  }

  private normalizeDiagramContext(
    context: Record<string, unknown> | undefined,
  ): DiagramInternalModel {
    const raw = (context ?? {}) as {
      classes?: unknown;
      relations?: unknown;
    };

    const classes: DiagramInternalClass[] = Array.isArray(raw.classes)
      ? (raw.classes as unknown[]).reduce<DiagramInternalClass[]>(
          (acc, entry) => {
            if (!entry || typeof entry !== "object") {
              return acc;
            }

            const name = this.safeString(
              (entry as { name?: unknown }).name,
            ).trim();
            if (!name) {
              return acc;
            }

            const attributesSource = (entry as { attributes?: unknown })
              .attributes;
            const attributes: UMLAttribute[] = Array.isArray(attributesSource)
              ? (attributesSource as unknown[]).reduce<UMLAttribute[]>(
                  (attrAcc, rawAttr) => {
                    if (!rawAttr || typeof rawAttr !== "object") {
                      return attrAcc;
                    }

                    const attrName = this.safeString(
                      (rawAttr as { name?: unknown }).name,
                    ).trim();
                    if (!attrName) {
                      return attrAcc;
                    }

                    const visibilityRaw = this.safeString(
                      (rawAttr as { visibility?: unknown }).visibility,
                    ).toLowerCase() as Visibility;

                    const visibility = ChatbotAi2Service.VALID_VISIBILITIES.has(
                      visibilityRaw,
                    )
                      ? visibilityRaw
                      : ChatbotAi2Service.DEFAULT_VISIBILITY;

                    attrAcc.push({
                      name: attrName,
                      type:
                        this.safeString(
                          (rawAttr as { type?: unknown }).type,
                        ).trim() || "string",
                      visibility,
                      defaultValue: this.safeString(
                        (rawAttr as { defaultValue?: unknown }).defaultValue,
                      ).trim() || undefined,
                    });
                    return attrAcc;
                  },
                  [],
                )
              : [];

            acc.push({
              name,
              attributes,
            });
            return acc;
          },
          [],
        )
      : [];

    const relations: DiagramInternalRelation[] = Array.isArray(raw.relations)
      ? (raw.relations as unknown[]).reduce<DiagramInternalRelation[]>(
          (acc, entry, index) => {
            if (!entry || typeof entry !== "object") {
              return acc;
            }

            const source = this.safeString(
              (entry as { source?: unknown }).source,
            ).trim();
            const target = this.safeString(
              (entry as { target?: unknown }).target,
            ).trim();
            if (!source || !target) {
              return acc;
            }

            const relationInfo = (entry as {
              relation?: {
                type?: unknown;
                label?: unknown;
                sourceMult?: unknown;
                targetMult?: unknown;
              };
            }).relation;

            const typeRaw =
              this.safeString(relationInfo?.type).trim().toLowerCase();

            acc.push({
              name:
                this.safeString((entry as { name?: unknown }).name).trim() ||
                `${source}${target}${index}`,
              source,
              target,
              relation: {
                type: ChatbotAi2Service.normalizeRelationType(typeRaw),
                label: this.safeString(relationInfo?.label).trim(),
                sourceMult: this.normalizeMultiplicity(
                  this.safeString(relationInfo?.sourceMult),
                ),
                targetMult: this.normalizeMultiplicity(
                  this.safeString(relationInfo?.targetMult),
                ),
              },
            });
            return acc;
          },
          [],
        )
      : [];

    return {
      classes,
      relations,
    };
  }

  private safeString(value: unknown): string {
    return typeof value === "string" ? value : "";
  }

  private formatDiagramToMermaid(
    context: Record<string, unknown> | undefined,
  ): string {
    const diagram = (context ?? {}) as DiagramContext & {
      classes?: Array<{
        name?: string;
        attributes?: UMLAttribute[];
      }>;
      relations?: Array<{
        name?: string;
        source?: string;
        target?: string;
        relation?: {
          type?: string;
          label?: string;
          sourceMult?: string;
          targetMult?: string;
        };
      }>;
    };

    const classes = Array.isArray(diagram.classes) ? diagram.classes : [];
    const relations = Array.isArray(diagram.relations)
      ? diagram.relations
      : [];

    const visibilitySymbols: Record<Visibility, string> = {
      public: "+",
      private: "-",
      protected: "#",
      package: "~",
    };

    const lines: string[] = ["classDiagram"];

    classes.forEach((klass) => {
      const className = klass?.name?.trim();
      if (!className) {
        return;
      }

      lines.push(`class ${className} {`);

      const attributes = Array.isArray(klass.attributes)
        ? klass.attributes
        : [];

      if (attributes.length === 0) {
        lines.push("  // sin atributos");
      } else {
        attributes.forEach((attribute) => {
          const attrName = attribute?.name?.trim();
          if (!attrName) {
            return;
          }

          const visibility =
            visibilitySymbols[attribute.visibility ?? "public"] ?? "+";
          const type = attribute?.type?.trim() ?? "string";

          lines.push(`  ${visibility}${attrName}: ${type}`);
        });
      }

      lines.push("}");
    });

    relations.forEach((relation, index) => {
      const source = relation?.source?.trim();
      const target = relation?.target?.trim();
      if (!source || !target) {
        return;
      }

      const relationType =
        ChatbotAi2Service.normalizeRelationType(
          relation?.relation?.type as UMLRelationType | string | undefined,
        );
      const connector =
        ChatbotAi2Service.RELATION_TYPE_TO_CONNECTOR[relationType] ?? "-->";

      const sourceMult = this.normalizeMultiplicity(
        relation?.relation?.sourceMult,
      );
      const targetMult = this.normalizeMultiplicity(
        relation?.relation?.targetMult,
      );
      const label = relation?.relation?.label?.trim() ?? "";

      const sourcePart = sourceMult
        ? `${source} "${sourceMult}"`
        : source;
      const targetPart = targetMult
        ? `"${targetMult}" ${target}`
        : target;

      let relationLine = `${sourcePart} ${connector} ${targetPart}`;
      if (label.length > 0) {
        relationLine += ` : ${label}`;
      }

      lines.push(relationLine);
    });

    if (lines.length === 1) {
      lines.push("// diagrama vacío");
    }

    return lines.join("\n");
  }

  private parseMermaidDiagram(
    mermaidCode: string,
  ): Record<string, unknown> | undefined {
    if (!mermaidCode || mermaidCode.trim().length === 0) {
      return undefined;
    }

    const lines = mermaidCode
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && line !== "classDiagram");

    const classes: Array<{
      name: string;
      attributes: UMLAttribute[];
    }> = [];
    const relations: Array<{
      name: string;
      source: string;
      target: string;
      relation: {
        type: string;
        label: string;
        sourceMult: string;
        targetMult: string;
      };
    }> = [];

    let currentClass: { name: string; attributes: UMLAttribute[] } | null =
      null;

    const flushCurrentClass = () => {
      if (currentClass) {
        classes.push(currentClass);
        currentClass = null;
      }
    };

    const visibilityMap: Record<string, Visibility> = {
      "+": "public",
      "-": "private",
      "#": "protected",
      "~": "package",
    };

    const normalizeVisibility = (token: string): Visibility =>
      visibilityMap[token] ?? "public";

    const parseAttribute = (line: string): UMLAttribute | null => {
      const sanitized = line.replace(/;$/, "").trim();
      if (!sanitized) {
        return null;
      }

      const char0 = sanitized.charAt(0);
      const hasVisibility = char0 in visibilityMap;
      const body = hasVisibility ? sanitized.slice(1).trim() : sanitized;
      const [rawName = "", rawType = ""] = body
        .split(":", 2)
        .map((part) => part.trim());

      if (!rawName) {
        return null;
      }

      const type = rawType.length > 0 ? rawType : "string";
      const visibility = hasVisibility ? normalizeVisibility(char0) : "public";

      return {
        name: rawName,
        type,
        visibility,
      };
    };

    const relationWithDetailsRegex =
      /^([A-Za-z_][\w]*)\s*"([^"]*)"\s*([.\-o*<>|]+)\s*"([^"]*)"\s*([A-Za-z_][\w]*)(?:\s*:\s*(.*))?$/;
    const relationSimpleRegex =
      /^([A-Za-z_][\w]*)\s*([.\-o*<>|]+)\s*([A-Za-z_][\w]*)$/;

    lines.forEach((line, index) => {
      if (line.startsWith("class ")) {
        flushCurrentClass();

        const match = line.match(/^class\s+([A-Za-z_][\w]*)/);
        const className = match ? match[1] : "";

        currentClass = {
          name: className,
          attributes: [],
        };
        return;
      }

      if (line === "}") {
        flushCurrentClass();
        return;
      }

      if (currentClass) {
        if (!line.startsWith("class ") && line.includes(":")) {
          const attribute = parseAttribute(line);
          if (attribute) {
            currentClass.attributes.push(attribute);
          }
        }
        return;
      }

      const detailedMatch = line.match(relationWithDetailsRegex);
      if (detailedMatch) {
        const [, source, sourceMult, connector, targetMult, target, labelRaw] =
          detailedMatch;

        const relationType =
          ChatbotAi2Service.relationTypeFromConnector(connector);

        relations.push({
          name: `${source}${target}${index}`,
          source,
          target,
          relation: {
            type: relationType,
            label: (labelRaw ?? "").trim(),
            sourceMult: this.normalizeMultiplicity(sourceMult),
            targetMult: this.normalizeMultiplicity(targetMult),
          },
        });
        return;
      }

      const simpleMatch = line.match(relationSimpleRegex);
      if (simpleMatch) {
        const [, source, connector, target] = simpleMatch;

        relations.push({
          name: `${source}${target}${index}`,
          source,
          target,
          relation: {
            type: ChatbotAi2Service.relationTypeFromConnector(connector),
            label: "",
            sourceMult: "",
            targetMult: "",
          },
        });
      }
    });

    flushCurrentClass();

    const normalizedClasses = classes.map((klass) => ({
      ...klass,
      attributes: klass.attributes.map((attr) => ({
        ...attr,
        visibility: attr.visibility ?? "public",
      })),
    }));

    return {
      classes: normalizedClasses,
      relations,
    };
  }
}

interface DiagramInternalClass {
  name: string;
  attributes: UMLAttribute[];
}

interface DiagramInternalRelation {
  name: string;
  source: string;
  target: string;
  relation: {
    type: UMLRelationType;
    label: string;
    sourceMult: string;
    targetMult: string;
  };
}

interface DiagramInternalModel {
  classes: DiagramInternalClass[];
  relations: DiagramInternalRelation[];
}

