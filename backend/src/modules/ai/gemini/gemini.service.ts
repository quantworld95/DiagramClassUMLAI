import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';
import { SYSTEM_INSTRUCTION, FEW_SHOTS } from './prompts';
import { GEMINI_CONFIG } from './config/gemini.config';

@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private genai: GoogleGenAI;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY not found in environment variables');
    }
    this.genai = new GoogleGenAI({ apiKey });
    this.logger.log('Gemini AI client initialized');
  }

  async generateDiagram(prompt: string): Promise<{ mermaidCode: string; tokensUsed?: number; cacheHit: boolean }> {
    try {
      this.logger.log('Generating diagram with Gemini...');

      const fewShotsContext = FEW_SHOTS.map(shot => 
        `Ejemplo:\nUsuario: ${shot.user}\nModelo: ${shot.model}`
      ).join('\n\n');

      const fullPrompt = `${SYSTEM_INSTRUCTION}

${fewShotsContext}

Ahora genera el diagrama para:
${prompt}`;

      const response = await this.genai.models.generateContent({
        model: GEMINI_CONFIG.model,
        contents: fullPrompt,
        config: {
          temperature: GEMINI_CONFIG.temperature,
        },
      });

      const mermaidCode = response.text;
      
      this.logger.log('Diagram generated successfully');

      return {
        mermaidCode: mermaidCode.trim(),
        tokensUsed: response.usageMetadata?.totalTokenCount,
        cacheHit: response.usageMetadata?.cachedContentTokenCount > 0,
      };
    } catch (error) {
      this.logger.error('Failed to generate diagram', error);
      throw error;
    }
  }
}
