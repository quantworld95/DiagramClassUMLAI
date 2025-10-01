import { Controller, Post, Get, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { InvitationsService } from './invitations.service';
import { CreateInvitationDto, ProcessInvitationDto } from './dto';

@ApiTags('invitations')
@Controller('invitations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  // 1. Crear invitación (SUPERUSUARIO o OWNER del proyecto)
  @Post()
  @Roles('OWNER')
  @ApiOperation({ summary: 'Crear invitación a proyecto' })
  @ApiResponse({ status: 201, description: 'Invitación creada exitosamente' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  @ApiResponse({ status: 403, description: 'Sin permisos para crear invitaciones' })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado' })
  @ApiBearerAuth()
  async createInvitation(
    @Body() createInvitationDto: CreateInvitationDto,
    @Request() req: any
  ) {
    return await this.invitationsService.createInvitation(
      createInvitationDto,
      req.user.id
    );
  }

  // 2. Validar código de invitación (público)
  @Get('validate/:code')
  @Public()
  @ApiOperation({ summary: 'Validar código de invitación' })
  @ApiParam({ name: 'code', description: 'Código único de la invitación' })
  @ApiResponse({ status: 200, description: 'Invitación válida' })
  @ApiResponse({ status: 400, description: 'Invitación inválida o expirada' })
  async validateInvitation(@Param('code') code: string) {
    return await this.invitationsService.validateInvitation(code);
  }

  // 3. Procesar invitación (flujo híbrido)
  @Post('process')
  @Public()
  @ApiOperation({ summary: 'Procesar invitación (aceptar y unirse al proyecto)' })
  @ApiResponse({ status: 200, description: 'Invitación procesada exitosamente' })
  @ApiResponse({ status: 400, description: 'Datos inválidos o invitación expirada' })
  @ApiResponse({ status: 409, description: 'Usuario ya es miembro del proyecto' })
  async processInvitation(@Body() processInvitationDto: ProcessInvitationDto) {
    return await this.invitationsService.processInvitationWithUser(
      processInvitationDto.code,
      processInvitationDto.userEmail,
      processInvitationDto.userData
    );
  }

  // 4. Listar invitaciones de un proyecto
  @Get('project/:projectId')
  @Roles('OWNER')
  @ApiOperation({ summary: 'Listar invitaciones de un proyecto' })
  @ApiParam({ name: 'projectId', description: 'ID del proyecto' })
  @ApiResponse({ status: 200, description: 'Lista de invitaciones del proyecto' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  @ApiResponse({ status: 403, description: 'Sin permisos para ver invitaciones' })
  @ApiBearerAuth()
  async getProjectInvitations(@Param('projectId') projectId: number) {
    return await this.invitationsService.getProjectInvitations(projectId);
  }

  // 5. Cancelar invitación
  @Post(':id/cancel')
  @Roles('OWNER')
  @ApiOperation({ summary: 'Cancelar invitación' })
  @ApiParam({ name: 'id', description: 'ID de la invitación' })
  @ApiResponse({ status: 200, description: 'Invitación cancelada exitosamente' })
  @ApiResponse({ status: 401, description: 'No autorizado' })
  @ApiResponse({ status: 403, description: 'Sin permisos para cancelar invitaciones' })
  @ApiResponse({ status: 404, description: 'Invitación no encontrada' })
  @ApiBearerAuth()
  async cancelInvitation(@Param('id') id: number) {
    return await this.invitationsService.cancelInvitation(id);
  }
}
