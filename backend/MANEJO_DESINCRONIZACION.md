# 🔄 Manejo de Desincronización: `diagramContext` vs `state_json`

## 📋 Escenarios de Desincronización

### Casos Comunes:

1. **Cambios no guardados**
   - Usuario hace cambios manuales → No guarda → Envía comando
   - `diagramContext` tiene cambios nuevos
   - `state_json` tiene estado antiguo

2. **Colaboración simultánea**
   - Usuario A guarda cambios
   - Usuario B tiene estado local desactualizado
   - `diagramContext` de B no coincide con `state_json` actualizado

3. **Errores de sincronización**
   - Frontend perdió conexión
   - Estado local corrupto
   - `diagramContext` inconsistente

4. **Acciones previas no aplicadas**
   - Comandos del chatbot anteriores no se guardaron
   - `state_json` no refleja cambios del chatbot

---

## 🎯 Estrategia Recomendada

### **Estrategia Híbrida: Detectar, Advertir, Usar Inteligentemente**

```
1. Comparar diagramContext vs state_json
   ↓
2. Detectar diferencias
   ↓
3. Clasificar tipo de diferencia
   ↓
4. Decidir acción según severidad
   ↓
5. Procesar comando con contexto apropiado
   ↓
6. Validar acciones antes de aplicar
   ↓
7. Aplicar cambios y guardar
```

---

## 🔍 Implementación: Detección y Clasificación

### 1. **Función de Comparación**

```typescript
interface ComparisonResult {
  hasDifferences: boolean;
  severity: 'none' | 'low' | 'medium' | 'high' | 'critical';
  differences: {
    missingClasses: string[];        // Clases en diagramContext pero no en state_json
    extraClasses: string[];          // Clases en state_json pero no en diagramContext
    modifiedClasses: string[];        // Clases con atributos/posiciones diferentes
    missingRelationships: string[];  // Relaciones faltantes
    extraRelationships: string[];    // Relaciones extras
  };
  recommendation: 'use_context' | 'use_db' | 'merge' | 'warn';
}

/**
 * Comparar diagramContext con state_json
 */
private compareStates(
  diagramContext: DiagramContextDto,
  stateJson: any
): ComparisonResult {
  const contextNodes = diagramContext.nodes || [];
  const contextEdges = diagramContext.edges || [];
  const dbNodes = stateJson?.nodes || [];
  const dbEdges = stateJson?.edges || [];

  const contextClassIds = new Set(contextNodes.map(n => n.id));
  const dbClassIds = new Set(dbNodes.map(n => n.id));

  // Clases faltantes o extras
  const missingClasses = contextNodes
    .filter(n => !dbClassIds.has(n.id))
    .map(n => n.data?.name || n.id);
  
  const extraClasses = dbNodes
    .filter(n => !contextClassIds.has(n.id))
    .map(n => n.data?.name || n.id);

  // Clases modificadas
  const modifiedClasses: string[] = [];
  contextNodes.forEach(contextNode => {
    const dbNode = dbNodes.find(n => n.id === contextNode.id);
    if (dbNode) {
      // Comparar atributos
      const contextAttrs = contextNode.data?.attributes?.length || 0;
      const dbAttrs = dbNode.data?.attributes?.length || 0;
      
      // Comparar posición
      const contextPos = contextNode.position;
      const dbPos = dbNode.position;
      const positionDiff = 
        contextPos?.x !== dbPos?.x || contextPos?.y !== dbPos?.y;

      if (contextAttrs !== dbAttrs || positionDiff) {
        modifiedClasses.push(contextNode.data?.name || contextNode.id);
      }
    }
  });

  // Relaciones
  const contextEdgeIds = new Set(contextEdges.map(e => `${e.source}-${e.target}`));
  const dbEdgeIds = new Set(dbEdges.map(e => `${e.source}-${e.target}`));
  
  const missingRelationships = contextEdges
    .filter(e => !dbEdgeIds.has(`${e.source}-${e.target}`))
    .map(e => `${e.source}→${e.target}`);
  
  const extraRelationships = dbEdges
    .filter(e => !contextEdgeIds.has(`${e.source}-${e.target}`))
    .map(e => `${e.source}→${e.target}`);

  // Calcular severidad
  let severity: ComparisonResult['severity'] = 'none';
  if (missingClasses.length > 0 || extraClasses.length > 0) {
    severity = 'high'; // Clases faltantes/extra es crítico
  } else if (modifiedClasses.length > 3) {
    severity = 'medium'; // Muchas modificaciones
  } else if (modifiedClasses.length > 0 || missingRelationships.length > 0) {
    severity = 'low'; // Cambios menores
  }

  // Recomendación
  let recommendation: ComparisonResult['recommendation'] = 'use_context';
  if (severity === 'critical' || severity === 'high') {
    recommendation = 'warn'; // Requiere intervención
  } else if (severity === 'medium') {
    recommendation = 'merge'; // Fusionar estados
  }

  return {
    hasDifferences: severity !== 'none',
    severity,
    differences: {
      missingClasses,
      extraClasses,
      modifiedClasses,
      missingRelationships,
      extraRelationships,
    },
    recommendation,
  };
}
```

