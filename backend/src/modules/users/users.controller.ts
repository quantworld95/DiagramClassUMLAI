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
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { ResponseDto } from '@/common/dto/response.dto';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles('EDITOR') // Solo OWNER puede crear usuarios
  @ApiOperation({ summary: 'Crear usuario (solo OWNER)' })
  @ApiResponse({ status: 201, description: 'Usuario creado exitosamente', type: UserResponseDto })
  @ApiResponse({ status: 403, description: 'Solo los OWNER pueden crear usuarios' })
  @ApiResponse({ status: 409, description: 'El email ya está registrado' })
  async create(@Body() createUserDto: CreateUserDto, @Request() req) {
    const result = await this.usersService.create(createUserDto, req.user);
    return ResponseDto.success(result, 'Usuario creado exitosamente');
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los usuarios' })
  @ApiResponse({ status: 200, description: 'Lista de usuarios', type: [UserResponseDto] })
  async findAll() {
    const result = await this.usersService.findAll();
    return ResponseDto.success(result, 'Usuarios obtenidos exitosamente');
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener usuario por ID' })
  @ApiResponse({ status: 200, description: 'Usuario encontrado', type: UserResponseDto })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  async findOne(@Param('id') id: string) {
    const userId = parseInt(id);
    const result = await this.usersService.findOne(userId);
    return ResponseDto.success(result, 'Usuario encontrado');
  }

  @Get(':id/projects')
  @ApiOperation({ summary: 'Obtener proyectos del usuario' })
  @ApiResponse({ status: 200, description: 'Proyectos del usuario' })
  async getUserProjects(@Param('id') id: string) {
    const userId = parseInt(id);
    const result = await this.usersService.getUserProjects(userId);
    return ResponseDto.success(result, 'Proyectos del usuario obtenidos');
  }

  @Patch(':id')
  @Roles('EDITOR') // Solo OWNER puede actualizar usuarios
  @ApiOperation({ summary: 'Actualizar usuario (solo OWNER)' })
  @ApiResponse({ status: 200, description: 'Usuario actualizado exitosamente', type: UserResponseDto })
  @ApiResponse({ status: 403, description: 'Solo los OWNER pueden actualizar usuarios' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  @ApiResponse({ status: 409, description: 'El email ya está registrado' })
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto, @Request() req) {
    const userId = parseInt(id);
    const result = await this.usersService.update(userId, updateUserDto, req.user);
    return ResponseDto.success(result, 'Usuario actualizado exitosamente');
  }

  @Delete(':id')
  @Roles('EDITOR') // Solo OWNER puede eliminar usuarios
  @ApiOperation({ summary: 'Eliminar usuario (solo OWNER)' })
  @ApiResponse({ status: 200, description: 'Usuario eliminado exitosamente' })
  @ApiResponse({ status: 403, description: 'Solo los OWNER pueden eliminar usuarios' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  async remove(@Param('id') id: string, @Request() req) {
    const userId = parseInt(id);
    await this.usersService.remove(userId, req.user);
    return ResponseDto.success(null, 'Usuario eliminado exitosamente');
  }
}
