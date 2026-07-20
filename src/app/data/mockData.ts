import { Student, Activity, GradeEntry, AttendanceSession, Periodo, Seccion, Bimestre } from "./types";

export const PERIODOS: Periodo[] = [
  { id: "2025-A", nombre: "Primer Semestre 2025", activo: false, inicio: "2025-02-01", fin: "2025-06-30" },
  { id: "2025-B", nombre: "Segundo Semestre 2025", activo: true,  inicio: "2025-07-01", fin: "2025-11-30" },
];

const COLORS = [
  "bg-[#34A6AA]","bg-violet-500","bg-emerald-600","bg-amber-500",
  "bg-rose-500","bg-indigo-500","bg-teal-500","bg-orange-500",
  "bg-cyan-600","bg-pink-500","bg-lime-600","bg-purple-500",
  "bg-blue-500","bg-red-600","bg-yellow-600",
];

function mkStudents(names: string[], seccion: Seccion): Student[] {
  return names.map((nombre, i) => {
    const p = nombre.split(" ");
    return { id: `${seccion.replace(" ","")}-${String(i+1).padStart(2,"0")}`, nombre, iniciales: (p[0][0]+(p[1]?.[0]??"")), seccion, color: COLORS[i % COLORS.length] };
  });
}

export const STUDENTS_BY_SECTION: Record<Seccion, Student[]> = {
  "3ro A": mkStudents(["Sofía Ramírez","Andrés Molina","Valentina Cruz","Diego Herrera","Camila Torres","Sebastián Flores","Isabella Morales","Mateo Jiménez","Luciana Vega","Emilio Salazar","Daniela Ríos","Pablo Núñez","Mariana Ortiz","Tomás Aguilar","Fernanda Castillo"], "3ro A"),
  "3ro B": mkStudents(["Miguel Soto","Ana Vargas","Cristóbal Pena","Natalia Espinoza","Kevin Alvarado","Alejandra Fuentes","Rodrigo Paredes","Gabriela Mendoza","Iván Romero","Mónica Delgado","Jorge Reyes","Patricia Lara","Óscar Suárez","Beatriz Peña","Rubén Torres"], "3ro B"),
  "2do A": mkStudents(["Laura Gómez","Carlos Ruiz","Elena Bautista","Marco Serrano","Valeria Campos","Nicolás Bravo","Sara Muñoz","Ricardo Guerrero","Andrea Quispe","Felipe Mora","Daniela Solís","Javier Cano","Paola Ramos","Esteban Silva","Karina Medina"], "2do A"),
  "2do B": mkStudents(["Héctor Sandoval","Liliana Pacheco","Eduardo Contreras","Verónica Ibáñez","Álvaro Mena","Claudia Rojas","Fernando Estrada","Sylvia Cabrera","Arturo Palacios","Rosa Figueroa","Germán Acosta","Teresa Montoya","Alfredo Barrera","Lucía Espejo","Ernesto Fuentes"], "2do B"),
};

let _counter = 1;
const uid = () => `act-${_counter++}`;

function makeActivities(seccion: Seccion, periodoId: string): Activity[] {
  return [
    { id: uid(), nombre: "Quiz diagnóstico",       porcentaje: 10, tipo: "Examen",        bimestre: 1, periodoId, seccion },
    { id: uid(), nombre: "Tarea: ejercicios 1–15", porcentaje: 15, tipo: "Tarea",         bimestre: 1, periodoId, seccion },
    { id: uid(), nombre: "Examen bimestral 1",     porcentaje: 40, tipo: "Examen",        bimestre: 1, periodoId, seccion },
    { id: uid(), nombre: "Proyecto grupal B1",     porcentaje: 20, tipo: "Proyecto",      bimestre: 1, periodoId, seccion },
    { id: uid(), nombre: "Participación B1",       porcentaje: 15, tipo: "Participación", bimestre: 1, periodoId, seccion },

    { id: uid(), nombre: "Laboratorio virtual",    porcentaje: 20, tipo: "Laboratorio",   bimestre: 2, periodoId, seccion },
    { id: uid(), nombre: "Tarea: problemas 16–30", porcentaje: 15, tipo: "Tarea",         bimestre: 2, periodoId, seccion },
    { id: uid(), nombre: "Examen bimestral 2",     porcentaje: 40, tipo: "Examen",        bimestre: 2, periodoId, seccion },
    { id: uid(), nombre: "Exposición oral",        porcentaje: 25, tipo: "Participación", bimestre: 2, periodoId, seccion },

    { id: uid(), nombre: "Quiz rápido B3",         porcentaje: 10, tipo: "Examen",        bimestre: 3, periodoId, seccion },
    { id: uid(), nombre: "Tarea integradora",      porcentaje: 20, tipo: "Tarea",         bimestre: 3, periodoId, seccion },
    { id: uid(), nombre: "Examen bimestral 3",     porcentaje: 45, tipo: "Examen",        bimestre: 3, periodoId, seccion },
    { id: uid(), nombre: "Práctica lab. B3",       porcentaje: 25, tipo: "Laboratorio",   bimestre: 3, periodoId, seccion },

    { id: uid(), nombre: "Proyecto final",         porcentaje: 40, tipo: "Proyecto",      bimestre: 4, periodoId, seccion },
    { id: uid(), nombre: "Examen bimestral 4",     porcentaje: 60, tipo: "Examen",        bimestre: 4, periodoId, seccion },
  ];
}

function rg(min: number, max: number) { return Math.round((Math.random()*(max-min)+min)*100)/100; }

function makeGrades(students: Student[], activities: Activity[]): GradeEntry[] {
  const grades: GradeEntry[] = [];
  students.forEach(s => {
    activities.forEach(a => {
      if (a.bimestre < 4) {
        // Sofía gets good grades, some students risk
        const isRisk = ["3roA-03","3roA-07","3roA-11"].includes(s.id);
        const nota = isRisk ? rg(1.5, 3.2) : rg(3.0, 5.0);
        grades.push({ actividadId: a.id, studentId: s.id, nota: Math.round(nota*100)/100, comentario: "", modificadoEn: "2025-09-10T10:00:00Z", modificadoPor: "Prof. García" });
      }
    });
  });
  return grades;
}

function makeSessions(students: Student[], seccion: Seccion, periodoId: string): AttendanceSession[] {
  const dates = ["2025-09-01","2025-09-03","2025-09-05","2025-09-08","2025-09-10","2025-09-12","2025-09-15","2025-09-17","2025-09-19","2025-09-22"];
  return dates.map((fecha, i) => {
    const ausentes: string[] = [];
    students.forEach(s => { if (Math.random() < 0.07) ausentes.push(s.id); });
    return { id: `sess-${seccion.replace(" ","")}-${i}`, fecha, seccion, bimestre: i < 5 ? 1 : 2 as Bimestre, ausentes, periodoId };
  });
}

export function buildInitialData() {
  const periodoId = "2025-B";
  const activities: Activity[] = [];
  const grades: GradeEntry[] = [];
  const sessions: AttendanceSession[] = [];

  (Object.keys(STUDENTS_BY_SECTION) as Seccion[]).forEach(sec => {
    const acts = makeActivities(sec, periodoId);
    activities.push(...acts);
    grades.push(...makeGrades(STUDENTS_BY_SECTION[sec], acts));
    sessions.push(...makeSessions(STUDENTS_BY_SECTION[sec], sec, periodoId));
  });

  return { activities, grades, sessions };
}
