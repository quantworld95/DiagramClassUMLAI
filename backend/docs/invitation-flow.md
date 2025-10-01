# Flujo Práctico de Invitaciones

## 🔗 Flujo Completo de Invitación

### 1. OWNER crea la invitación:
```
POST /invitations
{
  "projectId": 1,
  "invitedEmail": "usuario@ejemplo.com",
  "role": "EDITOR"
}
```

### 2. Sistema genera enlace único:
```
https://tuapp.com/invite/abc123xyz789
```

### 3. OWNER envía el enlace por email:
```
"¡Hola! Te invito a colaborar en el proyecto 'Mi Proyecto Web'. 
Haz clic aquí para unirte: https://tuapp.com/invite/abc123xyz789"
```

### 4. Usuario hace clic en el enlace:

**Caso A - Usuario NO existe:**
```
Usuario clic → Página de registro → Llena formulario → Se registra → Automáticamente se une al proyecto
```

**Caso B - Usuario SÍ existe:**
```
Usuario clic → Página de login → Se autentica → Automáticamente se une al proyecto
```

## Implementación Práctica

### Frontend - Página de invitación
```typescript
// GET /invite/:code
async function handleInvitation(code) {
  // 1. Validar código de invitación
  const response = await fetch(`/api/invitations/validate/${code}`);
  const { invitation, userExists } = await response.json();
  
  if (userExists) {
    // Redirigir a login
    window.location.href = `/login?invite=${code}`;
  } else {
    // Redirigir a registro
    window.location.href = `/register?invite=${code}`;
  }
}
```

### Backend - Validar invitación
```typescript
@Get('invitations/validate/:code')
async validateInvitation(@Param('code') code: string) {
  const invitation = await this.invitationsService.validateInvitation(code);
  
  // Verificar si el usuario ya existe
  const existingUser = await this.usersService.findByEmail(invitation.invitedEmail);
  
  return {
    invitation,
    userExists: !!existingUser,
    userEmail: invitation.invitedEmail
  };
}
```

## Flujo de Registro con Invitación

### Frontend - Formulario de registro
```typescript
async function registerWithInvitation(formData, inviteCode) {
  const response = await fetch('/api/auth/register-with-invitation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...formData,
      inviteCode
    })
  });
  
  if (response.ok) {
    // Usuario registrado y automáticamente miembro del proyecto
    window.location.href = '/dashboard';
  }
}
```

### Backend - Registro con invitación
```typescript
@Post('auth/register-with-invitation')
async registerWithInvitation(@Body() registerDto: RegisterWithInvitationDto) {
  return await this.authService.registerWithInvitation(registerDto);
}
```

## Flujo de Login con Invitación

### Frontend - Login con invitación
```typescript
async function loginWithInvitation(credentials, inviteCode) {
  const response = await fetch('/api/auth/login-with-invitation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...credentials,
      inviteCode
    })
  });
  
  if (response.ok) {
    // Usuario autenticado y automáticamente miembro del proyecto
    window.location.href = '/dashboard';
  }
}
```

## Resultado Final

Después de completar cualquiera de los flujos:
- ✅ Usuario aparece en la lista de miembros del proyecto
- ✅ Puede acceder al proyecto según su rol
- ✅ La invitación se marca como `ACCEPTED`
- ✅ Se registra la fecha de aceptación

## Verificación en el Proyecto

```typescript
// GET /projects/:id/members
// Ahora mostrará al nuevo miembro
[
  {
    "userId": 2,
    "userName": "Usuario Nuevo",
    "userEmail": "usuario@ejemplo.com",
    "role": "EDITOR"
  }
]
```

## Flujo Transaccional Mejorado

