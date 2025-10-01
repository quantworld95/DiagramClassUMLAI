# UML Collaborative System

Sistema colaborativo de diagramas UML con asistencia de IA para generación de código Spring Boot.

## 🚀 Características

- **Autenticación y Autorización**: Sistema RBAC con roles OWNER, EDITOR, VIEWER
- **Editor Colaborativo**: Diagramas UML en tiempo real con Yjs
- **Asistencia de IA**: Generación de diagramas desde prompts de texto/audio
- **Generación de Código**: Proyectos Spring Boot completos desde diagramas
- **Validación**: Consistencia automática de modelos UML
- **Exportación**: Compatibilidad con StarUML y Architect Enterprise

## 🛠️ Tecnologías

- **Backend**: NestJS + Prisma + Fastify
- **Base de Datos**: PostgreSQL
- **Autenticación**: JWT
- **Colaboración**: Yjs
- **IA**: OpenAI/Claude
- **Documentación**: Swagger

## 📋 Prerrequisitos

- Node.js 18+
- PostgreSQL 13+
- npm o yarn

## 🔧 Instalación

1. **Clonar el repositorio**
```bash
git clone <repository-url>
cd uml-collaborative-system
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
cp env.example .env
```

Editar `.env` con tus configuraciones:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/uml_collaborative_db?schema=public"
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_EXPIRES_IN="7d"
PORT=3000
NODE_ENV="development"
```

4. **Configurar base de datos**
```bash
# Generar cliente Prisma
npm run prisma:generate

# Ejecutar migraciones
npm run prisma:migrate

# (Opcional) Abrir Prisma Studio
npm run prisma:studio
```

5. **Iniciar la aplicación**
```bash
# Desarrollo
npm run start:dev

# Producción
npm run build
npm run start:prod
```

## 📚 API Documentation

Una vez iniciada la aplicación, la documentación Swagger estará disponible en:
- **Swagger UI**: http://localhost:3000/api

## 🏗️ Estructura del Proyecto

```
src/
├── common/                 # Utilidades compartidas
│   ├── decorators/        # Decoradores personalizados
│   ├── dto/              # DTOs comunes
│   ├── guards/           # Guards de autenticación/autorización
│   └── prisma/           # Servicio de Prisma
├── config/               # Configuraciones
├── modules/              # Módulos de la aplicación
│   ├── auth/            # Autenticación
│   ├── users/           # Gestión de usuarios
│   ├── organizations/   # Organizaciones
│   ├── projects/        # Proyectos
│   └── diagrams/        # Diagramas UML
└── main.ts              # Punto de entrada
```

## 🔐 Roles y Permisos

### OWNER (Nivel Global)
- Control total del sistema
- Gestión de usuarios y organizaciones
- Acceso a todos los proyectos

### EDITOR (Nivel de Proyecto)
- Editar diagramas del proyecto
- Generar código Spring Boot
- Exportar diagramas

### VIEWER (Nivel de Proyecto)
- Visualizar diagramas del proyecto
- Exportar diagramas

## 🚀 Casos de Uso Implementados

### Administrador
- ✅ **CU-ADM-01**: Gestionar usuarios y roles (RBAC)

### Modelador
- 🔄 **CU-MOD-03**: Crear/editar diagrama de clases
- 🔄 **CU-MOD-04**: Generar diagrama desde prompt (texto/audio)
- 🔄 **CU-MOD-05**: Completar/ajustar relaciones con IA
- 🔄 **CU-MOD-06**: Validar consistencia del modelo
- 🔄 **CU-MOD-07**: Exportar diagrama

### Operador
- 🔄 **CU-OP-08**: Generar proyecto Spring Boot (asistente)
- 🔄 **CU-OP-09**: Descargar artefactos
- 🔄 **CU-OP-10**: Levantar stack de prueba

### QA
- 🔄 **CU-QA-11**: Probar API en Swagger/colecciones
- 🔄 **CU-QA-12**: Ejecutar pruebas automatizadas

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📝 Scripts Disponibles

- `npm run start:dev` - Iniciar en modo desarrollo
- `npm run build` - Compilar para producción
- `npm run prisma:generate` - Generar cliente Prisma
- `npm run prisma:migrate` - Ejecutar migraciones
- `npm run prisma:studio` - Abrir Prisma Studio
- `npm run lint` - Ejecutar linter
- `npm run format` - Formatear código

## 🤝 Contribución

1. Fork el proyecto
2. Crear una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.
