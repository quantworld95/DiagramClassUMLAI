import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '@/common/decorators/public.decorator';
import { PruebaService } from './prueba.service';

@ApiTags('Prueba Azure OpenAI')
@Controller('prueba')
export class PruebaController {
  constructor(private readonly pruebaService: PruebaService) {}

  @Get('test')
  @ApiOperation({ summary: 'Probar conexión con Azure OpenAI' })
  @ApiResponse({ status: 200, description: 'Respuesta del modelo Azure OpenAI' })
  @Public()
  async testConnection() {
    const message = await this.pruebaService.testChat();
    return {
      success: true,
      message,
    };
  }
}
