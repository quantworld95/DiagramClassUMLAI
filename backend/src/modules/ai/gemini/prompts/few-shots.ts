export interface FewShot {
  user: string;
  model: string;
}

export const FEW_SHOTS: FewShot[] = [
  {
    user: `
Dominio: gestión académica. Objetivo: matricular alumnos en cursos dictados por docentes; asignarlos a grupos/secciones y llevar notas. Clases: Persona, Alumno, Docente, Curso, Grupo, Inscripcion. Relaciones (en lenguaje natural):
- Un Alumno es una Persona; un Docente es una Persona.
- Un Curso se ofrece en varios Grupos; - Un Alumno realiza varias Inscripciones; cada Inscripcion pertenece a un único Alumno.
- Cada Inscripcion corresponde a un único Curso.
- Una Inscripcion puede asignarse a uno o más Grupos, y cada Grupo reúne muchas Inscripciones.`,
    
    model: `classDiagram
class Persona { nombre: string; email: string }
class Alumno { matricula: string }
class Docente { legajo: string }
class Curso { codigo: string; nombre: string }
class Grupo { codigo: string; periodo: string; cupo: int }
class Inscripcion { fecha: date; estado: string }
class InscripcionGrupo { nota: float; asistencia: float; estado: string }
Alumno --|> Persona : hereda de
Docente --|> Persona : hereda de
Curso "1" --> "1..*" Grupo : ofrece
Alumno "1" --> "1..*" Inscripcion : realiza
Inscripcion "1" --> "1" Curso : corresponde a
Inscripcion "1" --> "1..*" InscripcionGrupo : registra
Grupo "1" --> "1..*" InscripcionGrupo : agrupa`
  },
  
  {
    user: `Dominio: atencion medica ambulatoria. Objetivo: citas, historia clinica y recetas. Clases: Paciente, Medico, Cita, HistoriaClinica, Receta, Medicamento. Relaciones (lenguaje natural):
- Un Paciente agenda varias Citas; un Medico atiende muchas Citas.
- Cada Paciente tiene una unica HistoriaClinica.
- Una Cita puede generar una Receta (o no).
- Cada Receta detalla uno o mas Medicamentos con dosis/indicaciones por item.`,
    
    model: `classDiagram
class Paciente { nombre: string; documento: string }
class Medico { nombre: string; especialidad: string }
class Cita { fechaHora: datetime; estado: string; motivo: string }
class HistoriaClinica { numero: string; creadaEn: datetime }
class Receta { fechaEmision: date; observaciones: string }
class RecetaItem { dosis: string; indicaciones: string }
class Medicamento { nombre: string; presentacion: string }
Paciente "1" --> "1..*" Cita : agenda
Medico "1" --> "1..*" Cita : atiende
Paciente "1" --> "1" HistoriaClinica : posee
Cita "1" --> "0..1" Receta : genera
Receta "1" --* "1..*" RecetaItem : se compone de
RecetaItem "1" --> "1" Medicamento : prescribe`
  },
  
  {
    user: `Dominio: app de delivery. Objetivo: pedidos, pago y entrega. Clases: Cliente, DireccionEntrega, Restaurante, Plato, Pedido, Pago. Relaciones (lenguaje natural):
- Un Cliente registra varias DireccionEntrega.
- Un Cliente realiza varios Pedido; cada Pedido es atendido por un unico Restaurante.
- Un Restaurante ofrece muchos Plato.
- Cada Pedido se entrega a una DireccionEntrega del Cliente.
- Cada Pedido incluye uno o mas Plato con cantidad y precio por item.
  Si esto implica muchos-a-muchos, el modelo debe crear automaticamente una clase intermedia (p.ej., PedidoItem) y representarlo como 1->1..* desde cada lado (sin 1..*<->1..* directo).
- Cada Pedido se paga con 0..1 Pago.`,
    
    model: `classDiagram
class Cliente { nombre: string; telefono: string; email: string }
class DireccionEntrega { calle: string; ciudad: string; lat: float; lng: float; referencia: string }
class Restaurante { nombre: string; direccion: string; horario: string; rating: float }
class Plato { nombre: string; precio: decimal; descripcion: string; disponible: boolean }
class Pedido { fechaHora: datetime; estado: string; subtotal: decimal; tarifaEnvio: decimal; total: decimal }
class PedidoItem { nombrePlatoSnapshot: string; precioUnitario: decimal; cantidad: int; observaciones: string }
class Pago { metodo: string; monto: decimal; estado: string; fecha: datetime }
Cliente "1" --> "0..*" DireccionEntrega : registra
Cliente "1" --> "1..*" Pedido : realiza
Restaurante "1" --> "1..*" Pedido : atiende
Restaurante "1" --o "1..*" Plato : ofrece
Pedido "1" --> "1" DireccionEntrega : se entrega a
Pedido "1" --* "1..*" PedidoItem : se compone de
Plato "1" --> "1..*" PedidoItem : se detalla en
Pedido "1" --> "0..1" Pago : se paga con`
  }
];
