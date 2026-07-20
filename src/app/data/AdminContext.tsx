import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import {
  Asignatura, GradoNombre, GradoAsignaturaLink, Docente, EstudianteGradoLink,
  AnioEscolar, HistorialAcademico, ASIGNATURAS_BASE, GRADOS,
} from "./adminTypes";
import { STUDENTS_BY_SECTION } from "./mockData";
import { Seccion } from "./types";

// ── Seed data ─────────────────────────────────────────────────────────────────

const ANIOS_ESCOLARES: AnioEscolar[] = [
  { id: "2023-2024", nombre: "2023-2024", activo: false, inicio: "2023-09-01", fin: "2024-06-30" },
  { id: "2024-2025", nombre: "2024-2025", activo: true,  inicio: "2024-09-01", fin: "2025-06-30" },
];

const DOCENTES_INIT: Docente[] = [
  { id: "doc-01", nombre: "Carlos García",   iniciales: "CG", especialidad: "Matemáticas",  email: "c.garcia@sandres.edu.ec",   asignaturasIds: ["asig-mat"], gradosIds: ["2do BGU","3ro BGU"], color: "bg-emerald-600", activo: true },
  { id: "doc-02", nombre: "Laura Mendoza",   iniciales: "LM", especialidad: "Lengua",        email: "l.mendoza@sandres.edu.ec",  asignaturasIds: ["asig-len"], gradosIds: ["1ro BGU","2do BGU"], color: "bg-violet-500", activo: true },
  { id: "doc-03", nombre: "Roberto Paredes", iniciales: "RP", especialidad: "Ciencias",      email: "r.paredes@sandres.edu.ec",  asignaturasIds: ["asig-cie","asig-qui"], gradosIds: ["3ro BGU"],  color: "bg-amber-500", activo: true },
  { id: "doc-04", nombre: "Ana Torres",      iniciales: "AT", especialidad: "Historia",      email: "a.torres@sandres.edu.ec",   asignaturasIds: ["asig-his"], gradosIds: ["1ro BGU","2do BGU","3ro BGU"], color: "bg-rose-500", activo: true },
  { id: "doc-05", nombre: "Mark Ellis",      iniciales: "ME", especialidad: "Inglés",        email: "m.ellis@sandres.edu.ec",    asignaturasIds: ["asig-ing"], gradosIds: GRADOS, color: "bg-indigo-500", activo: true },
  { id: "doc-06", nombre: "Patricia Solís",  iniciales: "PS", especialidad: "Ed. Física",    email: "p.solis@sandres.edu.ec",    asignaturasIds: ["asig-efi"], gradosIds: GRADOS, color: "bg-orange-500", activo: false },
];

// Which asignaturas each grado has
const LINKS_INIT: GradoAsignaturaLink[] = [
  ...["8vo EGB","9no EGB","10mo EGB"].flatMap(g =>
    ["asig-mat","asig-len","asig-cie","asig-his","asig-ing","asig-efi","asig-art"].map(a =>
      ({ gradoNombre: g as GradoNombre, asignaturaId: a, horasSemanales: 4 })
    )
  ),
  ...["1ro BGU","2do BGU","3ro BGU"].flatMap(g =>
    ["asig-mat","asig-len","asig-cie","asig-his","asig-ing","asig-qui","asig-efi","asig-art"].map(a =>
      ({ gradoNombre: g as GradoNombre, asignaturaId: a, horasSemanales: a === "asig-mat" ? 5 : 4 })
    )
  ),
];

// Map existing demo students to "3ro BGU" = "3ro A/B" sections
const STUDENT_LINKS_INIT: EstudianteGradoLink[] = Object.entries(STUDENTS_BY_SECTION).flatMap(([sec, sts]) =>
  sts.map(s => ({
    estudianteId: s.id,
    gradoNombre: (sec.startsWith("3ro") ? "3ro BGU" : "2do BGU") as GradoNombre,
    seccion: sec.endsWith("A") ? "A" : "B",
    anioEscolar: "2024-2025",
  }))
);

// Seed historical records (closed year)
const HISTORIAL_INIT: HistorialAcademico[] = Object.values(STUDENTS_BY_SECTION).flat().flatMap(st =>
  ["asig-mat","asig-len","asig-cie","asig-his"].map(asigId => ({
    estudianteId: st.id,
    asignaturaId: asigId,
    gradoNombre: "2do BGU" as GradoNombre,
    anioEscolar: "2023-2024",
    periodoId: "2024-A",
    promedio: Math.round((Math.random() * 2 + 3) * 100) / 100, // 3.0–5.0
  }))
);

// ── Context types ─────────────────────────────────────────────────────────────

