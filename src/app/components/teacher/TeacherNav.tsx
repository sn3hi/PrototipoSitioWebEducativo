import { LayoutDashboard, BookOpen, CalendarCheck, Users, BarChart2, ClipboardList, MonitorDot } from "lucide-react";

export type TeacherPage = "panel" | "calificaciones" | "asistencia" | "estudiantes" | "reportes" | "bitacora";

interface TeacherNavProps {
  active: TeacherPage;
  onChange: (p: TeacherPage) => void;
}

const tabs: { id: TeacherPage; label: string; icon: React.ElementType }[] = [
  { id: "panel",          label: "Panel",          icon: MonitorDot },
  { id: "calificaciones", label: "Calificaciones", icon: BookOpen },
  { id: "asistencia",     label: "Asistencia",     icon: CalendarCheck },
  { id: "estudiantes",    label: "Estudiantes",    icon: Users },
  { id: "reportes",       label: "Reportes",       icon: BarChart2 },
  { id: "bitacora",       label: "Bitácora",       icon: ClipboardList },
];

export function TeacherNav({ active, onChange }: TeacherNavProps) {
  return (
    <nav className="bg-card border-b border-border px-6 flex gap-1 overflow-x-auto">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={`flex items-center gap-2 px-4 py-3.5 text-sm border-b-2 transition-colors -mb-px whitespace-nowrap ${
            active === id
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
          }`}
        >
          <Icon size={15} />
          {label}
        </button>
      ))}
    </nav>
  );
}
