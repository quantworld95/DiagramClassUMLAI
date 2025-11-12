import { Module } from "@nestjs/common";

import { ChatbotAi2Controller } from "./chatbotai2.controller";
import { ChatbotAi2Service } from "./chatbotai2.service";

@Module({
  controllers: [ChatbotAi2Controller],
  providers: [ChatbotAi2Service],
  exports: [ChatbotAi2Service],
})
export class ChatbotAi2Module {}

