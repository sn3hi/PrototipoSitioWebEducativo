import { Bell, GraduationCap, LogOut, ChevronDown } from "lucide-react";

interface TeacherHeaderProps {
  onSwitchRole: () => void;
}

export function TeacherHeader({ onSwitchRole }: TeacherHeaderProps) {
  return (
    <header className="h-16 bg-card border-b border-border flex items-center px-6 gap-4 flex-shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <GraduationCap size={16} className="text-primary-foreground" />
        </div>
        <div className="hidden sm:block">
          <p className="text-foreground font-semibold text-sm leading-tight">Colegio San Andrés</p>
          <p className="text-muted-foreground text-xs">Portal Docente</p>
        </div>
      </div>

      <div className="flex-1" />

      <button
        onClick={onSwitchRole}
        className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground border border-border rounded-lg px-3 py-1.5 hover:bg-muted transition-colors"
      >
        Ver como estudiante <ChevronDown size={12} />
      </button>

      <button className="relative text-muted-foreground hover:text-foreground p-2 rounded-lg hover:bg-muted transition-colors">
        <Bell size={18} />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-card" />
      </button>

      <div className="flex items-center gap-3 pl-3 border-l border-border">
        <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white text-sm font-semibold">
          CG
        </div>
        <div className="hidden sm:block">
          <p className="text-foreground text-sm font-medium leading-tight">Prof. Carlos García</p>
          <p className="text-muted-foreground text-xs">Docente · Matemáticas</p>
        </div>
        <button className="text-muted-foreground hover:text-foreground p-1.5 rounded transition-colors ml-1">
          <LogOut size={15} />
        </button>
      </div>
    </header>
  );
}
