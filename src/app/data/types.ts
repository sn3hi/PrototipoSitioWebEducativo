export const SECCIONES = ["3ro A", "3ro B", "2do A", "2do B"] as const;
export type Seccion = typeof SECCIONES[number];
export type Bimestre = 1 | 2 | 3 | 4;
export type TipoActividad = "Examen" | "Tarea" | "Proyecto" | "Participación" | "Laboratorio";
export type TipoAlerta = "PROMEDIO_BAJO" | "INASISTENCIAS" | "TENDENCIA_NEGATIVA";

export interface Student {
  id: string;
  nombre: string;
  iniciales: string;
  seccion: Seccion;
  color: string;
}

export interface Periodo {
  id: string;
  nombre: string;
  activo: boolean; // closed periods cannot be modified
  inicio: string;
  fin: string;
}

export interface Activity {
  id: string;
  nombre: string;
  porcentaje: number;    // 0–100, weights within bimestre
  tipo: TipoActividad;
  bimestre: Bimestre;
  periodoId: string;
  seccion: Seccion;
}

export interface GradeEntry {
  actividadId: string;
  studentId: string;
  nota: number | null;   // 0.0–5.0
  comentario: string;
  modificadoEn: string;
  modificadoPor: string;
}

export interface AttendanceSession {
  id: string;
  fecha: string;         // "YYYY-MM-DD"
  seccion: Seccion;
  bimestre: Bimestre;
  ausentes: string[];    // studentIds
  periodoId: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  usuario: string;
  accion: string;
  detalle: string;
  antes: string;
  despues: string;
}

export interface AppAlert {
  id: string;
  studentId: string;
  tipo: TipoAlerta;
  mensaje: string;
  fecha: string;
}

// ── Grade helpers ────────────────────────────────────────────────────────────
export function weightedAvg(
  grades: GradeEntry[],
  activities: Activity[],
  studentId: string,
  bimestre?: Bimestre
): number | null {
  const relevant = activities.filter(a => bimestre ? a.bimestre === bimestre : true);
  const graded = relevant.flatMap(a => {
    const g = grades.find(gr => gr.actividadId === a.id && gr.studentId === studentId);
    return g && g.nota !== null ? [{ nota: g.nota, pct: a.porcentaje }] : [];
  });
  if (!graded.length) return null;
  const totalPct = graded.reduce((s, g) => s + g.pct, 0);
  if (!totalPct) return null;
  return Math.round((graded.reduce((s, g) => s + g.nota * g.pct, 0) / totalPct) * 100) / 100;
}

export function gradeColor(n: number | null): string {
  if (n === null) return "text-muted-foreground bg-muted/60 border-border";
  if (n >= 4.5) return "text-emerald-700 bg-emerald-50 border-emerald-200";
  if (n >= 3.5) return "text-[#0a9e85] bg-[#D0F0EC] border-[#0ED9B5]/40";
  if (n >= 3.0) return "text-[#34A6AA] bg-[#E6F7F5] border-[#34A6AA]/30";
  if (n >= 2.0) return "text-amber-700 bg-amber-50 border-amber-200";
  return "text-[#FF6B6B] bg-red-50 border-red-200";
}

export const TIPO_COLOR: Record<TipoActividad, string> = {
  "Examen":        "bg-[#E6F7F5] text-[#34A6AA]",
  "Tarea":         "bg-slate-100 text-slate-600",
  "Proyecto":      "bg-violet-50 text-violet-700",
  "Participación": "bg-[#D0F0EC] text-[#0a9e85]",
  "Laboratorio":   "bg-teal-50 text-teal-700",
};
