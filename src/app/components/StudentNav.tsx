import { LayoutDashboard, BookOpen, BarChart2, User, CalendarCheck } from "lucide-react";

export type StudentPage = "resumen" | "asignaturas" | "historial" | "asistencia" | "perfil";

interface StudentNavProps {
  active: StudentPage;
  onChange: (p: StudentPage) => void;
}

const tabs: { id: StudentPage; label: string; icon: React.ElementType }[] = [
  { id: "resumen", label: "Resumen", icon: LayoutDashboard },
  { id: "asignaturas", label: "Mis Asignaturas", icon: BookOpen },
  { id: "historial", label: "Historial", icon: BarChart2 },
  { id: "asistencia", label: "Asistencia", icon: CalendarCheck },
  { id: "perfil", label: "Perfil", icon: User },
];

export function StudentNav({ active, onChange }: StudentNavProps) {
  return (
    <nav className="bg-card border-b border-border px-6 flex gap-1">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={`flex items-center gap-2 px-4 py-3.5 text-sm border-b-2 transition-colors -mb-px ${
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
