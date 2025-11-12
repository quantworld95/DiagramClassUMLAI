import { Controller, Post, Body, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { ChatbotAIService } from './chatbotai.service';
import { ProcessCommandDto, AIActionResponseDto } from './dto';

@ApiTags('Chatbot AI')
@Controller('chatbotai')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ChatbotAIController {
  constructor(
    private readonly chatbotAIService: ChatbotAIService,
  ) {}

  @Post('process-command')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Procesar comando del chatbot',
    description:
      'Recibe un comando en lenguaje natural y devuelve acciones estructuradas para modificar el diagrama UML',
  })
  @ApiResponse({
    status: 200,
    description: 'Comando procesado exitosamente',
    type: AIActionResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'No autorizado',
  })
  @ApiResponse({
    status: 404,
    description: 'Proyecto no encontrado o sin permisos',
  })
  async processCommand(
    @Body() dto: ProcessCommandDto,
    @Request() req: any,
  ): Promise<AIActionResponseDto> {
    const userId = req.user.id;

    return await this.chatbotAIService.processCommand(dto, userId);
  }
}

