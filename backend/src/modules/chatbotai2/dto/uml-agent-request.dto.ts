import { Type } from "class-transformer";
import { IsObject, IsOptional, IsString, MaxLength } from "class-validator";

export class UmlAgentRequestDto {
  @IsString({ message: "projectId es obligatorio." })
  projectId!: string;

  @IsOptional()
  @IsString()
  diagramMermaid?: string;

  @IsOptional()
  @IsObject()
  @Type(() => Object)
  diagramContext?: Record<string, unknown>;

  @IsString({ message: "prompt es obligatorio." })
  @MaxLength(2000, {
    message: "El prompt no debe superar los 2000 caracteres.",
  })
  prompt!: string;
}

