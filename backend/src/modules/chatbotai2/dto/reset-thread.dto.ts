import { IsString } from "class-validator";

export class ResetThreadDto {
  @IsString({ message: "projectId es obligatorio." })
  projectId!: string;
}


