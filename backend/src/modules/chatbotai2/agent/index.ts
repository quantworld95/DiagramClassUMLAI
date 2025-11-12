import {
  AIMessage,
  HumanMessage,
  SystemMessage,
  BaseMessage,
} from "@langchain/core/messages";
import { createAgent, trimMessages } from "langchain";
import { MemorySaver } from "@langchain/langgraph";

import { formatAgentOutput } from "../services/actionFormatter";
import { systemPrompt } from "../prompts/system.prompt";
import { buildUmlTools } from "../tools/uml-tools.factory";
import { AgentRequest, AgentResponse } from "../types";
import {
  createAzureModelFromEnv,
  getAzureEnvSignature,
} from "../models/azure-openai.model";

const tools = buildUmlTools();

let agentInstance: ReturnType<typeof createAgent> | null = null;
let cachedAgentKey: string | null = null;
const conversationStore = new Map<string, BaseMessage[]>();
const checkpointer = new MemorySaver();

async function limitMessages(
  messages: BaseMessage[],
): Promise<BaseMessage[]> {
  if (messages.length <= 4) {
    return messages;
  }

  const trimmed = await trimMessages(messages, {
    strategy: "last",
    startOn: "human",
    endOn: ["human", "tool"],
    maxTokens: 4,
    tokenCounter: (entries) => entries.length,
  });

  return trimmed.length > 4 ? trimmed.slice(-4) : trimmed;
}

export interface UmlAgentOptions {
  /**
   * Modelo a utilizar. Si se provee, tiene prioridad sobre la configuración Azure.
   */
  model?: unknown;
}

function resolveModel(options?: UmlAgentOptions): {
  model: unknown;
  cacheKey: string;
} {
  if (options?.model) {
    return {
      model: options.model,
      cacheKey: "custom-model",
    };
  }

  return {
    model: createAzureModelFromEnv(),
    cacheKey: getAzureEnvSignature(),
  };
}

function getAgent(options?: UmlAgentOptions) {
  const { model, cacheKey } = resolveModel(options);

  if (!agentInstance || cachedAgentKey !== cacheKey) {
    cachedAgentKey = cacheKey;
    agentInstance = createAgent({
      model,
      tools,
      systemPrompt,
      checkpointer,
    });
  }

  return agentInstance;
}

function extractAssistantMessage(response: unknown): AIMessage | null {
  const messages = (response as { messages?: unknown[] })?.messages;
  if (!Array.isArray(messages)) {
    return null;
  }

  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = messages[i];
    if (message instanceof AIMessage) {
      return message;
    }

    const maybeType =
      typeof (message as { _getType?: () => string })._getType === "function"
        ? (message as { _getType?: () => string })._getType!()
        : null;

    if (maybeType === "ai") {
      const aiLike = message as {
        content: AIMessage["content"];
        name?: string;
        additional_kwargs?: Record<string, unknown>;
      };
      return new AIMessage({
        content: aiLike.content,
        name: aiLike.name,
        additional_kwargs: aiLike.additional_kwargs ?? {},
      });
    }

    if (
      typeof message === "object" &&
      message !== null &&
      "role" in message &&
      (message as { role: unknown }).role === "assistant"
    ) {
      const rawContent = (message as { content?: unknown }).content ?? "";
      const content =
        typeof rawContent === "string"
          ? rawContent
          : JSON.stringify(rawContent);
      return new AIMessage({ content });
    }

    if (
      typeof message === "object" &&
      message !== null &&
      (message as { type?: unknown }).type === "ai"
    ) {
      const aiLike = message as {
        content?: unknown;
        name?: string;
        additional_kwargs?: Record<string, unknown>;
      };
      const content =
        typeof aiLike.content === "string"
          ? aiLike.content
          : JSON.stringify(aiLike.content ?? "");
      return new AIMessage({
        content,
        name: aiLike.name,
        additional_kwargs: aiLike.additional_kwargs ?? {},
      });
    }
  }

  return null;
}

export async function runUmlAgent(
  request: AgentRequest,
  options?: UmlAgentOptions,
): Promise<AgentResponse> {
  const agent = getAgent(options);
  const threadId = request.threadId ?? "uml-agent-default-thread";
  const { systemMessage, diagramContext, userPrompt } = request;

  const history = conversationStore.get(threadId) ?? [];
  const workingMessages: BaseMessage[] = [...history];

  if (
    workingMessages.length === 0 &&
    systemMessage &&
    systemMessage.trim().length > 0
  ) {
    workingMessages.push(new SystemMessage(systemMessage));
  }

  workingMessages.push(new HumanMessage(userPrompt));

  const messages = await limitMessages(workingMessages);

  const response = await agent.invoke(
    { messages },
    {
      configurable: {
        diagramContext: diagramContext ?? null,
        thread_id: threadId,
      },
    },
  );

  const assistantMessage = extractAssistantMessage(response);
  if (!assistantMessage) {
    return {
      mensaje:
        "No se obtuvo una respuesta del agente. Intenta reformular la instrucción.",
      acciones: [],
    };
  }

  const responseMessages = Array.isArray(
    (response as { messages?: BaseMessage[] })?.messages,
  )
    ? ((response as { messages?: BaseMessage[] })?.messages as BaseMessage[])
    : [
        ...messages,
        ...(assistantMessage ? [assistantMessage] : []),
      ];

  const updatedHistory = await limitMessages(responseMessages);
  conversationStore.set(threadId, updatedHistory);

  return formatAgentOutput(assistantMessage);
}

export function resetAgentThread(threadId: string): boolean {
  return conversationStore.delete(threadId);
}