---

## ⚙️ Estrategias por Tipo de Diferencia

### **Caso 1: Severidad BAJA (Cambios menores)**

**Ejemplo:**
- Posiciones diferentes
- Algunos atributos agregados localmente

**Acción:**
```typescript
// ✅ Usar diagramContext (estado actual del usuario)
// Agregar advertencia sutil en la respuesta
const agentResponse = await this.umlAgentService.processCommand(
  conversationId,
  dto.command,
  dto.diagramContext, // Usar contexto del usuario
);

return {
  ...agentResponse,
  warning: 'Hay cambios no guardados. Los cambios del chatbot se aplicarán sobre el estado actual.',
};
```

---

### **Caso 2: Severidad MEDIA (Muchas modificaciones)**

**Ejemplo:**
- 3+ clases con cambios
- Múltiples atributos modificados

**Acción:**
```typescript
// ✅ Fusionar estados inteligentemente
const mergedContext = this.mergeStates(
  dto.diagramContext,
  stateJson
);

const agentResponse = await this.umlAgentService.processCommand(
  conversationId,
  dto.command,
  mergedContext, // Estado fusionado
);

return {
  ...agentResponse,
  warning: 'Se detectaron cambios no guardados. El estado ha sido fusionado con la versión guardada.',
  metadata: {
    ...agentResponse.metadata,
    merged: true,
  },
};
```

---

### **Caso 3: Severidad ALTA (Clases faltantes/extra)**

**Ejemplo:**
- Clases en `diagramContext` que no están en `state_json`
- Clases en `state_json` que no están en `diagramContext`

**Acción:**
```typescript
// ⚠️ Advertir al usuario antes de procesar
if (comparison.severity === 'high') {
  // Opción 1: Usar diagramContext pero advertir
  return {
    actions: [],
    message: '⚠️ Se detectaron diferencias significativas entre el estado local y guardado. ' +
             'Por favor, guarda tus cambios o recarga el diagrama antes de usar el chatbot.',
    warning: {
      type: 'state_mismatch',
      severity: 'high',
      differences: comparison.differences,
    },
    requiresUserAction: true,
  };
  
  // Opción 2: Usar state_json (más seguro)
  const agentResponse = await this.umlAgentService.processCommand(
    conversationId,
    dto.command,
    stateJson, // Usar estado de BD
  );
  
  return {
    ...agentResponse,
    warning: 'Se usó el estado guardado porque hay diferencias significativas con tu estado local.',
    metadata: {
      ...agentResponse.metadata,
      usedDbState: true,
    },
  };
}
```

---

### **Caso 4: Severidad CRÍTICA (Inconsistencias graves)**

**Ejemplo:**
- Estados completamente diferentes
- Posible corrupción de datos

