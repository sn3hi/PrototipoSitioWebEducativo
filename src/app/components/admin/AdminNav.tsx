import { LayoutDashboard, BookOpen, Users, UserCog, History, Settings } from "lucide-react";

export type AdminPage = "overview" | "grados" | "estudiantes" | "docentes" | "historial" | "configuracion";

interface AdminNavProps {
  active: AdminPage;
  onChange: (p: AdminPage) => void;
}

const tabs: { id: AdminPage; label: string; icon: React.ElementType }[] = [
  { id: "overview",       label: "Resumen",       icon: LayoutDashboard },
  { id: "grados",         label: "Grados",        icon: BookOpen },
  { id: "estudiantes",    label: "Estudiantes",   icon: Users },
  { id: "docentes",       label: "Docentes",      icon: UserCog },
  { id: "historial",      label: "Historial",     icon: History },
  { id: "configuracion",  label: "Configuración", icon: Settings },
];

export function AdminNav({ active, onChange }: AdminNavProps) {
  return (
    <nav className="bg-[#111C1C] border-b border-white/10 px-6 flex gap-1 overflow-x-auto">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={`flex items-center gap-2 px-4 py-3.5 text-sm border-b-2 transition-colors -mb-px whitespace-nowrap ${
            active === id
              ? "border-[#0ED9B5] text-[#0ED9B5]"
              : "border-transparent text-white/50 hover:text-white hover:border-white/20"
          }`}
        >
          <Icon size={15} />
          {label}
        </button>
      ))}
    </nav>
  );
}
