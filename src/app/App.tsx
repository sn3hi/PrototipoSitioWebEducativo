import { useState } from "react";
import { GraduationCap, BookOpen, Shield } from "lucide-react";
import { AppProvider } from "./data/AppContext";
import { AdminProvider } from "./data/AdminContext";
import { StudentHeader } from "./components/StudentHeader";
import { StudentNav, StudentPage } from "./components/StudentNav";
import { StudentResumen } from "./components/StudentResumen";
import { StudentMaterias } from "./components/StudentMaterias";
import { StudentHistorial } from "./components/StudentHistorial";
import { StudentAsistencia } from "./components/StudentAsistencia";
import { StudentPerfil } from "./components/StudentPerfil";
import { TeacherView } from "./components/teacher/TeacherView";
import { AdminView } from "./components/admin/AdminView";

type Role = "student" | "teacher" | "admin";

function RoleSwitcher({ role, onSwitch }: { role: Role; onSwitch: (r: Role) => void }) {
  return (
    <div className="fixed bottom-6 right-6 z-40">
      <div className="bg-card border border-border rounded-2xl shadow-xl p-1.5 flex gap-1">
        <button
          onClick={() => onSwitch("student")}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
            role === "student" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-muted"
          }`}
        >
          <GraduationCap size={14} /> Estudiante
        </button>
        <button
          onClick={() => onSwitch("teacher")}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
            role === "teacher" ? "bg-emerald-600 text-white shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-muted"
          }`}
        >
          <BookOpen size={14} /> Docente
        </button>
        <button
          onClick={() => onSwitch("admin")}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
            role === "admin" ? "bg-[#111C1C] text-[#0ED9B5] shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-muted"
          }`}
        >
          <Shield size={14} /> Admin
        </button>
      </div>
    </div>
  );
}

function StudentView() {
  const [page, setPage] = useState<StudentPage>("resumen");

  function renderPage() {
    switch (page) {
      case "resumen":     return <StudentResumen />;
      case "asignaturas": return <StudentMaterias />;
      case "historial":   return <StudentHistorial />;
      case "asistencia":  return <StudentAsistencia />;
      case "perfil":      return <StudentPerfil />;
    }
  }

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      <StudentHeader />
      <StudentNav active={page} onChange={setPage} />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-6 py-6">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  /* MARKER-MAKE-KIT-INVOKED */
  const [role, setRole] = useState<Role>("admin");

  return (
    <AppProvider>
      <AdminProvider>
        {role === "student"  && <StudentView />}
        {role === "teacher"  && <TeacherView onSwitchRole={() => setRole("student")} />}
        {role === "admin"    && <AdminView />}
        <RoleSwitcher role={role} onSwitch={setRole} />
      </AdminProvider>
    </AppProvider>
  );
}
