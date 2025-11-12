# Implementación con LangChain: cada paso explicado

## Estructura General

```
Arquitectura propuesta con LangChain

Estructura del módulo

backend/src/modules/chatbotai/
├── chatbotai.module.ts
├── chatbotai.controller.ts
├── chatbotai.service.ts
├── langchain/
│   ├── langchain.config.ts          # Configuración de LangChain
│   ├── memory/
│   │   ├── conversation-memory.service.ts  # Gestión de memoria
│   │   └── memory-factory.service.ts      # Factory para crear memoria
│   ├── chains/
│   │   └── uml-editor-chain.service.ts   # Chain específico para UML
│   ├── prompts/
│   │   └── uml-editor.prompt.ts          # Prompt templates
│   └── vector-store/
│       └── pgvector-store.service.ts     # Integración con pgvector
├── dto/
└── config/

---

## Paso 1: Configuración Inicial de LangChain

**¿Qué hace?**  
Prepara LangChain para usar GPT-4 y generar embeddings.

**Componentes:**
1. **LLM (GPT-4)**: El modelo que procesa comandos
2. **Embeddings**: Servicio que convierte texto → vectores

**Concepto:**
- Configura la API Key de OpenAI
- Crea instancias del modelo y embeddings
- Mantiene estas configuraciones disponibles para otros servicios

**Resultado:** Tienes acceso al LLM y embeddings listos para usar.

---

## Paso 2: Vector Store (Almacén de Vectores)

**¿Qué hace?**  
Guarda y busca mensajes usando vectores (embeddings).

**Concepto:**
- Cada mensaje se guarda con su embedding (vector numérico)
- Permite buscar mensajes similares por "significado"

**Componentes:**
1. **Tabla en PostgreSQL (pgvector)**: Almacena vectores
2. **Servicio de búsqueda**: Encuentra mensajes similares

**Cómo funciona:**
- **Al guardar**: Genera embedding del mensaje → Guarda en BD
- **Al buscar**: Genera embedding del comando → Compara con guardados → Encuentra similares

**Resultado:** Puedes encontrar mensajes históricos relevantes rápido.

---

## Paso 3: Memoria Conversacional

**¿Qué hace?**  
Gestiona el historial de la conversación usando 2 tipos de memoria combinados.

**Tipos de memoria que usamos:**
1. **Buffer Memory (ventana deslizante)**:
   - Mantiene últimos 10 mensajes
   - Contexto inmediato reciente
2. **Vector Store Memory (RAG)**:
   - Busca mensajes relevantes usando embeddings
   - Contexto histórico más amplio

**Cómo se combinan:**
- LangChain combina ambas memorias automáticamente
- Resultado: Contexto reciente (buffer) + Contexto relevante (RAG)

**Resultado:** Historial completo y contextualmente relevante.

---

## Paso 4: Prompt Template (Plantilla de Prompts)

**¿Qué hace?**  
Define la estructura del prompt que se envía a GPT-4.

**Concepto:**
- Plantilla que incluye:
  - Instrucciones del sistema
  - Historial de conversación
  - Estado del diagrama
  - Comando del usuario

**Cómo funciona:**
- LangChain rellena la plantilla con datos reales en cada request
- Mantiene formato consistente

**Resultado:** Prompts estructurados y consistentes.

---

## Paso 5: Chain (Cadena de Procesamiento)

**¿Qué hace?**  
Conecta todos los componentes en un flujo de procesamiento.

**Concepto:**
- "Chain" = Cadena que conecta: LLM + Memoria + Prompt + Tools

**Componentes que conecta:**
1. **LLM (GPT-4)**
2. **Memoria** (buffer + RAG)
3. **Prompt template**
4. **Tools/Functions** (createClass, addAttribute, etc.)

**Cómo funciona:**
1. Usuario envía comando
2. Chain recupera contexto de memoria
3. Construye prompt con template
4. Envía a GPT-4 con Function Calling
5. Recibe acciones estructuradas
6. Guarda en memoria

**Resultado:** Pipeline completo que procesa comandos y devuelve acciones.

---

## Paso 6: Function Calling (Herramientas)

**¿Qué hace?**  
Permite que GPT-4 "llame funciones" estructuradas en lugar de solo texto.

**Concepto:**
- Defines funciones disponibles (createClass, addAttribute, etc.)
- GPT-4 decide cuáles llamar según el comando
- Devuelve acciones en formato JSON estructurado

**Funciones típicas:**
- `createClass(name, attributes, methods)`
- `addAttribute(classId, attribute)`
- `createRelationship(source, target, type)`

**Cómo funciona:**
1. Defines funciones disponibles
2. GPT-4 recibe comando + contexto
3. Decide qué funciones llamar
4. Devuelve llamadas con parámetros

**Resultado:** Acciones estructuradas en vez de solo texto.

---

## Paso 7: Servicio de Memoria (Gestión)

**¿Qué hace?**  
Orquesta la memoria: guardar, recuperar, combinar contextos.

**Funciones principales:**
1. **Guardar mensajes:**
   - Usuario envía comando → Guarda con embedding
   - Asistente responde → Guarda con embedding
   - Metadata (diagrama, acciones ejecutadas)

2. **Recuperar contexto:**
   - Obtiene memoria reciente (buffer)
   - Busca memoria relevante (RAG)
   - Combina ambas

3. **Limpiar memoria:**
   - Limita tamaño (ej: últimos 10 mensajes)
   - Evita memoria infinita

**Resultado:** Memoria centralizada y gestionada.

---

## Paso 8: Servicio de Chain (Orquestación)

**¿Qué hace?**  
Gestiona la ejecución del Chain para cada conversación.

**Funciones principales:**
1. **Crear/obtener Chain por conversación:**
   - Mantiene instancia por conversación activa
   - Reutiliza configuraciones

2. **Procesar comando:**
   - Construye contexto del diagrama
   - Ejecuta Chain
   - Recibe acciones estructuradas

3. **Formatear respuesta:**
   - Convierte acciones en formato para frontend

**Resultado:** Procesamiento centralizado y reutilizable.

---

## Paso 9: Integración con Base de Datos

**¿Qué hace?**  
Conecta LangChain con PostgreSQL para persistir conversaciones.

**Componentes:**
1. **Tablas Prisma:**
   - `chatbot_conversations`: Conversaciones
   - `chatbot_messages`: Mensajes con embeddings

2. **pgvector:**
   - Extensión de PostgreSQL para vectores
   - Índices para búsqueda rápida

**Flujo:**
- **Guardar**: Mensaje → Embedding → Guardar en PostgreSQL
- **Buscar**: Query vectorial en PostgreSQL

**Resultado:** Persistencia y búsqueda eficiente.

---

## Paso 10: Servicio Principal (ChatbotAI)

**¿Qué hace?**  
Orquesta TODO el proceso end-to-end.

**Flujo:**
1. Recibe comando del frontend
2. Valida permisos
3. Obtiene/crea conversación
4. Llama Chain Service
5. Procesa acciones recibidas
6. Guarda en memoria (con embeddings)
7. Responde al frontend

**Responsabilidades:**
- Validación de permisos
- Orquestación de servicios
- Manejo de errores
- Formateo de respuestas

**Resultado:** Punto único de entrada que coordina todo.

---

## Flujo Completo Integrado

```
1. Usuario envía comando
   ↓
