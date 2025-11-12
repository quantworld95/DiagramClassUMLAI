import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UsePipes,
  ValidationPipe,
} from "@nestjs/common";

import {
  ApiBody,
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiNoContentResponse,
  ApiOperation,
  ApiTags,
  getSchemaPath,
} from "@nestjs/swagger";
import {
  ResetThreadDto,
  UmlAgentRequestDto,
  UmlAgentResponseDto,
} from "./dto";
import { ChatbotAi2Service } from "./chatbotai2.service";

@ApiTags("Chatbot AI 2")
@ApiBearerAuth()
@Controller("chatbotai2/uml-agent")
export class ChatbotAi2Controller {
  constructor(private readonly chatbotAi2Service: ChatbotAi2Service) {}

  @ApiOperation({
    summary: "Procesa un comando para editar el diagrama UML",
    description:
      "Recibe el contexto del diagrama y un comando en lenguaje natural y devuelve el mensaje del asistente más la lista de acciones a ejecutar.",
  })
  @ApiBody({
    description:
      "Prompt en lenguaje natural, opcionalmente acompañado del contexto actual del diagrama UML.",
    schema: {
      allOf: [{ $ref: getSchemaPath(UmlAgentRequestDto) }],
      example: {
        projectId: "proj-123",
        diagramMermaid:
          "classDiagram\nclass Usuario {\n  +correo: string\n  +telefono: string\n}",
        prompt: "Agrega un atributo teléfono a la clase Usuario y marca el correo como requerido.",
      },
    },
  })
  @ApiOkResponse({
    description:
      "El agente procesó el comando y generó el mensaje de respuesta más la lista de acciones sobre el diagrama.",
    schema: {
      allOf: [{ $ref: getSchemaPath(UmlAgentResponseDto) }],
      example: {
        mensaje:
          "He agregado el atributo teléfono a la clase Usuario y marcado correo como obligatorio.",
        acciones: [
          {
            type: "add_attribute",
            payload: {
              className: "Usuario",
              attribute: { name: "telefono", type: "string" },
            },
          },
          {
            type: "edit_attribute",
            payload: {
              className: "Usuario",
              attributeName: "correo",
              updates: { visibility: "public", defaultValue: null },
            },
          },
        ],
        diagramMermaid:
          "classDiagram\nclass Usuario {\n  +correo: string\n  +telefono: string\n}",
      },
    },
  })
  @ApiBadRequestResponse({
    description: "Los datos enviados no superaron la validación.",
    schema: {
      example: {
        statusCode: 400,
        message: ["prompt es obligatorio."],
        error: "Bad Request",
      },
    },
  })
  @ApiInternalServerErrorResponse({
    description: "Error inesperado al invocar al agente.",
    schema: {
      example: {
        statusCode: 500,
        message: "Ocurrió un error al procesar el comando del agente.",
        error: "Internal Server Error",
      },
    },
  })
  @Post()
  @HttpCode(HttpStatus.OK)
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  )
  async handleRequest(
    @Body() body: UmlAgentRequestDto,
  ): Promise<UmlAgentResponseDto> {
    return this.chatbotAi2Service.execute(body);
  }

  @Post("reset")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: "Reinicia la conversación del agente para un proyecto",
    description:
      "Limpia el historial en memoria asociado al proyecto para comenzar una nueva conversación.",
  })
  @ApiBody({
    description: "Identificador del proyecto cuyo historial se desea limpiar.",
    schema: {
      allOf: [{ $ref: getSchemaPath(ResetThreadDto) }],
      example: {
        projectId: "proj-123",
      },
    },
  })
  @ApiNoContentResponse({
    description: "Historial reiniciado (o no existía previamente).",
  })
  async resetThread(@Body() body: ResetThreadDto): Promise<void> {
    await this.chatbotAi2Service.resetThread(body);
  }

  @Post("debug/parse-mermaid")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Convierte código Mermaid a JSON de diagrama",
    description:
      "Aplica el parser para transformar un diagrama Mermaid en la estructura JSON que utiliza el agente.",
  })
  @ApiBody({
    schema: {
      type: "object",
      required: [],
      properties: {
        diagram: {
          type: "string",
          description: "Código Mermaid del diagrama UML (campo preferido).",
          example:
            'classDiagram\nclass Usuario {\n  +id: string\n  +nombre: string\n}',
        },
        mermaid: {
          type: "string",
          description: "Alias aceptado para compatibilidad hacia atrás.",
        },
      },
    },
  })
  @ApiOkResponse({
    description: "Diagrama convertido exitosamente.",
    schema: {
      type: "object",
      properties: {
        classes: { type: "array" },
        relations: { type: "array" },
      },
    },
  })
  async parseMermaid(
    @Body() body: { diagram?: string; mermaid?: string },
  ): Promise<Record<string, unknown> | undefined> {
    const source = body.diagram ?? body.mermaid ?? "";
    return this.chatbotAi2Service.parseMermaidPreview(source);
  }

  @Post("debug/format-mermaid")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Convierte un JSON de diagrama UML a código Mermaid",
    description:
      "Toma la estructura JSON del diagrama y la transforma en sintaxis Mermaid para visualización.",
  })
  @ApiBody({
    schema: {
      type: "object",
      description: "Diagrama UML en formato JSON utilizado por el agente.",
      properties: {
        classes: { type: "array" },
        relations: { type: "array" },
      },
      example: {
        classes: [
          {
            name: "Usuario",
            attributes: [
              { name: "id", type: "string", visibility: "private" },
              { name: "nombre", type: "string", visibility: "public" },
            ],
          },
        ],
        relations: [
          {
            name: "UsuarioPerfil",
            source: "Usuario",
            target: "Perfil",
            relation: {
              type: "association",
              label: "tiene",
              sourceMult: "1",
              targetMult: "0..1",
            },
          },
        ],
      },
      required: [],
    },
  })
  @ApiOkResponse({
    description: "Código Mermaid generado correctamente.",
    schema: { type: "string" },
  })
  async formatMermaid(
    @Body() diagram: Record<string, unknown>,
  ): Promise<string> {
    return this.chatbotAi2Service.formatDiagramToMermaidPreview(diagram);
  }
}

