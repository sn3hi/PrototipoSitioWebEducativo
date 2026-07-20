import { LayoutDashboard, Users, BookOpen, BarChart2, Settings, GraduationCap, LogOut, Bell } from "lucide-react";

type Page = "dashboard" | "students" | "grades" | "courses" | "reports" | "settings";

interface SidebarProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
}

const navItems = [
  { id: "dashboard" as Page, label: "Dashboard", icon: LayoutDashboard },
  { id: "students" as Page, label: "Estudiantes", icon: Users },
  { id: "grades" as Page, label: "Calificaciones", icon: BookOpen },
  { id: "courses" as Page, label: "Cursos", icon: GraduationCap },
  { id: "reports" as Page, label: "Reportes", icon: BarChart2 },
  { id: "settings" as Page, label: "Configuración", icon: Settings },
];

export function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <aside className="w-64 flex-shrink-0 h-screen bg-sidebar flex flex-col">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-sidebar-primary flex items-center justify-center">
            <GraduationCap size={20} className="text-white" />
          </div>
          <div>
            <p className="text-sidebar-foreground font-semibold text-sm leading-tight">EduGrades</p>
            <p className="text-sidebar-foreground/50 text-xs">Sistema Académico</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="text-sidebar-foreground/40 text-xs uppercase tracking-widest px-3 pb-2 pt-1">Menú principal</p>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              activePage === id
                ? "bg-sidebar-primary text-white"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>

      {/* User section */}
      <div className="px-3 py-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-sidebar-accent transition-colors cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-sidebar-primary/30 flex items-center justify-center text-sidebar-primary-foreground text-xs font-semibold">
            MA
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sidebar-foreground text-sm truncate">María Alvarado</p>
            <p className="text-sidebar-foreground/40 text-xs truncate">Coordinadora</p>
          </div>
          <LogOut size={15} className="text-sidebar-foreground/40 flex-shrink-0" />
        </div>
      </div>
    </aside>
  );
}