2. ChatbotAI Service recibe
   ↓
3. Obtiene conversación (BD)
   ↓
4. Chain Service procesa:
   ├─ Memoria Service: Recupera contexto
   ├─ Vector Store: Busca mensajes relevantes
   ├─ Prompt Template: Construye prompt
   └─ LLM: Genera acciones (Function Calling)
   ↓
5. Memoria Service: Guarda con embeddings
   ↓
6. ChatbotAI Service: Devuelve acciones
   ↓
7. Frontend ejecuta acciones
```

---

## Conceptos Clave Resumidos

1. **LangChain Config**: Configura GPT-4 y embeddings
2. **Vector Store**: Guarda/busca mensajes por "significado"
3. **Memoria**: Combina reciente (buffer) + relevante (RAG)
4. **Prompt Template**: Estructura del prompt
5. **Chain**: Conecta todo (LLM + memoria + tools)
6. **Function Calling**: El modelo genera acciones estructuradas
7. **Memoria Service**: Gestiona guardar/recuperar
8. **Chain Service**: Ejecuta pipeline de procesamiento
9. **Integración BD**: Persistencia con PostgreSQL/pgvector
10. **ChatbotAI Service**: Orquestación end-to-end

---

## Ventajas de Esta Arquitectura

- **Separación de responsabilidades**: Cada componente tiene su función
- **Reutilizable**: Servicios independientes
- **Escalable**: Fácil agregar memoria, tools, modelos
- **Mantenible**: Código organizado y testeable

---

## Resumen Visual

```
┌─────────────────────────────────────────┐
│      ChatbotAI Service (Orquestador)    │
└────────────┬────────────────────────────┘
             │
    ┌────────┴────────┐
    ↓                 ↓
┌─────────────┐  ┌─────────────┐
│ Chain       │  │ Memoria     │
│ Service     │  │ Service     │
└──────┬──────┘  └──────┬───────┘
       │                │
       ↓                ↓
┌─────────────┐  ┌─────────────┐
│ LangChain   │  │ Vector       │
│ (LLM, etc.) │  │ Store        │
└─────────────┘  └─────────────┘
       │                │
       └────────┬───────┘
                ↓
        ┌───────────────┐
        │  PostgreSQL   │
        │  (pgvector)   │
        └───────────────┘
```

---

## Relación Entre Componentes

- **LangChain Config** → Proporciona LLM y embeddings a todos
- **Vector Store** → Usado por Memoria Service para RAG
- **Memoria Service** → Usado por Chain Service para contexto
- **Chain Service** → Usado por ChatbotAI Service para procesar
- **ChatbotAI Service** → Orquesta todo y responde al frontend

Cada componente depende del anterior, creando un pipeline claro y mantenible.

