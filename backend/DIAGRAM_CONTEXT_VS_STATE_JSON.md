# 📊 `diagramContext` vs `state_json`: Flujo Real

## ✅ Corrección Importante

**`diagramContext` NO es solo un "hint", es el ESTADO ACTUAL REAL que el usuario está viendo.**

---

## 🎯 Por qué `diagramContext` es necesario

### Escenario Real:

```
1. Usuario arrastra clase "Usuario" a nueva posición
   → Cambio en memoria del frontend
   → ❌ NO guardado en BD todavía

2. Usuario edita atributo "nombre" → "nombreCompleto"
   → Cambio en memoria del frontend  
   → ❌ NO guardado en BD todavía

3. Usuario envía comando al chatbot:
   "Agrega atributo email a Usuario"
```

**¿Qué debe ver el chatbot?**

- ❌ `state_json` de BD = Estado OBSOLETO (sin los cambios recientes)
- ✅ `diagramContext` = Estado ACTUAL que el usuario está viendo

**Si el chatbot solo usa `state_json`:**
- No vería la clase "Usuario" en su nueva posición
- No vería el atributo renombrado "nombreCompleto"
- Generaría acciones incorrectas basadas en estado obsoleto

---

## 🔄 Flujo Correcto

### Estado de la Información:

```
Frontend (memoria):
├── diagramContext = Estado ACTUAL que usuario ve
│   ├── Incluye cambios manuales NO guardados
│   ├── Incluye posiciones actuales (drag & drop)
│   ├── Incluye atributos editados recientemente
│   └── Es el "estado de trabajo" en tiempo real
│
Backend (BD):
└── state_json = Último estado PERSISTIDO
    ├── Estado guardado (puede estar desactualizado)
    ├── Último auto-guardado o guardado manual
    └── Fuente de verdad para RECUPERACIÓN y SINCRONIZACIÓN
```

---

## 🎯 Uso Correcto

### 1. Para el Modelo (Contexto del Prompt)

**Usar `diagramContext` como contexto PRINCIPAL:**

```typescript
// ✅ CORRECTO: Usar diagramContext para el modelo
const agentResponse = await this.umlAgentService.processCommand(
  conversationId,
  dto.command,
  dto.diagramContext, // ✅ Estado actual que usuario ve
);
```

**Razón:**
- El modelo debe entender el estado que el usuario está viendo
- Los cambios manuales son parte del contexto de trabajo actual
- El comando del usuario se refiere al estado visual actual

---

### 2. Para Validación Final (Opcional)

**Usar `state_json` como referencia de consistencia:**

```typescript
// Leer state_json como referencia
const persistedState = await this.prisma.diagram.findFirst({
  where: { projectId: dto.projectId },
  select: { stateJson: true },
});

// Comparar si hay diferencias significativas
// (opcional: solo para detectar conflictos graves)
```

**Cuándo usar `state_json` para validación:**
- Detectar conflictos entre múltiples usuarios
- Validar que acciones no rompan integridad
- Como fallback si `diagramContext` está corrupto

---

### 3. Para Guardar Resultado

**Actualizar `state_json` con las acciones confirmadas:**

```typescript
// Después de ejecutar acciones del chatbot
const updatedState = applyActionsToState(
  diagramContext,  // Estado base actual
  confirmedActions  // Acciones del chatbot confirmadas
);

// Guardar en BD
await this.prisma.diagram.update({
  where: { id: diagramId },
  data: { stateJson: updatedState },
});
```

---

## 📋 Casos de Uso

### Caso 1: Cambios Manuales + Comando IA

```
Usuario:
1. Arrastra clase "Pedido" → posición (200, 300)
2. Agrega atributo manualmente: "fechaEntrega"
3. NO guarda todavía
4. Envía comando: "Agrega relación de Pedido a Cliente"

Backend debe:
✅ Usar diagramContext que incluye:
   - Clase Pedido en (200, 300)
   - Atributo "fechaEntrega" ya agregado
✅ Generar acción de relación basándose en estado actual
✅ Guardar resultado incluyendo TODO (posición + atributos + relación)
```

### Caso 2: Múltiples Comandos en Sesión

```
Usuario:
1. "Crea clase Usuario" → Backend genera acción, frontend actualiza
2. (Usuario arrastra Usuario a otra posición manualmente)
3. "Agrega atributo email" → Backend debe ver Usuario en nueva posición

Backend debe:
✅ Usar diagramContext que incluye posición actualizada
✅ Generar acción agregando atributo a la clase en su posición actual
```

### Caso 3: Cambios No Guardados + Validación

```
Usuario:
1. Tiene cambios no guardados en diagramContext
2. Envía comando complejo
3. Backend procesa con diagramContext (correcto)
4. Antes de ejecutar: Opcionalmente validar contra state_json
5. Si hay conflicto grave → Advertir al usuario
```

---

## ⚠️ Por qué NO se puede procesar solo con `state_json`

### Problema Real:

```typescript
// ❌ INCORRECTO
const diagram = await this.prisma.diagram.findFirst({
  where: { projectId: dto.projectId },
});
const stateJson = diagram.stateJson; // Estado obsoleto

// Usuario acaba de arrastrar clase pero NO guardó
// state_json todavía tiene la posición antigua

// Modelo genera acción basada en posición incorrecta
// ❌ ERROR: Acciones no coinciden con lo que usuario ve
```

### Solución Correcta:

```typescript
// ✅ CORRECTO
// Usar diagramContext que tiene estado actual
const agentResponse = await this.umlAgentService.processCommand(
  conversationId,
  dto.command,
  dto.diagramContext, // Estado actual que usuario está viendo
);

// Modelo ve exactamente lo que usuario ve
// ✅ Acciones generadas coinciden con estado visual
```

---

## 🔑 Resumen

| Aspecto | `diagramContext` | `state_json` |
|---------|------------------|--------------|
| **Contenido** | Estado ACTUAL que usuario ve | Último estado GUARDADO |
| **Incluye** | Cambios no guardados | Solo cambios persistidos |
| **Para el Modelo** | ✅ **PRINCIPAL** | ❌ Obsoleto |
| **Para Validación** | ⚠️ Opcional | ✅ Referencia |
| **Para Guardar** | Base para aplicar acciones | Destino final |
| **Actualización** | Tiempo real (memoria) | Solo al guardar |

---

## ✅ Flujo Final Recomendado

```
1. Usuario envía comando
          ↓
2. Backend recibe diagramContext (estado actual)
          ↓
3. Backend procesa con diagramContext como contexto PRINCIPAL
          ↓
4. Modelo genera acciones basadas en estado actual
          ↓
5. Backend valida acciones (opcional: contra state_json)
          ↓
6. Backend aplica acciones al diagramContext
          ↓
7. Backend guarda resultado en state_json (BD)
          ↓
8. Frontend recibe acciones confirmadas
          ↓
9. Frontend actualiza canvas con acciones confirmadas
```

---

## 🎯 Conclusión

**`diagramContext` es necesario porque:**

1. ✅ Contiene el estado ACTUAL que el usuario está viendo
2. ✅ Incluye cambios manuales NO guardados
3. ✅ Es el único estado completo para comandos complejos con IA
4. ✅ Los cambios manuales no pueden ser procesados sin IA

**`state_json` es útil para:**

1. ✅ Persistencia y recuperación
2. ✅ Sincronización entre usuarios
3. ✅ Validación opcional de conflictos
4. ✅ Auditoría y historial

**El modelo DEBE usar `diagramContext` como contexto principal.**