### Opción 1 - Flujo Híbrido (Recomendado):
```typescript
async processInvitationWithUser(invitationCode, userEmail) {
  return await prisma.$transaction(async (tx) => {
    // 1. Validar invitación
    const invitation = await tx.invitation.findUnique({
      where: { code: invitationCode, status: 'PENDING' }
    });
    
    if (!invitation || invitation.expiresAt < new Date()) {
      throw new Error('Invitación inválida o expirada');
    }
    
    // 2. Verificar si el usuario ya existe
    let user = await tx.user.findUnique({
      where: { email: userEmail }
    });
    
    if (!user) {
      // Usuario no existe - crear nuevo
      user = await tx.user.create({
        data: { email: userEmail, ...otherData }
      });
    }
    
    // 3. Verificar si ya es miembro del proyecto
    const existingMember = await tx.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId: invitation.projectId,
          userId: user.id
        }
      }
    });
    
    if (existingMember) {
      throw new Error('El usuario ya es miembro de este proyecto');
    }
    
    // 4. Crear ProjectMember
    await tx.projectMember.create({
      data: {
        projectId: invitation.projectId,
        userId: user.id,
        role: invitation.assignedRole
      }
    });
    
    // 5. Actualizar invitación
    await tx.invitation.update({
      where: { id: invitation.id },
      data: { 
        status: 'ACCEPTED',
        acceptedAt: new Date(),
        acceptedBy: user.id
      }
    });
    
    return { user, isNewUser: !user };
  });
}
```

## Ventajas del Flujo Híbrido

- ✅ Maneja ambos casos (usuario existente y nuevo)
- ✅ Es atómico y transaccional
- ✅ Previene duplicados
- ✅ Es flexible y mantenible
- ✅ No falla si el usuario ya existe
- ✅ Garantiza consistencia de datos

## Implementación del Controlador

### Controlador de Invitaciones
```typescript
// src/modules/invitations/invitations.controller.ts
import { Controller, Post, Get, Param, Body, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { InvitationsService } from './invitations.service';
import { CreateInvitationDto, ProcessInvitationDto } from './dto';

@Controller('invitations')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  // 1. Crear invitación (solo OWNER del proyecto)
  @Post()
  @Roles('OWNER')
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
  async validateInvitation(@Param('code') code: string) {
    return await this.invitationsService.validateInvitation(code);
  }

  // 3. Procesar invitación (flujo híbrido)
  @Post('process')
  async processInvitation(@Body() processInvitationDto: ProcessInvitationDto) {
    return await this.invitationsService.processInvitationWithUser(
      processInvitationDto.code,
      processInvitationDto.userEmail,
      processInvitationDto.userData
    );
  }

  // 4. Listar invitaciones de un proyecto
  @Get('project/:projectId')
  @Roles('OWNER', 'EDITOR')
  async getProjectInvitations(@Param('projectId') projectId: number) {
    return await this.invitationsService.getProjectInvitations(projectId);
  }

  // 5. Cancelar invitación
  @Post(':id/cancel')
  @Roles('OWNER')
  async cancelInvitation(@Param('id') id: number) {
    return await this.invitationsService.cancelInvitation(id);
  }
}
```

### DTOs Necesarios
```typescript
// src/modules/invitations/dto/create-invitation.dto.ts
import { IsEmail, IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { ProjectRole } from '@prisma/client';

export class CreateInvitationDto {
  @IsInt()
  projectId: number;

  @IsEmail()
  email: string;

  @IsEnum(ProjectRole)
  role: ProjectRole;

  @IsOptional()
  @IsString()
  message?: string;
}
```

```typescript
// src/modules/invitations/dto/process-invitation.dto.ts
import { IsEmail, IsString, IsOptional, IsObject } from 'class-validator';

export class ProcessInvitationDto {
  @IsString()
  code: string;

  @IsEmail()
  userEmail: string;

  @IsOptional()
  @IsObject()
  userData?: {
    name?: string;
    password?: string;
  };
}
```

