import { Bell, GraduationCap, LogOut, Shield } from "lucide-react";

export function AdminHeader() {
  return (
    <header className="h-16 bg-[#111C1C] border-b border-white/10 flex items-center px-6 gap-4 flex-shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#0ED9B5] flex items-center justify-center">
          <GraduationCap size={16} className="text-[#111C1C]" />
        </div>
        <div className="hidden sm:block">
          <p className="text-white font-semibold text-sm leading-tight">Colegio San Andrés</p>
          <p className="text-white/50 text-xs">Panel Administrativo</p>
        </div>
      </div>

      <div className="flex-1" />

      <button className="relative text-white/50 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors">
        <Bell size={18} />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#FF6B6B] rounded-full border-2 border-[#111C1C]" />
      </button>

      <div className="flex items-center gap-3 pl-3 border-l border-white/10">
        <div className="w-9 h-9 rounded-full bg-[#0ED9B5] flex items-center justify-center text-[#111C1C] text-sm font-bold">
          MA
        </div>
        <div className="hidden sm:block">
          <p className="text-white text-sm font-medium leading-tight">María Andrade</p>
          <p className="text-white/50 text-xs flex items-center gap-1"><Shield size={10} /> Rectora · Administradora</p>
        </div>
        <button className="text-white/40 hover:text-white p-1.5 rounded transition-colors ml-1">
          <LogOut size={15} />
        </button>
      </div>
    </header>
  );
}
