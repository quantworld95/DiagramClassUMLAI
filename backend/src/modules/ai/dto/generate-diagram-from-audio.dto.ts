import { IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GenerateDiagramFromAudioDto {
  @ApiProperty({
    example: 1,
    description: 'ID del proyecto donde se generará el diagrama',
  })
  @IsNumber()
  projectId: number;
}

