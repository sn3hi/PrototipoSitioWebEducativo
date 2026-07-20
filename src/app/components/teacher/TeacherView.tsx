import { useState } from "react";
import { TeacherHeader } from "./TeacherHeader";
import { TeacherNav, TeacherPage } from "./TeacherNav";
import { TeacherPanel } from "./TeacherPanel";
import { TeacherGrades } from "./TeacherGrades";
import { TeacherAttendance } from "./TeacherAttendance";
import { TeacherStudents } from "./TeacherStudents";
import { TeacherReportes } from "./TeacherReportes";
import { TeacherAuditLog } from "./TeacherAuditLog";

interface TeacherViewProps {
  onSwitchRole: () => void;
}

export function TeacherView({ onSwitchRole }: TeacherViewProps) {
  const [page, setPage] = useState<TeacherPage>("panel");

  function renderPage() {
    switch (page) {
      case "panel":          return <TeacherPanel />;
      case "calificaciones": return <TeacherGrades />;
      case "asistencia":     return <TeacherAttendance />;
      case "estudiantes":    return <TeacherStudents />;
      case "reportes":       return <TeacherReportes />;
      case "bitacora":       return <TeacherAuditLog />;
    }
  }

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      <TeacherHeader onSwitchRole={onSwitchRole} />
      <TeacherNav active={page} onChange={setPage} />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-6 py-6">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}
