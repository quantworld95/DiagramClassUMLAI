import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';
import { SYSTEM_INSTRUCTION, FEW_SHOTS } from './prompts';
import { GEMINI_CONFIG } from './config/gemini.config';

@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private genai: GoogleGenAI;
  private cachedSystemPrompt: string;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY not found in environment variables');
    }
    this.genai = new GoogleGenAI({ apiKey });
    this.logger.log('Gemini AI client initialized');
    this.initializeSystemPrompt();
  }

  private initializeSystemPrompt() {
    const fewShotsContext = FEW_SHOTS.map(shot => 
      `Ejemplo:\nUsuario: ${shot.user}\nModelo: ${shot.model}`
    ).join('\n\n');

    this.cachedSystemPrompt = `${SYSTEM_INSTRUCTION}

${fewShotsContext}`;
    
    this.logger.log('System prompt cached in memory (reduces processing overhead)');
  }

  async generateDiagram(prompt: string): Promise<{ mermaidCode: string; tokensUsed?: number; cacheHit: boolean }> {
    try {
      this.logger.log('Generating diagram with Gemini...');

      const fullPrompt = `${this.cachedSystemPrompt}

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
        cacheHit: false, // Caché local en memoria, no caché de Gemini API
      };
    } catch (error) {
      this.logger.error('Failed to generate diagram', error);
      throw error;
    }
  }
}
