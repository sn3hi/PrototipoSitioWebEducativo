export type GradoNombre =
  | "8vo EGB" | "9no EGB" | "10mo EGB"
  | "1ro BGU" | "2do BGU" | "3ro BGU";

export const GRADOS: GradoNombre[] = [
  "8vo EGB", "9no EGB", "10mo EGB",
  "1ro BGU", "2do BGU", "3ro BGU",
];

export const SECCIONES_GRADO: Record<GradoNombre, string[]> = {
  "8vo EGB":  ["A", "B"],
  "9no EGB":  ["A", "B"],
  "10mo EGB": ["A", "B"],
  "1ro BGU":  ["A", "B"],
  "2do BGU":  ["A", "B"],
  "3ro BGU":  ["A", "B"],
};

export interface Asignatura {
  id: string;
  nombre: string;
  descripcion: string;
  color: string; // Tailwind bg class
}

export const ASIGNATURAS_BASE: Asignatura[] = [
  { id: "asig-mat", nombre: "Matemáticas",  descripcion: "Álgebra, geometría, estadística",   color: "bg-[#0ED9B5]" },
  { id: "asig-len", nombre: "Lengua",        descripcion: "Literatura y comunicación",         color: "bg-violet-500" },
  { id: "asig-cie", nombre: "Ciencias",      descripcion: "Biología, física, química básica", color: "bg-amber-500" },
  { id: "asig-his", nombre: "Historia",      descripcion: "Historia universal y del Ecuador",  color: "bg-rose-500" },
  { id: "asig-ing", nombre: "Inglés",        descripcion: "Idioma extranjero",                color: "bg-indigo-500" },
  { id: "asig-qui", nombre: "Química",       descripcion: "Química general y orgánica",       color: "bg-teal-500" },
  { id: "asig-efi", nombre: "Ed. Física",    descripcion: "Deportes y actividad física",      color: "bg-orange-500" },
  { id: "asig-art", nombre: "Arte",          descripcion: "Artes visuales y plásticas",       color: "bg-pink-500" },
];

export interface GradoAsignaturaLink {
  gradoNombre: GradoNombre;
  asignaturaId: string;
  horasSemanales: number;
}

export interface Docente {
  id: string;
  nombre: string;
  iniciales: string;
  especialidad: string;
  email: string;
  asignaturasIds: string[];
  gradosIds: GradoNombre[];
  color: string;
  activo: boolean;
}

export interface EstudianteGradoLink {
  estudianteId: string;
  gradoNombre: GradoNombre;
  seccion: string;
  anioEscolar: string;
}

export interface AnioEscolar {
  id: string;
  nombre: string;      // "2024-2025"
  activo: boolean;
  inicio: string;
  fin: string;
}

export interface HistorialAcademico {
  estudianteId: string;
  asignaturaId: string;
  gradoNombre: GradoNombre;
  anioEscolar: string;
  periodoId: string;
  promedio: number | null;
}
