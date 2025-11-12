import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AzureChatOpenAI } from '@langchain/openai';



/**
 * Configuración centralizada del modelo Azure OpenAI.
 * Solo se soporta este proveedor.
 */
@Injectable()
export class LangChainConfig {
  private readonly logger = new Logger(LangChainConfig.name);
  private modelPromise: Promise<AzureChatOpenAI> | null = null;

  constructor(private readonly configService: ConfigService) {
    this.logResolvedConfig();
  }

  /**
   * Devuelve la instancia del modelo Azure (lazy).
   */
  async getModel(): Promise<AzureChatOpenAI> {
    if (!this.modelPromise) {
      this.modelPromise = Promise.resolve(this.createAzureModel());
    }
    return this.modelPromise;
  }

  private createAzureModel(): AzureChatOpenAI {
    const apiKey = this.configService.get<string>('chatbot.apiKey');
    const deploymentName = this.configService.get<string>('chatbot.azureDeploymentName');
    const apiVersion = this.configService.get<string>('chatbot.azureApiVersion') || '2024-02-01';
    const temperature = this.configService.get<number>('chatbot.temperature') ?? 0.3;
    const maxTokens = this.configService.get<number>('chatbot.maxTokens') ?? 4000;
    const timeoutSeconds = this.configService.get<number>('chatbot.timeout') ?? 90;
    const instanceName =
      this.configService.get<string>('chatbot.azureInstanceName') ||
      this.extractInstanceFromBaseURL(this.configService.get<string>('chatbot.baseURL'));

    if (!apiKey) {
      throw new Error('Falta chatbot.apiKey para Azure OpenAI');
    }
    if (!deploymentName) {
      throw new Error('Falta chatbot.azureDeploymentName para Azure OpenAI');
    }
    if (!instanceName) {
      throw new Error(
        'Azure OpenAI requiere chatbot.azureInstanceName o una baseURL con formato https://<instance>.openai.azure.com',
      );
    }

    this.logger.log('🔵 Inicializando AzureChatOpenAI...');
    return new AzureChatOpenAI({
      model: deploymentName,
      temperature,
      maxTokens: maxTokens === 4000 ? undefined : maxTokens,
      timeout: timeoutSeconds * 1000,
      azureOpenAIApiKey: apiKey,
      azureOpenAIApiInstanceName: instanceName,
      azureOpenAIApiDeploymentName: deploymentName,
      azureOpenAIApiVersion: apiVersion,
    });
  }

  private extractInstanceFromBaseURL(baseURL?: string | null): string | undefined {
    if (!baseURL) {
      return undefined;
    }
    const match = baseURL.match(/https?:\/\/([^.]+)\.openai\.azure\.com/i);
    return match?.[1];
  }

  private logResolvedConfig(): void {
    const deployment = this.configService.get<string>('chatbot.azureDeploymentName') || 'N/A';
    const instance =
      this.configService.get<string>('chatbot.azureInstanceName') ||
      this.extractInstanceFromBaseURL(this.configService.get<string>('chatbot.baseURL')) ||
      'N/A';
    const apiVersion = this.configService.get<string>('chatbot.azureApiVersion') || '2024-02-01';
    const timeout = this.configService.get<number>('chatbot.timeout') ?? 90;

    this.logger.log(
      `LangChain configurado - Azure OpenAI | Deployment: ${deployment} | Instance: ${instance} | API Version: ${apiVersion} | Timeout: ${timeout}s`,
    );
  }
}

