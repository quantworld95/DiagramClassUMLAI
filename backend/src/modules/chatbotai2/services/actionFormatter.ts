import { AIMessage } from "@langchain/core/messages";

import { AgentResponse, UMLAction } from "../types";

function hasTextField(value: unknown): value is { text: unknown } {
  return typeof value === "object" && value !== null && "text" in value;
}

function coerceContentToString(content: AIMessage["content"]): string {
  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((item) => {
        if (typeof item === "string") {
          return item;
        }
        if (hasTextField(item)) {
          return String(item.text ?? "");
        }
        return "";
      })
      .join("\n")
      .trim();
  }

if (hasTextField(content)) {
  const { text } = content as { text?: unknown };
  return String(text ?? "");
  }

  return "";
}

function isUmlAction(value: unknown): value is UMLAction {
  if (!value || typeof value !== "object") {
    return false;
  }

  const action = value as UMLAction;
  if (!("type" in action) || !("payload" in action)) {
    return false;
  }

  const allowedTypes = new Set([
    "add_class",
    "rename_class",
    "delete_class",
    "add_attribute",
    "edit_attribute",
    "remove_attribute",
  ]);

  return typeof (action as { type: unknown }).type === "string" &&
    allowedTypes.has(action.type as UMLAction["type"])
    ? true
    : false;
}

function isAgentResponsePayload(value: unknown): value is AgentResponse {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as AgentResponse;
  return (
    typeof candidate.mensaje === "string" &&
    Array.isArray(candidate.acciones) &&
    candidate.acciones.every(isUmlAction)
  );
}

export function formatAgentOutput(message: AIMessage): AgentResponse {
  const rawContent = coerceContentToString(message.content);

  try {
    const parsed = JSON.parse(rawContent);
    if (isAgentResponsePayload(parsed)) {
      return parsed;
    }
  } catch {
    // Ignore parsing errors and fall back to default response.
  }

  const fallbackMensaje =
    rawContent ||
    "No pude interpretar la respuesta del modelo. Por favor, verifica la instrucción.";

  return {
    mensaje: fallbackMensaje,
    acciones: [],
  };
}

