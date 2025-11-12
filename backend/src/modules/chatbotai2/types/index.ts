export type Visibility = "public" | "protected" | "private" | "package";

export interface UMLAttribute {
  name: string;
  type?: string;
  visibility?: Visibility;
  defaultValue?: string;
}

export interface DiagramContext {
  /**
   * Structure remains flexible until the editor defines a strict schema.
   * The agent tools must validate presence of referenced elements at runtime.
   */
  [key: string]: unknown;
}

export type UMLRelationType =
  | "association"
  | "aggregation"
  | "composition"
  | "inheritance"
  | "dependency";

export interface AgentRequest {
  systemMessage?: string;
  diagramContext?: DiagramContext | null;
  userPrompt: string;
  threadId?: string;
}

export interface BaseAction<TType extends string, TPayload> {
  type: TType;
  payload: TPayload;
}

export interface AddClassPayload {
  name: string;
  attributes?: UMLAttribute[];
}

export type AddClassAction = BaseAction<"add_class", AddClassPayload>;

export interface RenameClassPayload {
  from: string;
  to: string;
}

export type RenameClassAction = BaseAction<"rename_class", RenameClassPayload>;

export interface DeleteClassPayload {
  name: string;
  confirmed: boolean;
}

export type DeleteClassAction = BaseAction<"delete_class", DeleteClassPayload>;

export interface AddAttributePayload {
  className: string;
  attribute: UMLAttribute;
}

export type AddAttributeAction = BaseAction<"add_attribute", AddAttributePayload>;

export interface EditAttributePayload {
  className: string;
  attributeName: string;
  updates: Partial<Omit<UMLAttribute, "name">> & { name?: string };
}

export type EditAttributeAction = BaseAction<
  "edit_attribute",
  EditAttributePayload
>;

export interface RemoveAttributePayload {
  className: string;
  attributeName: string;
}

export type RemoveAttributeAction = BaseAction<
  "remove_attribute",
  RemoveAttributePayload
>;

export interface AddRelationPayload {
  source: string;
  target: string;
  type: UMLRelationType;
  sourceMultiplicity?: string;
  targetMultiplicity?: string;
  label?: string;
  name?: string;
}

export type AddRelationAction = BaseAction<
  "add_relation",
  AddRelationPayload
>;

export interface UpdateRelationPayload {
  name?: string;
  source?: string;
  target?: string;
  updates: {
    name?: string;
    source?: string;
    target?: string;
    type?: UMLRelationType;
    sourceMultiplicity?: string;
    targetMultiplicity?: string;
    label?: string;
  };
}

export type UpdateRelationAction = BaseAction<
  "update_relation",
  UpdateRelationPayload
>;

export interface DeleteRelationPayload {
  name?: string;
  source?: string;
  target?: string;
  confirmed: boolean;
}

export type DeleteRelationAction = BaseAction<
  "delete_relation",
  DeleteRelationPayload
>;

export type UMLAction =
  | AddClassAction
  | RenameClassAction
  | DeleteClassAction
  | AddAttributeAction
  | EditAttributeAction
  | RemoveAttributeAction
  | AddRelationAction
  | UpdateRelationAction
  | DeleteRelationAction;

export interface AgentResponse {
  mensaje: string;
  acciones: UMLAction[];
  metadata?: Record<string, unknown>;
}

