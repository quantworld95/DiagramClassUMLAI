import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AzureOpenAI } from 'openai';

@Injectable()
export class PruebaService {
  private readonly logger = new Logger(PruebaService.name);
  private readonly client: AzureOpenAI;
  private readonly modelName: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('chatbot.apiKey');
    const deployment = this.configService.get<string>('chatbot.azureDeploymentName');
    const endpoint = this.configService.get<string>('chatbot.azureEndpoint');
    const apiVersion = this.configService.get<string>('chatbot.azureApiVersion') || '2024-02-01';

    if (!apiKey) {
      throw new Error('Falta chatbot.apiKey para Azure OpenAI');
    }
    if (!endpoint) {
      throw new Error('Falta chatbot.baseURL para Azure OpenAI');
    }
    if (!deployment) {
      throw new Error('Falta chatbot.azureDeploymentName para Azure OpenAI');
    }

    this.modelName = this.configService.get<string>('chatbot.model') || deployment;
    this.client = new AzureOpenAI({
      endpoint,
      apiKey,
      deployment,
      apiVersion,
    });
  }

  async testChat(): Promise<string> {
    const temperature = this.configService.get<number>('chatbot.temperature') ?? 0.3;

    const response = await this.client.chat.completions.create({
      messages: [
        { role: 'system', content: 'You are a helpful assistant.' },
        {
          role: 'user',
          content: 'I am going to Paris, what should I see?.',
        },
      ],
      max_tokens: 512,
      temperature,
      top_p: 1,
      model: this.modelName,
    });

    const content = response.choices?.[0]?.message?.content?.trim();

    if (!content) {
      this.logger.warn('Azure OpenAI devolvió una respuesta vacía.');
      return 'Sin respuesta del modelo.';
    }

    return content;
  }
}
