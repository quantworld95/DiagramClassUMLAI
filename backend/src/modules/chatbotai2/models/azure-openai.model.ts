

import { AzureChatOpenAI } from "@langchain/openai";

function getEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    throw new Error(
      `Azure OpenAI requiere que definas la variable de entorno ${name}`,
    );
  }
  return value.trim();
}

function extractInstanceName(endpoint: string): string {
  return endpoint
    .replace(/^https?:\/\//i, "")
    .replace(/\.openai\.azure\.com\/?$/i, "")
    .trim();
}

export function getAzureEnvSignature(): string {
  const endpoint = getEnv("AZURE_OPENAI_ENDPOINT");
  const deployment = getEnv("AZURE_OPENAI_DEPLOYMENT_NAME");
  const apiVersion = process.env.OPENAI_API_VERSION ?? "2024-02-01";
  const instance = extractInstanceName(endpoint);
  return `azure:${instance}:${deployment}:${apiVersion}`;
}

export function createAzureModelFromEnv(): AzureChatOpenAI {
  const apiKey = getEnv("AZURE_OPENAI_API_KEY");
  const endpoint = getEnv("AZURE_OPENAI_ENDPOINT");
  const deployment = getEnv("AZURE_OPENAI_DEPLOYMENT_NAME");
  const apiVersion = process.env.OPENAI_API_VERSION ?? "2024-02-01";
  const temperature = Number(process.env.CHATBOT_TEMPERATURE) || 0.2;
  const maxTokens = Number(process.env.CHATBOT_MAX_TOKENS) || undefined;
  const timeoutSeconds = Number(process.env.CHATBOT_TIMEOUT) || 90;
  const instanceName = extractInstanceName(endpoint);

  return new AzureChatOpenAI({
    model: deployment,
    temperature,
    maxTokens,
    timeout: timeoutSeconds * 1000,
    azureOpenAIApiKey: apiKey,
    azureOpenAIApiDeploymentName: deployment,
    azureOpenAIApiInstanceName: instanceName,
    azureOpenAIApiVersion: apiVersion,
  });
}



