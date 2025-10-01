import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete, 
  UseGuards,
  Request 
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectResponseDto } from './dto/project-response.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { ResponseDto } from '@/common/dto/response.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';

@ApiTags('Projects')
@ApiBearerAuth()
@Controller('projects')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @Roles('EDITOR') // Solo OWNER puede crear proyectos
  @ApiOperation({ summary: 'Crear proyecto (solo OWNER)' })
  @ApiResponse({ status: 201, description: 'Proyecto creado exitosamente', type: ProjectResponseDto })
  @ApiResponse({ status: 403, description: 'Solo los OWNER pueden crear proyectos' })
  create(@Body() createProjectDto: CreateProjectDto, @Request() req) {
    return this.projectsService.create(createProjectDto, req.user)
      .then(result => ResponseDto.success(result, 'Proyecto creado exitosamente'));
  }


  @Get()
  @ApiOperation({ summary: 'Obtener todos los proyectos' })
  @ApiResponse({ status: 200, description: 'Lista de proyectos', type: [ProjectResponseDto] })
  findAll() {
    return this.projectsService.findAll()
      .then(result => ResponseDto.success(result, 'Proyectos obtenidos exitosamente'));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener proyecto por ID' })
  @ApiResponse({ status: 200, description: 'Proyecto encontrado', type: ProjectResponseDto })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado' })
  findOne(@Param('id') id: string) {
    const projectId = parseInt(id);
    return this.projectsService.findOne(projectId)
      .then(result => ResponseDto.success(result, 'Proyecto encontrado'));
  }

  @Get(':id/members')
  @ApiOperation({ summary: 'Obtener miembros del proyecto' })
  @ApiResponse({ status: 200, description: 'Miembros del proyecto' })
  getProjectMembers(@Param('id') id: string) {
    const projectId = parseInt(id);
    return this.projectsService.getProjectMembers(projectId)
      .then(result => ResponseDto.success(result, 'Miembros del proyecto obtenidos'));
  }

  @Post(':id/members')
  @Roles('EDITOR') // Solo OWNER puede agregar miembros
  @ApiOperation({ summary: 'Agregar miembro al proyecto (solo OWNER)' })
  @ApiResponse({ status: 201, description: 'Miembro agregado exitosamente' })
  @ApiResponse({ status: 403, description: 'Solo los OWNER pueden agregar miembros' })
  addMember(@Param('id') id: string, @Body() addMemberDto: AddMemberDto, @Request() req) {
    const projectId = parseInt(id);
    return this.projectsService.addMember(projectId, addMemberDto, req.user)
      .then(() => ResponseDto.success(null, 'Miembro agregado exitosamente'));
  }

  @Delete(':id/members/:userId')
  @Roles('EDITOR') // Solo OWNER puede remover miembros
  @ApiOperation({ summary: 'Remover miembro del proyecto (solo OWNER)' })
  @ApiResponse({ status: 200, description: 'Miembro removido exitosamente' })
  @ApiResponse({ status: 403, description: 'Solo los OWNER pueden remover miembros' })
  removeMember(@Param('id') id: string, @Param('userId') userId: string, @Request() req) {
    const projectId = parseInt(id);
    const memberUserId = parseInt(userId);
    return this.projectsService.removeMember(projectId, memberUserId, req.user)
      .then(() => ResponseDto.success(null, 'Miembro removido exitosamente'));
  }

  @Patch(':id')
  @Roles('EDITOR') // Solo OWNER puede actualizar proyectos
  @ApiOperation({ summary: 'Actualizar proyecto (solo OWNER)' })
  @ApiResponse({ status: 200, description: 'Proyecto actualizado exitosamente', type: ProjectResponseDto })
  @ApiResponse({ status: 403, description: 'Solo los OWNER pueden actualizar proyectos' })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado' })
  update(@Param('id') id: string, @Body() updateProjectDto: UpdateProjectDto, @Request() req) {
    const projectId = parseInt(id);
    return this.projectsService.update(projectId, updateProjectDto, req.user)
      .then(result => ResponseDto.success(result, 'Proyecto actualizado exitosamente'));
  }

  @Delete(':id')
  @Roles('EDITOR') // Solo OWNER puede eliminar proyectos
  @ApiOperation({ summary: 'Eliminar proyecto (solo OWNER)' })
  @ApiResponse({ status: 200, description: 'Proyecto eliminado exitosamente' })
  @ApiResponse({ status: 403, description: 'Solo los OWNER pueden eliminar proyectos' })
  @ApiResponse({ status: 404, description: 'Proyecto no encontrado' })
  remove(@Param('id') id: string, @Request() req) {
    const projectId = parseInt(id);
    return this.projectsService.remove(projectId, req.user)
      .then(() => ResponseDto.success(null, 'Proyecto eliminado exitosamente'));
  }
}
