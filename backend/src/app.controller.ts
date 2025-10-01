import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller()
export class AppController {
  @Get()
  @ApiOperation({ summary: 'Health check' })
  @ApiResponse({ status: 200, description: 'API is running' })
  getHealth() {
    return {
      message: 'UML Collaborative System API',
      status: 'running',
      timestamp: new Date().toISOString(),
    };
  }
}
