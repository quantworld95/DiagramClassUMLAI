import { IsInt, IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GenerateDiagramDto {
  @ApiProperty({ 
    description: 'ID del proyecto donde se generará el diagrama', 
    example: 1 
  })
  @IsInt()
  projectId: number;

  @ApiProperty({ 
    description: 'Descripción en lenguaje natural para generar el diagrama',
    example: 'Dominio: reservas de hotel. Objetivo: gestionar huéspedes, reservas, asignación de habitaciones y pagos. Clases: Huesped, Reserva, Habitacion, Pago.',
    minLength: 10,
    maxLength: 5000
  })
  @IsString()
  @MinLength(10, { message: 'El prompt debe tener al menos 10 caracteres' })
  @MaxLength(5000, { message: 'El prompt no puede exceder 5000 caracteres' })
  prompt: string;
}
