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
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { OrganizationResponseDto } from './dto/organization-response.dto';
import { ResponseDto } from '@/common/dto/response.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';

@ApiTags('Organizations')
@ApiBearerAuth()
@Controller('organizations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Post()
  @Roles('EDITOR') // Solo OWNER puede crear organizaciones
  @ApiOperation({ summary: 'Crear organización (solo OWNER)' })
  @ApiResponse({ status: 201, description: 'Organización creada exitosamente', type: OrganizationResponseDto })
  @ApiResponse({ status: 403, description: 'Solo los OWNER pueden crear organizaciones' })
  create(@Body() createOrganizationDto: CreateOrganizationDto, @Request() req) {
    return this.organizationsService.create(createOrganizationDto, req.user)
      .then(result => ResponseDto.success(result, 'Organización creada exitosamente'));
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las organizaciones' })
  @ApiResponse({ status: 200, description: 'Lista de organizaciones', type: [OrganizationResponseDto] })
  findAll() {
    return this.organizationsService.findAll()
      .then(result => ResponseDto.success(result, 'Organizaciones obtenidas exitosamente'));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener organización por ID' })
  @ApiResponse({ status: 200, description: 'Organización encontrada', type: OrganizationResponseDto })
  @ApiResponse({ status: 404, description: 'Organización no encontrada' })
  findOne(@Param('id') id: string) {
    const organizationId = parseInt(id);
    return this.organizationsService.findOne(organizationId)
      .then(result => ResponseDto.success(result, 'Organización encontrada'));
  }

  @Get(':id/projects')
  @ApiOperation({ summary: 'Obtener proyectos de la organización' })
  @ApiResponse({ status: 200, description: 'Proyectos de la organización' })
  getOrganizationProjects(@Param('id') id: string) {
    const organizationId = parseInt(id);
    return this.organizationsService.getOrganizationProjects(organizationId)
      .then(result => ResponseDto.success(result, 'Proyectos de la organización obtenidos'));
  }

  @Patch(':id')
  @Roles('EDITOR') // Solo OWNER puede actualizar organizaciones
  @ApiOperation({ summary: 'Actualizar organización (solo OWNER)' })
  @ApiResponse({ status: 200, description: 'Organización actualizada exitosamente', type: OrganizationResponseDto })
  @ApiResponse({ status: 403, description: 'Solo los OWNER pueden actualizar organizaciones' })
  @ApiResponse({ status: 404, description: 'Organización no encontrada' })
  update(@Param('id') id: string, @Body() updateOrganizationDto: UpdateOrganizationDto, @Request() req) {
    const organizationId = parseInt(id);
    const result = this.organizationsService.update(organizationId, updateOrganizationDto, req.user);
    return ResponseDto.success(result, 'Organización actualizada exitosamente');
  }

  @Delete(':id')
  @Roles('EDITOR') // Solo OWNER puede eliminar organizaciones
  @ApiOperation({ summary: 'Eliminar organización (solo OWNER)' })
  @ApiResponse({ status: 200, description: 'Organización eliminada exitosamente' })
  @ApiResponse({ status: 403, description: 'Solo los OWNER pueden eliminar organizaciones' })
  @ApiResponse({ status: 404, description: 'Organización no encontrada' })
  remove(@Param('id') id: string, @Request() req) {
    const organizationId = parseInt(id);
    this.organizationsService.remove(organizationId, req.user);
    return ResponseDto.success(null, 'Organización eliminada exitosamente');
  }
}
