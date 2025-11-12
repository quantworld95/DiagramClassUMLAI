# DiagramClassUMLAI

Sistema colaborativo de diagramas UML con asistencia de IA para generación de código Spring Boot.

## 📋 Descripción

Este proyecto es una aplicación full-stack que permite crear y editar diagramas UML de clases de manera colaborativa, con asistencia de IA para generar diagramas desde prompts de texto/audio y generar código Spring Boot completo.

## 🏗️ Estructura del Proyecto

```
proyectoparcial1/
├── backend/          # Backend NestJS
├── frontendv1/       # Frontend React + TypeScript
└── README.md         # Este archivo
```

## 🚀 Características

- **Autenticación y Autorización**: Sistema RBAC con roles OWNER, EDITOR, VIEWER
- **Editor Colaborativo**: Diagramas UML en tiempo real con Yjs
- **Asistencia de IA**: Generación de diagramas desde prompts de texto/audio usando LangChain y Azure OpenAI
- **Generación de Código**: Proyectos Spring Boot completos desde diagramas
- **Validación**: Consistencia automática de modelos UML
- **Exportación**: Compatibilidad con StarUML y Architect Enterprise

## 🛠️ Tecnologías

### Backend
- **Framework**: NestJS
- **Base de Datos**: PostgreSQL con Prisma ORM
- **Autenticación**: JWT
- **IA**: LangChain, Azure OpenAI
- **Colaboración**: Yjs
- **Documentación**: Swagger

### Frontend
- **Framework**: React 18 + TypeScript
- **UI**: Tailwind CSS
- **Diagramas**: React Flow
- **Estado**: React Context API
- **Build**: Vite

## 📋 Prerrequisitos

- Node.js 18+
- PostgreSQL 13+
- npm o yarn
- Cuenta de Azure OpenAI (para funcionalidades de IA)

## 🔧 Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/quantworld95/DiagramClassUMLAI.git
cd DiagramClassUMLAI
```

### 2. Backend

```bash
cd backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp env.example .env
# Editar .env con tus configuraciones

# Configurar base de datos
npm run prisma:generate
npm run prisma:migrate

# Iniciar en desarrollo
npm run start:dev
```

### 3. Frontend

```bash
cd frontendv1

# Instalar dependencias
npm install

# Iniciar en desarrollo
npm run dev
```

## 🔐 Variables de Entorno

### Backend (.env)

```env
DATABASE_URL="postgresql://username:password@localhost:5432/uml_collaborative_db?schema=public"
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_EXPIRES_IN="7d"
PORT=3000
NODE_ENV="development"

# Azure OpenAI
AZURE_OPENAI_API_KEY="your-azure-openai-api-key"
AZURE_OPENAI_ENDPOINT="https://your-resource.openai.azure.com"
AZURE_OPENAI_DEPLOYMENT_NAME="your-deployment-name"
AZURE_OPENAI_API_VERSION="2024-02-15-preview"

# LangChain
LANGCHAIN_TRACING_V2=true
LANGCHAIN_API_KEY="your-langchain-api-key"
```

## 📚 Documentación

- **API Swagger**: http://localhost:3000/api
- **Backend README**: [backend/README.md](backend/README.md)
- **Frontend README**: [frontendv1/README.md](frontendv1/README.md)

## 🏗️ Módulos Principales

### Backend
- `auth/` - Autenticación y autorización
- `users/` - Gestión de usuarios
- `organizations/` - Organizaciones
- `projects/` - Proyectos
- `diagrams/` - Diagramas UML
- `chatbotai/` - Módulo de IA con LangChain
- `chatbotai2/` - Módulo de IA mejorado con Azure OpenAI
- `invitations/` - Invitaciones a organizaciones

### Frontend
- `pages/editor/` - Editor de diagramas UML
- `pages/editor1/` - Editor mejorado con React Flow
- `pages/projects/` - Gestión de proyectos
- `components/` - Componentes reutilizables
- `services/` - Servicios API
- `hooks/` - Custom hooks

## 🚀 Scripts Disponibles

### Backend
```bash
npm run start:dev      # Desarrollo
npm run build          # Compilar
npm run start:prod     # Producción
npm run prisma:generate # Generar cliente Prisma
npm run prisma:migrate  # Ejecutar migraciones
npm run prisma:studio   # Abrir Prisma Studio
```

### Frontend
```bash
npm run dev            # Desarrollo
npm run build          # Compilar
npm run preview        # Preview de producción
```

## 🧪 Testing

```bash
# Backend
cd backend
npm run test
npm run test:e2e
npm run test:cov
```

## 🤝 Contribución

1. Fork el proyecto
2. Crear una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 👥 Autores

- **quantworld95** - [GitHub](https://github.com/quantworld95)

## 📝 Notas

- Asegúrate de tener PostgreSQL ejecutándose antes de iniciar el backend
- Las migraciones de Prisma se ejecutan automáticamente al iniciar
- El frontend se conecta al backend en `http://localhost:3000` por defecto