### Servicio de Invitaciones
```typescript
// src/modules/invitations/invitations.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateInvitationDto, ProcessInvitationDto } from './dto';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class InvitationsService {
  constructor(private readonly prisma: PrismaService) {}

  async createInvitation(createInvitationDto: CreateInvitationDto, ownerId: number) {
    // Verificar que el usuario es OWNER del proyecto
    const project = await this.prisma.project.findFirst({
      where: {
        id: createInvitationDto.projectId,
        members: {
          some: {
            userId: ownerId,
            role: 'OWNER'
          }
        }
      }
    });

    if (!project) {
      throw new NotFoundException('Proyecto no encontrado o sin permisos');
    }

    // Generar código único
    const code = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 días

    return await this.prisma.invitation.create({
      data: {
        code,
        projectId: createInvitationDto.projectId,
        role: createInvitationDto.role,
        email: createInvitationDto.email,
        expiresAt,
        status: 'PENDING'
      }
    });
  }

  async validateInvitation(code: string) {
    const invitation = await this.prisma.invitation.findUnique({
      where: { code },
      include: {
        project: {
          select: { name: true, organization: { select: { name: true } } }
        }
      }
    });

    if (!invitation || invitation.status !== 'PENDING' || invitation.expiresAt < new Date()) {
      throw new BadRequestException('Invitación inválida o expirada');
    }

    // Verificar si el usuario ya existe
    const existingUser = await this.prisma.user.findUnique({
      where: { email: invitation.email }
    });

    return {
      invitation,
      userExists: !!existingUser,
      userEmail: invitation.email
    };
  }

  async processInvitationWithUser(code: string, userEmail: string, userData?: any) {
    return await this.prisma.$transaction(async (tx) => {
      // 1. Validar invitación
      const invitation = await tx.invitation.findUnique({
        where: { code, status: 'PENDING' }
      });

      if (!invitation || invitation.expiresAt < new Date()) {
        throw new BadRequestException('Invitación inválida o expirada');
      }

      // 2. Buscar o crear usuario
      let user = await tx.user.findUnique({
        where: { email: userEmail }
      });

      const isNewUser = !user;

      if (!user) {
        if (!userData?.name || !userData?.password) {
          throw new BadRequestException('Datos de usuario requeridos para nuevo usuario');
        }

        const passwordHash = await bcrypt.hash(userData.password, 10);
        user = await tx.user.create({
          data: {
            email: userEmail,
            name: userData.name,
            passwordHash
          }
        });
      }

      // 3. Verificar si ya es miembro del proyecto
      const existingMember = await tx.projectMember.findUnique({
        where: {
          projectId_userId: {
            projectId: invitation.projectId,
            userId: user.id
          }
        }
      });

      if (existingMember) {
        throw new BadRequestException('El usuario ya es miembro de este proyecto');
      }

      // 4. Crear ProjectMember
      await tx.projectMember.create({
        data: {
          projectId: invitation.projectId,
          userId: user.id,
          role: invitation.role
        }
      });

      // 5. Actualizar invitación
      await tx.invitation.update({
        where: { id: invitation.id },
        data: {
          status: 'ACCEPTED',
          targetUserId: user.id
        }
      });

      return { user, isNewUser };
    });
  }

  async getProjectInvitations(projectId: number) {
    return await this.prisma.invitation.findMany({
      where: { projectId },
      include: {
        targetUser: {
          select: { id: true, name: true, email: true }
        }
      }
    });
  }

  async cancelInvitation(id: number) {
    return await this.prisma.invitation.update({
      where: { id },
      data: { status: 'CANCELLED' }
    });
  }
}
```

### Módulo de Invitaciones
```typescript
// src/modules/invitations/invitations.module.ts
import { Module } from '@nestjs/common';
import { InvitationsController } from './invitations.controller';
import { InvitationsService } from './invitations.service';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [InvitationsController],
  providers: [InvitationsService],
  exports: [InvitationsService]
})
export class InvitationsModule {}
```

## Endpoints del API

### 1. Crear Invitación
```
POST /invitations
Authorization: Bearer <token>
{
  "projectId": 1,
  "email": "usuario@ejemplo.com",
  "role": "EDITOR",
  "message": "Te invito a colaborar en mi proyecto"
}
```

### 2. Validar Invitación
```
GET /invitations/validate/abc123xyz789
```