**Acción:**
```typescript
// 🚨 Rechazar y requerir acción del usuario
throw new ConflictException({
  message: 'El estado local no coincide con el estado guardado. Por favor, recarga el diagrama.',
  code: 'STATE_MISMATCH_CRITICAL',
  differences: comparison.differences,
  actions: [
    'Recargar diagrama desde BD',
    'Guardar cambios locales primero',
    'Sincronizar manualmente',
  ],
});
```

---

## 🔄 Función de Fusión de Estados

```typescript
/**
 * Fusionar diagramContext con state_json inteligentemente
 */
private mergeStates(
  diagramContext: DiagramContextDto,
  stateJson: any
): DiagramContextDto {
  const contextNodes = diagramContext.nodes || [];
  const contextEdges = diagramContext.edges || [];
  const dbNodes = stateJson?.nodes || [];
  const dbEdges = stateJson?.edges || [];

  // Mapa de nodos por ID
  const nodeMap = new Map();
  
  // Primero, agregar nodos de BD (base)
  dbNodes.forEach(node => {
    nodeMap.set(node.id, { ...node, source: 'db' });
  });
  
  // Luego, actualizar/agregar nodos de contexto
  contextNodes.forEach(node => {
    const existing = nodeMap.get(node.id);
    if (existing) {
      // Fusionar: mantener atributos más recientes del contexto
      // pero mantener estructura de BD
      nodeMap.set(node.id, {
        ...existing.node,
        data: {
          ...existing.node.data,
          ...node.data, // Atributos del contexto tienen prioridad
        },
        position: node.position, // Posición del contexto
        source: 'merged',
      });
    } else {
      // Nodo nuevo en contexto, agregar
      nodeMap.set(node.id, { ...node, source: 'context' });
    }
  });

  // Hacer lo mismo con edges
  const edgeMap = new Map();
  dbEdges.forEach(edge => {
    const key = `${edge.source}-${edge.target}`;
    edgeMap.set(key, { ...edge, source: 'db' });
  });
  
  contextEdges.forEach(edge => {
    const key = `${edge.source}-${edge.target}`;
    if (!edgeMap.has(key)) {
      edgeMap.set(key, { ...edge, source: 'context' });
    }
  });

  return {
    nodes: Array.from(nodeMap.values()),
    edges: Array.from(edgeMap.values()),
    availableHandles: diagramContext.availableHandles,
    canvasBounds: diagramContext.canvasBounds,
  };
}
```

---

## ✅ Validación Final de Acciones

Antes de aplicar acciones, validar contra ambos estados:

```typescript
/**
 * Validar acciones contra estado guardado
 */
private validateActions(
  actions: AIAction[],
  diagramContext: DiagramContextDto,
  stateJson: any
): {
  valid: boolean;
  invalidActions: AIAction[];
  warnings: string[];
} {
  const warnings: string[] = [];
  const invalidActions: AIAction[] = [];
  
  const allNodes = [
    ...(diagramContext.nodes || []),
    ...(stateJson?.nodes || []),
  ];
  const allEdges = [
    ...(diagramContext.edges || []),
    ...(stateJson?.edges || []),
  ];

  actions.forEach(action => {
    switch (action.action) {
      case 'createAssociation':
        const sourceExists = allNodes.some(n => 
          n.id === action.params.sourceClassId || 
          n.data?.name === action.params.sourceClassId
        );
        const targetExists = allNodes.some(n => 
          n.id === action.params.targetClassId || 
          n.data?.name === action.params.targetClassId
        );
        
        if (!sourceExists || !targetExists) {
          invalidActions.push(action);
          warnings.push(
            `Acción ${action.action}: Clases no encontradas en estado actual o guardado`
          );
        }
        break;
      
      // ... otros casos
    }
  });

  return {
    valid: invalidActions.length === 0,
    invalidActions,
    warnings,
  };
}
```

---

## 📊 Flujo Completo Implementado