interface AdminState {
  asignaturas: Asignatura[];
  gradoLinks: GradoAsignaturaLink[];
  docentes: Docente[];
  studentLinks: EstudianteGradoLink[];
  aniosEscolares: AnioEscolar[];
  historial: HistorialAcademico[];
}

interface AdminContextType extends AdminState {
  // Grado ↔ Asignatura
  linkAsignaturaGrado: (grado: GradoNombre, asignaturaId: string, horas: number) => void;
  unlinkAsignaturaGrado: (grado: GradoNombre, asignaturaId: string) => void;
  // Docentes
  addDocente: (d: Omit<Docente, "id">) => void;
  updateDocente: (id: string, patch: Partial<Omit<Docente, "id">>) => void;
  toggleDocenteActivo: (id: string) => void;
  // Students ↔ Grado
  assignStudentToGrado: (estudianteId: string, grado: GradoNombre, seccion: string, anio: string) => void;
  removeStudentFromGrado: (estudianteId: string, anio: string) => void;
  // History
  addHistorialEntry: (entry: HistorialAcademico) => void;
  // Year
  setAnioActivo: (anioId: string) => void;
  anioActivo: AnioEscolar;
}

const AdminContext = createContext<AdminContextType | null>(null);

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used within AdminProvider");
  return ctx;
}

let _adminCounter = 90000;
const uid = () => `adm-${++_adminCounter}`;

export function AdminProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AdminState>({
    asignaturas: ASIGNATURAS_BASE,
    gradoLinks: LINKS_INIT,
    docentes: DOCENTES_INIT,
    studentLinks: STUDENT_LINKS_INIT,
    aniosEscolares: ANIOS_ESCOLARES,
    historial: HISTORIAL_INIT,
  });

  const anioActivo = state.aniosEscolares.find(a => a.activo) ?? state.aniosEscolares[state.aniosEscolares.length - 1];

  const linkAsignaturaGrado = useCallback((grado: GradoNombre, asignaturaId: string, horas: number) => {
    setState(prev => {
      const exists = prev.gradoLinks.some(l => l.gradoNombre === grado && l.asignaturaId === asignaturaId);
      if (exists) return prev;
      return { ...prev, gradoLinks: [...prev.gradoLinks, { gradoNombre: grado, asignaturaId, horasSemanales: horas }] };
    });
  }, []);

  const unlinkAsignaturaGrado = useCallback((grado: GradoNombre, asignaturaId: string) => {
    setState(prev => ({
      ...prev,
      gradoLinks: prev.gradoLinks.filter(l => !(l.gradoNombre === grado && l.asignaturaId === asignaturaId)),
    }));
  }, []);

  const addDocente = useCallback((d: Omit<Docente, "id">) => {
    setState(prev => ({ ...prev, docentes: [...prev.docentes, { ...d, id: uid() }] }));
  }, []);

  const updateDocente = useCallback((id: string, patch: Partial<Omit<Docente, "id">>) => {
    setState(prev => ({
      ...prev,
      docentes: prev.docentes.map(d => d.id === id ? { ...d, ...patch } : d),
    }));
  }, []);

  const toggleDocenteActivo = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      docentes: prev.docentes.map(d => d.id === id ? { ...d, activo: !d.activo } : d),
    }));
  }, []);

  const assignStudentToGrado = useCallback((estudianteId: string, grado: GradoNombre, seccion: string, anio: string) => {
    setState(prev => {
      const filtered = prev.studentLinks.filter(l => !(l.estudianteId === estudianteId && l.anioEscolar === anio));
      return { ...prev, studentLinks: [...filtered, { estudianteId, gradoNombre: grado, seccion, anioEscolar: anio }] };
    });
  }, []);

  const removeStudentFromGrado = useCallback((estudianteId: string, anio: string) => {
    setState(prev => ({
      ...prev,
      studentLinks: prev.studentLinks.filter(l => !(l.estudianteId === estudianteId && l.anioEscolar === anio)),
    }));
  }, []);

  const addHistorialEntry = useCallback((entry: HistorialAcademico) => {
    setState(prev => ({ ...prev, historial: [...prev.historial, entry] }));
  }, []);

  const setAnioActivo = useCallback((anioId: string) => {
    setState(prev => ({
      ...prev,
      aniosEscolares: prev.aniosEscolares.map(a => ({ ...a, activo: a.id === anioId })),
    }));
  }, []);

  return (
    <AdminContext.Provider value={{
      ...state,
      anioActivo,
      linkAsignaturaGrado,
      unlinkAsignaturaGrado,
      addDocente,
      updateDocente,
      toggleDocenteActivo,
      assignStudentToGrado,
      removeStudentFromGrado,
      addHistorialEntry,
      setAnioActivo,
    }}>
      {children}
    </AdminContext.Provider>
  );
}