### 3. Procesar Invitación (Flujo Híbrido)
```
POST /invitations/process
{
  "code": "abc123xyz789",
  "userEmail": "usuario@ejemplo.com",
  "userData": {
    "name": "Usuario Nuevo",
    "password": "password123"
  }
}
```

### 4. Listar Invitaciones del Proyecto
```
GET /invitations/project/1
Authorization: Bearer <token>
```

### 5. Cancelar Invitación
```
POST /invitations/123/cancel
Authorization: Bearer <token>
```

## Frontend React - Flujo de Invitación

### 1. Página de Invitación (Público) - MEJORADA
```typescript
// src/pages/InvitationPage.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { validateInvitation } from '../services/invitationService';

interface InvitationData {
  invitation: {
    id: number;
    project: {
      name: string;
      organization: { name: string };
    };
    role: string;
  };
  userExists: boolean;
  userEmail: string;
}

export const InvitationPage: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [invitationData, setInvitationData] = useState<InvitationData | null>(null);

  useEffect(() => {
    const handleInvitation = async () => {
      try {
        setLoading(true);
        const data = await validateInvitation(code!);
        setInvitationData(data);
      } catch (err) {
        setError('Invitación inválida o expirada');
      } finally {
        setLoading(false);
      }
    };

    if (code) {
      handleInvitation();
    }
  }, [code]);

  const handleAcceptInvitation = () => {
    if (invitationData?.userExists) {
      navigate(`/login?invite=${code}`);
    } else {
      navigate(`/register?invite=${code}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Validando invitación...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">❌</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Invitación Inválida</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Ir al inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
        <div className="text-center">
          <div className="text-green-500 text-6xl mb-4">🎉</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            ¡Has sido invitado!
          </h1>
          <p className="text-gray-600 mb-6">
            <strong>{invitationData?.invitation.project.name}</strong> en{' '}
            <strong>{invitationData?.invitation.project.organization.name}</strong>
          </p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-blue-800">
              Te han invitado como <strong>{invitationData?.invitation.role}</strong>
            </p>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleAcceptInvitation}
              className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-medium"
            >
              {invitationData?.userExists 
                ? 'Iniciar Sesión y Unirse' 
                : 'Crear Cuenta y Unirse'
              }
            </button>
            
            <button
              onClick={() => navigate('/')}
              className="w-full bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
```

### 2. Página de Login con Invitación
```typescript
// src/pages/LoginPage.tsx
import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { loginWithInvitation } from '../services/authService';