```typescript
async processCommand(
  dto: ProcessCommandDto,
  userId: number,
): Promise<AIActionResponseDto> {
  // 1. Validar permisos
  await this.validatePermissions(dto.projectId, userId);

  // 2. Obtener state_json de BD
  const diagram = await this.prisma.diagram.findFirst({
    where: { projectId: dto.projectId },
    select: { stateJson: true },
  });
  const stateJson = diagram?.stateJson || { nodes: [], edges: [] };

  // 3. Comparar estados
  const comparison = this.compareStates(dto.diagramContext, stateJson);

  // 4. Decidir acción según severidad
  let contextToUse: DiagramContextDto;
  let warning: string | undefined;

  if (comparison.severity === 'critical' || comparison.severity === 'high') {
    // Opción A: Rechazar
    throw new ConflictException({
      message: 'Estado desincronizado. Por favor, recarga el diagrama.',
      differences: comparison.differences,
    });
    
    // Opción B: Usar state_json
    contextToUse = this.convertStateJsonToContext(stateJson);
    warning = 'Se usó el estado guardado debido a diferencias significativas.';
  } else if (comparison.severity === 'medium') {
    // Fusionar
    contextToUse = this.mergeStates(dto.diagramContext, stateJson);
    warning = 'Estados fusionados debido a cambios no guardados.';
  } else {
    // Usar diagramContext
    contextToUse = dto.diagramContext;
    if (comparison.hasDifferences) {
      warning = 'Hay cambios no guardados. Los cambios del chatbot se aplicarán sobre el estado actual.';
    }
  }

  // 5. Procesar comando
  const conversation = await this.getOrCreateConversation(dto.projectId, userId);
  const agentResponse = await this.umlAgentService.processCommand(
    conversation.id.toString(),
    dto.command,
    contextToUse,
  );

  // 6. Validar acciones
  const validation = this.validateActions(
    agentResponse.actions,
    contextToUse,
    stateJson
  );

  if (!validation.valid) {
    this.logger.warn('Algunas acciones son inválidas:', validation.invalidActions);
  }

  // 7. Filtrar acciones inválidas
  const validActions = agentResponse.actions.filter(
    action => !validation.invalidActions.includes(action)
  );

  return {
    actions: validActions,
    message: agentResponse.message,
    warning: warning || validation.warnings.join('; '),
    metadata: {
      conversationId: conversation.id,
      timestamp: new Date().toISOString(),
      comparison: comparison.hasDifferences ? {
        severity: comparison.severity,
        differences: comparison.differences,
      } : undefined,
    },
  };
}
```

---

## 🎯 Resumen de Estrategias

| Severidad | Diferencia | Acción | Contexto Usado |
|-----------|------------|--------|----------------|
| **Ninguna** | Sin diferencias | Procesar normalmente | `diagramContext` |
| **Baja** | Cambios menores | Advertir, procesar | `diagramContext` |
| **Media** | Varios cambios | Fusionar estados | `merged(context + db)` |
| **Alta** | Clases faltantes/extra | Advertir o usar BD | `state_json` o rechazar |
| **Crítica** | Inconsistencias graves | Rechazar | Requiere intervención |

---

## ✅ Buenas Prácticas

1. **Siempre comparar antes de procesar**
2. **Clasificar severidad para decidir acción**
3. **Validar acciones contra ambos estados**
4. **Advertir al usuario sobre diferencias**
5. **Permitir opción de sincronizar manualmente**
6. **Registrar diferencias para debugging**

---

## 🔒 Casos Especiales

### **Múltiples Usuarios Simultáneos**

```typescript
// Agregar timestamp de última modificación
const lastModified = stateJson?.lastModified || new Date(0);

// Si diagramContext es más antiguo que state_json
if (dto.diagramContext.timestamp < lastModified) {
  return {
    actions: [],
    message: '⚠️ El diagrama fue modificado por otro usuario. Por favor, recarga la página.',
    requiresReload: true,
  };
}
```

### **Recuperación Automática**

```typescript
// Si hay conflictos menores, intentar resolver automáticamente
if (comparison.severity === 'low') {
  // Auto-sincronizar posiciones menores
  // Mantener cambios de atributos del usuario
  contextToUse = this.autoSyncMinorChanges(dto.diagramContext, stateJson);
}
```

---

**La estrategia clave: Detectar, Clasificar, Decidir, Validar.**

