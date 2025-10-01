import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '@/common/prisma/prisma.module';
import { AIController } from './ai.controller';
import { AIService } from './ai.service';
import { GeminiService } from './gemini/gemini.service';

@Module({
  imports: [ConfigModule, PrismaModule],
  controllers: [AIController],
  providers: [AIService, GeminiService],
  exports: [AIService],
})
export class AIModule {}
