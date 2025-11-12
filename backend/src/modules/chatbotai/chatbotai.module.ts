import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '@/common/prisma/prisma.module';
import { ChatbotAIController } from './chatbotai.controller';
import { ChatbotAIService } from './chatbotai.service';
import { LangChainConfig } from './langchain/langchain.config';
import { UMLAgentService } from './langchain/uml-agent.service';

@Module({
  imports: [ConfigModule, PrismaModule],
  controllers: [ChatbotAIController],
  providers: [
    ChatbotAIService,
    LangChainConfig,
    UMLAgentService,
  ],
  exports: [ChatbotAIService],
})
export class ChatbotAIModule {}

