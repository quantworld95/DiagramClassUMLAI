import { registerAs } from '@nestjs/config';

/**
 * Configuración del Chatbot AI
 * Centraliza todas las variables de entorno relacionadas al modelo LLM
 */
export default registerAs('chatbot', () => {
  const openAiKey = process.env.OPENAI_API_KEY;
  const azureKey = process.env.AZURE_OPENAI_API_KEY;

  if (!openAiKey && !azureKey) {
    throw new Error(
      'No se encontró ninguna key para el chatbot. ' +
      'Define OPENAI_API_KEY o AZURE_OPENAI_API_KEY en tu archivo .env',
    );
  }

  return {
    // API Key del proveedor (OpenAI o Azure OpenAI)
    apiKey: openAiKey ?? azureKey ?? '',

    // Modelo a usar
    // Formato para LangChain: "provider:model" -> "openai:gpt-4"
    // Para Azure: usar el nombre del deployment, ej: "gpt-4o"
    model: process.env.CHATBOT_MODEL || 'openai:gpt-4',

    // Parámetros del modelo
    temperature: parseFloat(process.env.CHATBOT_TEMPERATURE) || 0.3,
    maxTokens: parseInt(process.env.CHATBOT_MAX_TOKENS, 10) || 4000,
    timeout: parseInt(process.env.CHATBOT_TIMEOUT, 10) || 90,

    // Endpoint personalizado (opcional, para usar OpenAI compatible APIs)
    // Para Azure OpenAI: "https://{resource-name}.openai.azure.com"
    // Ejemplo: "https://api.openai.com/v1" o "https://mi-recurso.openai.azure.com"
    baseURL: process.env.CHATBOT_BASE_URL || undefined,
    azureEndpoint: process.env.AZURE_OPENAI_ENDPOINT || undefined,

    // Azure OpenAI específico
    // API Version para Azure (ej: "2024-02-15-preview")
    azureApiVersion: process.env.AZURE_OPENAI_API_VERSION || '2024-02-15-preview',
    
    // Deployment name para Azure (nombre del deployment, no el modelo)
    azureDeploymentName: process.env.AZURE_OPENAI_DEPLOYMENT_NAME || undefined,

    // Configuración de memoria/conversación
    maxMessagesBeforeSummary: parseInt(process.env.CHATBOT_MAX_MESSAGES_BEFORE_SUMMARY, 10) || 20,
    maxTokensBeforeSummary: parseInt(process.env.CHATBOT_MAX_TOKENS_BEFORE_SUMMARY, 10) || 4000,
    
    // Habilitar summarization (desactivado por defecto para testing)
    enableSummarization: process.env.CHATBOT_ENABLE_SUMMARIZATION === 'true',
  };
});

