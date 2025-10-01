# Módulo de Invitaciones

Este módulo implementa el sistema de invitaciones con flujo híbrido para el proyecto.

## Endpoints Disponibles

### 1. Crear Invitación
```
POST /invitations
Authorization: Bearer <token>
Content-Type: application/json

{
  "projectId": 1,
  "email": "usuario@ejemplo.com",
  "role": "EDITOR",
  "message": "Te invito a colaborar en mi proyecto"
}
```

### 2. Validar Invitación (Público)
```
GET /invitations/validate/abc123xyz789
```

### 3. Procesar Invitación (Público)
```
POST /invitations/process
Content-Type: application/json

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

## Flujo de Uso

1. **Crear invitación**: Un EDITOR del proyecto crea una invitación
2. **Enviar enlace**: Se envía el enlace generado por email
3. **Validar invitación**: El usuario hace clic en el enlace
4. **Procesar invitación**: El usuario acepta y se une al proyecto
5. **Gestionar invitaciones**: Los EDITOR pueden ver y cancelar invitaciones

## Características

- ✅ Flujo híbrido (maneja usuarios existentes y nuevos)
- ✅ Transaccional (garantiza consistencia)
- ✅ Prevención de duplicados
- ✅ Códigos únicos y seguros
- ✅ Expiración automática (7 días)
- ✅ Roles y permisos integrados
