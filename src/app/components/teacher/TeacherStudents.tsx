import { useState } from "react";
import { UserPlus, Trash2, Search, Users, Check, X } from "lucide-react";
import { useApp } from "../../data/AppContext";
import { SECCIONES, Seccion, weightedAvg, gradeColor } from "../../data/types";

export function TeacherStudents() {
  const { students, activities, grades, sessions, addStudent, removeStudent } = useApp();
  const [seccion, setSeccion] = useState<Seccion>("3ro A");
  const [nombre, setNombre] = useState("");
  const [search, setSearch] = useState("");
  const [added, setAdded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const secStudents = students[seccion];
  const secActs = activities.filter(a => a.seccion === seccion);
  const secSessions = sessions.filter(s => s.seccion === seccion);
  const filtered = secStudents.filter(s => s.nombre.toLowerCase().includes(search.toLowerCase()));

  function handleAdd() {
    if (!nombre.trim()) return;
    addStudent(nombre.trim(), seccion);
    setNombre("");
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  function handleDelete(id: string) {
    if (confirmDelete === id) {
      removeStudent(id, seccion);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete(null), 3000);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-foreground">Estudiantes</h1>
          <p className="text-muted-foreground text-sm">Matemáticas · Gestión de estudiantes por sección (RF-14)</p>
        </div>
        <div className="flex gap-1">
          {SECCIONES.map(s => (
            <button key={s} onClick={() => { setSeccion(s); setSearch(""); setConfirmDelete(null); }}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${seccion===s?"bg-[#0ED9B5] text-[#111C1C] font-medium":"bg-muted text-muted-foreground hover:bg-accent"}`}>{s}</button>
          ))}
        </div>
      </div>

      {/* Add student */}
      <div className="bg-card rounded-xl border border-border shadow-sm p-4">
        <h3 className="text-foreground text-sm mb-3 flex items-center gap-2"><UserPlus size={15} className="text-[#34A6AA]" /> Agregar estudiante a {seccion}</h3>
        <div className="flex gap-2">
          <input value={nombre} onChange={e => setNombre(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleAdd()}
            placeholder="Nombre completo del estudiante…"
            className="flex-1 px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#0ED9B5] bg-background" />
          <button onClick={handleAdd} disabled={!nombre.trim()}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${added?"bg-emerald-600 text-white":"bg-[#0ED9B5] text-[#111C1C] hover:bg-[#0ac9a7]"} disabled:opacity-40`}>
            {added ? <><Check size={14} /> Agregado</> : <><UserPlus size={14} /> Agregar</>}
          </button>
        </div>
      </div>

      {/* Search + list */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border bg-muted/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users size={15} className="text-[#34A6AA]" />
            <h3 className="text-foreground">{seccion} · {secStudents.length} estudiantes</h3>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Buscar…" className="pl-8 pr-3 py-1.5 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#0ED9B5] bg-background w-44" />
          </div>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/20 text-muted-foreground text-xs">
              <th className="text-left px-5 py-2.5 font-medium">#</th>
              <th className="text-left px-5 py-2.5 font-medium">Estudiante</th>
              <th className="text-center px-3 py-2.5 font-medium">Promedio</th>
              <th className="text-center px-3 py-2.5 font-medium">Inasistencias</th>
              <th className="text-center px-3 py-2.5 font-medium">ID</th>
              <th className="w-16 px-3 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((st, idx) => {
              const avg = weightedAvg(grades, secActs, st.id);
              const absences = secSessions.filter(s => s.ausentes.includes(st.id)).length;
              const pct = secSessions.length ? Math.round(absences / secSessions.length * 100) : 0;
              const isConfirming = confirmDelete === st.id;
              return (
                <tr key={st.id} className={`border-b border-border last:border-0 ${idx%2===0?"":"bg-muted/10"}`}>
                  <td className="px-5 py-2.5 text-muted-foreground text-xs">{idx+1}</td>
                  <td className="px-5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-full ${st.color} flex items-center justify-center text-white text-xs font-semibold flex-shrink-0`}>{st.iniciales}</div>
                      <span className="text-foreground font-medium">{st.nombre}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={`text-sm font-bold border rounded-lg px-2 py-0.5 ${gradeColor(avg)}`}>{avg?.toFixed(2) ?? "—"}</span>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={`text-sm font-semibold ${pct > 20 ? "text-[#FF6B6B]" : absences > 0 ? "text-amber-600" : "text-muted-foreground"}`}>
                      {absences} {pct > 0 ? `(${pct}%)` : ""}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-center text-xs text-muted-foreground font-mono">{st.id}</td>
                  <td className="px-3 py-2.5 text-center">
                    <button onClick={() => handleDelete(st.id)}
                      className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-colors ${isConfirming ? "bg-[#FF6B6B] text-white" : "text-muted-foreground hover:text-[#FF6B6B] hover:bg-red-50"}`}>
                      {isConfirming ? <><X size={11} /> Confirmar</> : <Trash2 size={13} />}
                    </button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-8 text-center text-muted-foreground text-sm">No se encontraron estudiantes.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