export const LoginPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const inviteCode = searchParams.get('invite');

  useEffect(() => {
    // Si hay código de invitación, pre-llenar email si es posible
    if (inviteCode) {
      // Aquí podrías obtener el email de la invitación
      // y pre-llenarlo en el formulario
    }
  }, [inviteCode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (inviteCode) {
        // Login con invitación
        await loginWithInvitation(formData, inviteCode);
      } else {
        // Login normal
        await login(formData);
      }
      
      navigate('/dashboard');
    } catch (err) {
      setError('Credenciales inválidas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {inviteCode ? 'Iniciar Sesión y Unirse al Proyecto' : 'Iniciar Sesión'}
          </h2>
          {inviteCode && (
            <p className="mt-2 text-center text-sm text-gray-600">
              Te has unido a través de una invitación
            </p>
          )}
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email" className="sr-only">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Email"
            />
          </div>
          
          <div>
            <label htmlFor="password" className="sr-only">
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Contraseña"
            />
          </div>

          {error && (
            <div className="text-red-600 text-sm text-center">{error}</div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
```

### 3. Página de Registro con Invitación
```typescript
// src/pages/RegisterPage.tsx
import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { registerWithInvitation } from '../services/authService';

export const RegisterPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const inviteCode = searchParams.get('invite');

  useEffect(() => {
    // Pre-llenar email si viene de invitación
    if (inviteCode) {
      // Aquí podrías obtener el email de la invitación
    }
  }, [inviteCode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      setLoading(false);
      return;
    }

    try {
      if (inviteCode) {
        // Registro con invitación
        await registerWithInvitation({
          ...formData,
          inviteCode
        });
      } else {
        // Registro normal
        await register(formData);
      }
      
      navigate('/dashboard');
    } catch (err) {
      setError('Error al crear la cuenta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {inviteCode ? 'Crear Cuenta y Unirse al Proyecto' : 'Crear Cuenta'}
          </h2>
          {inviteCode && (
            <p className="mt-2 text-center text-sm text-gray-600">
              Te has unido a través de una invitación
            </p>
          )}
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name" className="sr-only">
              Nombre
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Nombre completo"
            />
          </div>
          
          <div>
            <label htmlFor="email" className="sr-only">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Email"
            />
          </div>
          
          <div>
            <label htmlFor="password" className="sr-only">
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Contraseña"
            />
          </div>
          
          <div>
            <label htmlFor="confirmPassword" className="sr-only">
              Confirmar Contraseña
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              value={formData.confirmPassword}
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
              className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Confirmar contraseña"
            />
          </div>

          {error && (
            <div className="text-red-600 text-sm text-center">{error}</div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
```

### 4. Servicios de API
```typescript
// src/services/invitationService.ts
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

export const validateInvitation = async (code: string) => {
  const response = await fetch(`${API_BASE_URL}/invitations/validate/${code}`);
  
  if (!response.ok) {
    throw new Error('Invitación inválida');
  }
  
  return await response.json();
};

export const processInvitation = async (code: string, userEmail: string, userData?: any) => {
  const response = await fetch(`${API_BASE_URL}/invitations/process`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      code,
      userEmail,
      userData
    })
  });
  
  if (!response.ok) {
    throw new Error('Error al procesar invitación');
  }
  
  return await response.json();
};
```

```typescript
// src/services/authService.ts
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

export const loginWithInvitation = async (credentials: any, inviteCode: string) => {
  const response = await fetch(`${API_BASE_URL}/auth/login-with-invitation`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ...credentials,
      inviteCode
    })
  });
  
  if (!response.ok) {
    throw new Error('Error en login con invitación');
  }
  
  return await response.json();
};

export const registerWithInvitation = async (userData: any) => {
  const response = await fetch(`${API_BASE_URL}/auth/register-with-invitation`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData)
  });
  
  if (!response.ok) {
    throw new Error('Error en registro con invitación');
  }
  
  return await response.json();
};
```

### 5. Configuración de Rutas
```typescript
// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { InvitationPage } from './pages/InvitationPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { Dashboard } from './pages/Dashboard';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/invite/:code" element={<InvitationPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/" element={<HomePage />} />
      </Routes>
    </Router>
  );
}

export default App;
```

## Flujo Completo del Frontend (MEJORADO)

1. **Usuario hace clic en enlace**: `https://tuapp.com/invite/abc123xyz789`
2. **InvitationPage** muestra información de la invitación:
   - Nombre del proyecto y organización
   - Rol asignado
   - Botón "Aceptar" o "Cancelar"
3. **Usuario hace clic en "Aceptar"**:
   - **Si usuario existe**: Redirige a `LoginPage?invite=abc123xyz789`
   - **Si usuario no existe**: Redirige a `RegisterPage?invite=abc123xyz789`
4. **Después del login/registro**: Usuario es automáticamente miembro del proyecto
5. **Redirección final**: Usuario va al dashboard con acceso al proyecto

## 🏆 Ventajas de esta Mejor Práctica

### ✅ **Transparencia Total**
- Usuario ve exactamente a qué se está uniendo
- Conoce el nombre del proyecto y organización
- Sabe qué rol tendrá

### ✅ **Control del Usuario**
- Puede decidir si acepta o rechaza la invitación
- No es una redirección "sorpresa"
- Experiencia más profesional

### ✅ **Confianza**
- Similar a Slack, Discord, GitHub
- El usuario se siente seguro
- No hay "trucos" de redirección

### ✅ **UX Superior**
- Loading states claros
- Mensajes de error elegantes
- Diseño atractivo y profesional