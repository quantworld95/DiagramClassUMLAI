import { IsNumber, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddMemberDto {
  @ApiProperty({
    example: 2,
    description: 'ID del usuario a agregar'
  })
  @IsNumber()
  userId: number;

  @ApiProperty({
    example: 'EDITOR',
    description: 'Rol del usuario en el proyecto',
    enum: ['EDITOR', 'VIEWER']
  })
  @IsString()
  role: string;
}
