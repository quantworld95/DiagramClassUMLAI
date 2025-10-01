import { ApiProperty } from '@nestjs/swagger';

export class ProjectResponseDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  name: string;

  @ApiProperty()
  organizationId: number;

  @ApiProperty()
  organizationName: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  membersCount: number;

  @ApiProperty()
  diagramsCount: number;
}
