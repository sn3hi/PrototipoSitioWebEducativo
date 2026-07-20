import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { Student, Activity, GradeEntry, AttendanceSession, AuditEntry, AppAlert, Periodo, Seccion, Bimestre, TipoActividad, weightedAvg } from "./types";
import { PERIODOS, STUDENTS_BY_SECTION, buildInitialData } from "./mockData";

interface AppState {
  periodos: Periodo[];
  students: Record<Seccion, Student[]>;
  activities: Activity[];
  grades: GradeEntry[];
  sessions: AttendanceSession[];
  auditLog: AuditEntry[];
  alerts: AppAlert[];
}

interface AppContextType extends AppState {
  // Grade operations (RF-10)
  upsertGrade: (studentId: string, actividadId: string, nota: number | null, comentario: string) => void;
  deleteActivity: (actividadId: string, periodoId: string) => void;
  addActivity: (act: Omit<Activity, "id">) => void;
  updateActivity: (id: string, patch: Partial<Pick<Activity, "nombre" | "porcentaje" | "tipo">>) => void;
  // Import grades (RF-11) - returns {imported, errors}
  importGrades: (rows: { nombre: string; actividad: string; nota: number; comentario?: string }[], seccion: Seccion, bimestre: Bimestre) => { imported: number; errors: string[] };
  // Attendance (RF-12)
  upsertSession: (fecha: string, seccion: Seccion, bimestre: Bimestre, ausentes: string[]) => { created: boolean };
  // Students (RF-14)
  addStudent: (nombre: string, seccion: Seccion) => void;
  removeStudent: (studentId: string, seccion: Seccion) => void;
  // Derived
  computeAlerts: () => AppAlert[];
  activePeriod: Periodo;
  isPeriodActive: boolean;
}

const AppContext = createContext<AppContextType | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

const { activities: initActs, grades: initGrades, sessions: initSessions } = buildInitialData();

let _idCounter = 10000;
const uid = () => `${++_idCounter}`;
const now = () => new Date().toISOString();

