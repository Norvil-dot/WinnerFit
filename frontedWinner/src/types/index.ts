export interface User {
  idUser: number;
  username: string;
  pass: string;
  role: 'admin' | 'trainer';
}

export interface Persona {
  idPersona?: number;
  idUser?: number;
  nombre: string;
  apellidos: string;
  fechaNac?: string;
  email: string;
  telefono: string;
  estado: boolean;
  fechaRegistro?: string;
  user?: {
    idUser: number;
    username: string;
    role: 'admin' | 'trainer';
  };
}

export interface Entrenador extends Persona {
  idEntrenador?: number;
  experiencia: string;
  especialidad: string;
}

export interface TipoMembresia {
  idTipoMen: number;
  nombre: string;
  descripcion?: string;
}

export interface Socio extends Persona {
  idSocio?: number;  // Opcional para cuando se registra un nuevo socio
  idTipoMem: number;
  membresia?: string;  // Nombre de la membresía (viene del backend)
  fechaVen: string;
  fechaInicio?: string;
}

export interface Rutina {
  idRutina?: number;
  nombre: string;
  descripcion: string;
  nivel: 'principiante' | 'intermedio' | 'avanzado';
  duracion?: number;
  fechaCreacion?: string;
}

export interface Ejercicio {
  idEjercicio: number;
  idRutina: number;
  nombre: string;
  descripcion?: string;
  series: number;
  repeticiones: number;
  peso: number;
}

export interface RutinaCompleta {
  idDetalle: number;
  rutina: Rutina;
  socio: Socio;
  entrenador: Entrenador;
  ejercicios: Ejercicio[];
}

export interface TipoPago {
  idTipo: number;
  nombre: string;
  descripcion?: string;
}

export interface Pago {
  idPago: number;
  idSocio: number;
  fechaPago: string;
  fechaVen: string;
  monto: number;
  estado: boolean
  idTipoPago: number;
}

export interface Asistencia {
  idAsistencia: number;
  idSocio: number;
  fecha: string;
  horaEntrada: string;
  horaSalida?: string;
  duracion?: number; // podría ser number si el backend la calcula
  estado: boolean;
}
