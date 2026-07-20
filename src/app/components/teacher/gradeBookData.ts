// Grade book: activities per bimestre shared by all students in a section.
// Each student has a grade per activity. Teacher can add/edit/delete activities.

export type Bimestre = 1 | 2 | 3 | 4;

export interface Activity {
  id: string;
  nombre: string;
  tipo: "Examen" | "Tarea" | "Proyecto" | "Participación" | "Laboratorio";
  bimestre: Bimestre;
  ponderacion: number; // 0-100, weights within bimestre
}

export interface StudentGrades {
  // activityId -> grade (0-10 or null)
  [activityId: string]: number | null;
}

export type GradeBook = Record<string, StudentGrades>; // studentId -> StudentGrades

const TYPES = ["Examen", "Tarea", "Proyecto", "Participación", "Laboratorio"] as const;

function rg(min: number, max: number) {
  return Math.round((Math.random() * (max - min) + min) * 10) / 10;
}

let _activityCounter = 1;
function uid() { return `act-${_activityCounter++}`; }

export function makeDefaultActivities(): Activity[] {
  return [
    // B1
    { id: uid(), nombre: "Examen bimestral 1",     tipo: "Examen",       bimestre: 1, ponderacion: 40 },
    { id: uid(), nombre: "Tarea: Ejercicios 1–20",  tipo: "Tarea",        bimestre: 1, ponderacion: 20 },
    { id: uid(), nombre: "Quiz de práctica",         tipo: "Examen",       bimestre: 1, ponderacion: 20 },
    { id: uid(), nombre: "Participación B1",         tipo: "Participación",bimestre: 1, ponderacion: 20 },
    // B2
    { id: uid(), nombre: "Examen bimestral 2",     tipo: "Examen",       bimestre: 2, ponderacion: 40 },
    { id: uid(), nombre: "Proyecto integrador",     tipo: "Proyecto",     bimestre: 2, ponderacion: 30 },
    { id: uid(), nombre: "Tarea: Problemas 21–40", tipo: "Tarea",        bimestre: 2, ponderacion: 30 },
    // B3
    { id: uid(), nombre: "Examen bimestral 3",     tipo: "Examen",       bimestre: 3, ponderacion: 40 },
    { id: uid(), nombre: "Laboratorio 3",           tipo: "Laboratorio",  bimestre: 3, ponderacion: 30 },
    { id: uid(), nombre: "Tarea: Resumen cap. 8",  tipo: "Tarea",        bimestre: 3, ponderacion: 30 },
    // B4 (sin notas aún)
    { id: uid(), nombre: "Examen bimestral 4",     tipo: "Examen",       bimestre: 4, ponderacion: 60 },
    { id: uid(), nombre: "Proyecto final",          tipo: "Proyecto",     bimestre: 4, ponderacion: 40 },
  ];
}

export function makeGradeBook(studentIds: string[], activities: Activity[]): GradeBook {
  const book: GradeBook = {};
  studentIds.forEach(sid => {
    book[sid] = {};
    activities.forEach(act => {
      if (act.bimestre < 4) {
        book[sid][act.id] = rg(5.5, 10);
      } else {
        book[sid][act.id] = null; // B4 not yet graded
      }
    });
  });
  return book;
}

export function bimestreAvg(grades: StudentGrades, activities: Activity[], bimestre: Bimestre): number | null {
  const bimActs = activities.filter(a => a.bimestre === bimestre);
  const graded = bimActs.filter(a => grades[a.id] != null);
  if (!graded.length) return null;
  const totalWeight = graded.reduce((s, a) => s + a.ponderacion, 0);
  if (totalWeight === 0) return null;
  const weighted = graded.reduce((s, a) => s + (grades[a.id] ?? 0) * a.ponderacion, 0);
  return Math.round((weighted / totalWeight) * 10) / 10;
}

export function overallAvg(grades: StudentGrades, activities: Activity[]): number | null {
  const avgs = ([1, 2, 3, 4] as Bimestre[])
    .map(b => bimestreAvg(grades, activities, b))
    .filter(v => v !== null) as number[];
  if (!avgs.length) return null;
  return Math.round((avgs.reduce((s, v) => s + v, 0) / avgs.length) * 10) / 10;
}

export const TIPO_COLOR: Record<string, string> = {
  "Examen":        "bg-[#E6F7F5] text-[#34A6AA]",
  "Tarea":         "bg-slate-100 text-slate-600",
  "Proyecto":      "bg-violet-50 text-violet-700",
  "Participación": "bg-[#D0F0EC] text-[#0a9e85]",
  "Laboratorio":   "bg-teal-50 text-teal-700",
};

export function gradeStyle(g: number | null) {
  if (g === null) return "text-muted-foreground bg-muted/60 border-border";
  if (g >= 9)  return "text-emerald-700 bg-emerald-50 border-emerald-200";
  if (g >= 8)  return "text-[#0a9e85] bg-[#D0F0EC] border-[#0ED9B5]/40";
  if (g >= 7)  return "text-[#34A6AA] bg-[#E6F7F5] border-[#34A6AA]/30";
  if (g >= 6)  return "text-amber-700 bg-amber-50 border-amber-200";
  return "text-[#FF6B6B] bg-red-50 border-red-200";
}
