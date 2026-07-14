export type EstadoSolicitud = "abierta" | "en_proceso" | "cerrada";

export interface Solicitud {
  id: string;
  userId: string;
  userEmail: string;
  titulo: string;
  descripcion: string;
  tipo: string;
  estado: EstadoSolicitud;
  createdAt: number;
  updatedAt: number;
}
