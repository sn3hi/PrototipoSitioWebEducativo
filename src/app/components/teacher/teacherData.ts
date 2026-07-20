export interface Student {
  id: string;
  nombre: string;
  iniciales: string;
  seccion: string;
  color: string;
}

export interface GradeRecord {
  studentId: string;
  b1: number | null;
  b2: number | null;
  b3: number | null;
  b4: number | null;
}

export interface AttendanceRecord {
  // key: studentId, value: estado
  [studentId: string]: "Presente" | "Tardanza" | "Ausente" | null;
}

export interface AttendanceByDate {
  [date: string]: AttendanceRecord;
}

export const SECCIONES = ["3ro A", "3ro B", "2do A", "2do B"] as const;
export type Seccion = typeof SECCIONES[number];

const COLORS = [
  "bg-blue-500", "bg-violet-500", "bg-emerald-500", "bg-amber-500",
  "bg-rose-500", "bg-indigo-500", "bg-teal-500", "bg-orange-500",
  "bg-cyan-500", "bg-pink-500", "bg-lime-600", "bg-purple-500",
];

function makeStudents(names: string[], seccion: string): Student[] {
  return names.map((nombre, i) => {
    const parts = nombre.split(" ");
    return {
      id: `${seccion.replace(" ", "")}-${String(i + 1).padStart(2, "0")}`,
      nombre,
      iniciales: parts[0][0] + (parts[1]?.[0] ?? ""),
      seccion,
      color: COLORS[i % COLORS.length],
    };
  });
}

export const studentsBySection: Record<Seccion, Student[]> = {
  "3ro A": makeStudents([
    "Sofía Ramírez", "Andrés Molina", "Valentina Cruz", "Diego Herrera", "Camila Torres",
    "Sebastián Flores", "Isabella Morales", "Mateo Jiménez", "Luciana Vega", "Emilio Salazar",
    "Daniela Ríos", "Pablo Núñez", "Mariana Ortiz", "Tomás Aguilar", "Fernanda Castillo",
  ], "3ro A"),
  "3ro B": makeStudents([
    "Miguel Ángel Soto", "Ana Belén Vargas", "Cristóbal Pena", "Natalia Espinoza", "Kevin Alvarado",
    "Alejandra Fuentes", "Rodrigo Paredes", "Gabriela Mendoza", "Iván Romero", "Mónica Delgado",
    "Jorge Reyes", "Patricia Lara", "Óscar Suárez", "Beatriz Peña", "Rubén Torres",
  ], "3ro B"),
  "2do A": makeStudents([
    "Laura Gómez", "Carlos Ruiz", "Elena Bautista", "Marco Serrano", "Valeria Campos",
    "Nicolás Bravo", "Sara Muñoz", "Ricardo Guerrero", "Andrea Quispe", "Felipe Mora",
    "Daniela Solís", "Javier Cano", "Paola Ramos", "Esteban Silva", "Karina Medina",
  ], "2do A"),
  "2do B": makeStudents([
    "Héctor Sandoval", "Liliana Pacheco", "Eduardo Contreras", "Verónica Ibáñez", "Álvaro Mena",
    "Claudia Rojas", "Fernando Estrada", "Sylvia Cabrera", "Arturo Palacios", "Rosa Figueroa",
    "Germán Acosta", "Teresa Montoya", "Alfredo Barrera", "Lucía Espejo", "Ernesto Fuentes",
  ], "2do B"),
};

function randomGrade(min: number, max: number) {
  return Math.round((Math.random() * (max - min) + min) * 10) / 10;
}

export function generateInitialGrades(seccion: Seccion): Record<string, GradeRecord> {
  const students = studentsBySection[seccion];
  const result: Record<string, GradeRecord> = {};
  students.forEach(s => {
    result[s.id] = {
      b1: randomGrade(5.5, 10),
      b2: randomGrade(5.5, 10),
      b3: randomGrade(5.5, 10),
      b4: null,
    };
  });
  return result;
}

export function calcPromedio(r: GradeRecord): number | null {
  const vals = [r.b1, r.b2, r.b3, r.b4].filter(v => v !== null) as number[];
  if (!vals.length) return null;
  return Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 10) / 10;
}

export function gradeStyle(g: number | null) {
  if (g === null) return "text-muted-foreground bg-muted border-border";
  if (g >= 9) return "text-emerald-600 bg-emerald-50 border-emerald-200";
  if (g >= 8) return "text-blue-600 bg-blue-50 border-blue-200";
  if (g >= 7) return "text-indigo-600 bg-indigo-50 border-indigo-200";
  if (g >= 6) return "text-amber-600 bg-amber-50 border-amber-200";
  return "text-red-600 bg-red-50 border-red-200";
}

// Pre-seeded attendance for last week
const TODAY = "2026-06-09";
const DATES = ["2026-06-02", "2026-06-03", "2026-06-04", "2026-06-05", "2026-06-06", "2026-06-09"];
const ESTADOS = ["Presente", "Presente", "Presente", "Tardanza", "Ausente"] as const;

export function generateInitialAttendance(seccion: Seccion): AttendanceByDate {
  const students = studentsBySection[seccion];
  const result: AttendanceByDate = {};
  DATES.forEach(date => {
    result[date] = {};
    students.forEach(s => {
      if (date === TODAY) {
        result[date][s.id] = null;
      } else {
        result[date][s.id] = ESTADOS[Math.floor(Math.random() * 4)] as "Presente" | "Tardanza" | "Ausente";
      }
    });
  });
  return result;
}

export { TODAY, DATES };
