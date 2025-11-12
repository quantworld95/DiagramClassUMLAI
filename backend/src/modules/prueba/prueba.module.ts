import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PruebaService } from './prueba.service';
import { PruebaController } from './prueba.controller';

@Module({
  imports: [ConfigModule],
  controllers: [PruebaController],
  providers: [PruebaService],
})
export class PruebaModule {}