function computeAlertsFromState(students: Record<Seccion, Student[]>, activities: Activity[], grades: GradeEntry[], sessions: AttendanceSession[]): AppAlert[] {
  const alerts: AppAlert[] = [];
  const secciones = Object.keys(students) as Seccion[];

  secciones.forEach(sec => {
    students[sec].forEach(st => {
      const avg = weightedAvg(grades, activities.filter(a => a.seccion === sec), st.id);

      // RF-19a: avg < 3.0
      if (avg !== null && avg < 3.0) {
        alerts.push({ id: `alert-prom-${st.id}`, studentId: st.id, tipo: "PROMEDIO_BAJO", mensaje: `Promedio de ${avg.toFixed(2)} está por debajo de 3.0.`, fecha: now() });
      }

      // RF-19b: absences > 20% of sessions
      const stSessions = sessions.filter(s => s.seccion === sec);
      const absences = stSessions.filter(s => s.ausentes.includes(st.id)).length;
      const pctAbsence = stSessions.length ? absences / stSessions.length : 0;
      if (pctAbsence > 0.2) {
        alerts.push({ id: `alert-asist-${st.id}`, studentId: st.id, tipo: "INASISTENCIAS", mensaje: `${absences} inasistencias (${Math.round(pctAbsence*100)}% del total de sesiones).`, fecha: now() });
      }

      // RF-19c: negative trend (last 3 graded exams declining)
      const examGrades = activities
        .filter(a => a.seccion === sec && a.tipo === "Examen")
        .map(a => ({ bim: a.bimestre, nota: grades.find(g => g.actividadId === a.id && g.studentId === st.id)?.nota ?? null }))
        .filter(x => x.nota !== null)
        .sort((a, b) => a.bim - b.bim);
      if (examGrades.length >= 3) {
        const last3 = examGrades.slice(-3).map(x => x.nota as number);
        if (last3[0] > last3[1] && last3[1] > last3[2]) {
          alerts.push({ id: `alert-trend-${st.id}`, studentId: st.id, tipo: "TENDENCIA_NEGATIVA", mensaje: `Tendencia negativa en últimos 3 exámenes: ${last3.map(n => n.toFixed(1)).join(" → ")}.`, fecha: now() });
        }
      }
    });
  });

  return alerts;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>({
    periodos: PERIODOS,
    students: { ...STUDENTS_BY_SECTION },
    activities: initActs,
    grades: initGrades,
    sessions: initSessions,
    auditLog: [],
    alerts: [],
  });

  const activePeriod = state.periodos.find(p => p.activo)!;
  const isPeriodActive = !!activePeriod;

  const addAudit = useCallback((accion: string, detalle: string, antes = "", despues = "") => {
    setState(prev => ({
      ...prev,
      auditLog: [{ id: uid(), timestamp: now(), usuario: "Prof. García", accion, detalle, antes, despues }, ...prev.auditLog],
    }));
  }, []);

  const refreshAlerts = (activities: Activity[], grades: GradeEntry[], sessions: AttendanceSession[], students: Record<Seccion, Student[]>) => {
    return computeAlertsFromState(students, activities, grades, sessions);
  };

  // RF-10: add/update grade
  const upsertGrade = useCallback((studentId: string, actividadId: string, nota: number | null, comentario: string) => {
    setState(prev => {
      const existing = prev.grades.find(g => g.actividadId === actividadId && g.studentId === studentId);
      const antes = existing ? String(existing.nota ?? "—") : "—";
      const entry: GradeEntry = { actividadId, studentId, nota, comentario, modificadoEn: now(), modificadoPor: "Prof. García" };
      const newGrades = existing
        ? prev.grades.map(g => g.actividadId === actividadId && g.studentId === studentId ? entry : g)
        : [...prev.grades, entry];
      addAudit("MODIFICAR_NOTA", `Estudiante ${studentId} · Actividad ${actividadId}`, antes, String(nota ?? "—"));
      return { ...prev, grades: newGrades, alerts: refreshAlerts(prev.activities, newGrades, prev.sessions, prev.students) };
    });
  }, [addAudit]);

  // RF-10: delete activity (only active period)
  const deleteActivity = useCallback((actividadId: string, periodoId: string) => {
    setState(prev => {
      const act = prev.activities.find(a => a.id === actividadId);
      if (!act) return prev;
      const periodo = prev.periodos.find(p => p.id === periodoId);
      if (!periodo?.activo) return prev; // RF-20: cannot modify closed period
      addAudit("ELIMINAR_ACTIVIDAD", `Actividad "${act.nombre}"`, act.nombre, "—");
      return { ...prev, activities: prev.activities.filter(a => a.id !== actividadId), grades: prev.grades.filter(g => g.actividadId !== actividadId) };
    });
  }, [addAudit]);

  // RF-10: add activity
  const addActivity = useCallback((act: Omit<Activity, "id">) => {
    const newAct: Activity = { ...act, id: `act-${uid()}` };
    setState(prev => {
      addAudit("AGREGAR_ACTIVIDAD", `"${act.nombre}" · ${act.seccion} · B${act.bimestre}`, "—", act.nombre);
      return { ...prev, activities: [...prev.activities, newAct] };
    });
  }, [addAudit]);

  // Update activity metadata
  const updateActivity = useCallback((id: string, patch: Partial<Pick<Activity, "nombre" | "porcentaje" | "tipo">>) => {
    setState(prev => {
      const old = prev.activities.find(a => a.id === id);
      if (!old) return prev;
      addAudit("EDITAR_ACTIVIDAD", `"${old.nombre}"`, JSON.stringify(old), JSON.stringify({ ...old, ...patch }));
      return { ...prev, activities: prev.activities.map(a => a.id === id ? { ...a, ...patch } : a) };
    });
  }, [addAudit]);

  // RF-11: import grades from "Excel"
  const importGrades = useCallback((rows: { nombre: string; actividad: string; nota: number; comentario?: string }[], seccion: Seccion, bimestre: Bimestre) => {
    const errors: string[] = [];
    let imported = 0;
    setState(prev => {
      let newGrades = [...prev.grades];
      rows.forEach((row, i) => {
        const student = prev.students[seccion].find(s => s.nombre.toLowerCase() === row.nombre.toLowerCase());
        if (!student) { errors.push(`Fila ${i+2}: Estudiante "${row.nombre}" no encontrado.`); return; }
        if (row.nota < 0 || row.nota > 5) { errors.push(`Fila ${i+2}: Nota ${row.nota} fuera de rango (0–5).`); return; }
        const act = prev.activities.find(a => a.seccion === seccion && a.bimestre === bimestre && a.nombre.toLowerCase().includes(row.actividad.toLowerCase()));
        if (!act) { errors.push(`Fila ${i+2}: Actividad "${row.actividad}" no encontrada en B${bimestre}.`); return; }
        const entry: GradeEntry = { actividadId: act.id, studentId: student.id, nota: row.nota, comentario: row.comentario ?? "", modificadoEn: now(), modificadoPor: "Prof. García (importación)" };
        newGrades = newGrades.filter(g => !(g.actividadId === act.id && g.studentId === student.id));
        newGrades.push(entry);
        imported++;
      });
      addAudit("IMPORTAR_NOTAS", `${imported} registros importados · Sección ${seccion} · B${bimestre}`, `0`, String(imported));
      return { ...prev, grades: newGrades, alerts: refreshAlerts(prev.activities, newGrades, prev.sessions, prev.students) };
    });
    return { imported, errors };
  }, [addAudit]);

  // RF-12: register or correct attendance session
  const upsertSession = useCallback((fecha: string, seccion: Seccion, bimestre: Bimestre, ausentes: string[]) => {
    let created = false;
    setState(prev => {
      const existing = prev.sessions.find(s => s.fecha === fecha && s.seccion === seccion);
      const entry: AttendanceSession = existing
        ? { ...existing, ausentes, bimestre }
        : { id: `sess-${uid()}`, fecha, seccion, bimestre, ausentes, periodoId: activePeriod.id };
      created = !existing;
      const newSessions = existing ? prev.sessions.map(s => s.id === existing.id ? entry : s) : [...prev.sessions, entry];
      addAudit(created ? "REGISTRAR_SESION" : "CORREGIR_SESION", `${fecha} · ${seccion} · ${ausentes.length} ausentes`, existing ? JSON.stringify(existing.ausentes) : "—", JSON.stringify(ausentes));
      return { ...prev, sessions: newSessions, alerts: refreshAlerts(prev.activities, prev.grades, newSessions, prev.students) };
    });
    return { created };
  }, [addAudit, activePeriod]);

  // RF-14: add student by name
  const addStudent = useCallback((nombre: string, seccion: Seccion) => {
    const parts = nombre.trim().split(" ");
    const newStudent: Student = {
      id: `${seccion.replace(" ","")}-${uid()}`,
      nombre: nombre.trim(),
      iniciales: (parts[0][0]+(parts[1]?.[0]??"")),
      seccion,
      color: "bg-[#34A6AA]",
    };
    setState(prev => {
      addAudit("AGREGAR_ESTUDIANTE", `"${nombre}" → ${seccion}`, "—", nombre);
      return { ...prev, students: { ...prev.students, [seccion]: [...prev.students[seccion], newStudent] } };
    });
  }, [addAudit]);

  const removeStudent = useCallback((studentId: string, seccion: Seccion) => {
    setState(prev => {
      const st = prev.students[seccion].find(s => s.id === studentId);
      addAudit("ELIMINAR_ESTUDIANTE", `"${st?.nombre}" de ${seccion}`, st?.nombre ?? "", "—");
      return { ...prev, students: { ...prev.students, [seccion]: prev.students[seccion].filter(s => s.id !== studentId) } };
    });
  }, [addAudit]);

  const computeAlerts = useCallback(() => computeAlertsFromState(state.students, state.activities, state.grades, state.sessions), [state]);

  return (
    <AppContext.Provider value={{
      ...state,
      activePeriod,
      isPeriodActive,
      upsertGrade,
      deleteActivity,
      addActivity,
      updateActivity,
      importGrades,
      upsertSession,
      addStudent,
      removeStudent,
      computeAlerts,
    }}>
      {children}
    </AppContext.Provider>
  );
}
