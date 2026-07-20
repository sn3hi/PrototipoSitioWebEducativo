import { useState } from "react";
import { useAdmin } from "../../data/AdminContext";
import { useApp } from "../../data/AppContext";
import { GRADOS, GradoNombre, SECCIONES_GRADO } from "../../data/adminTypes";
import { weightedAvg, gradeColor } from "../../data/types";
import { Search, UserPlus, X, Check, ChevronDown, Filter } from "lucide-react";

export function AdminEstudiantes() {
  const { studentLinks, assignStudentToGrado, removeStudentFromGrado, anioActivo } = useAdmin();
  const { students, activities, grades } = useApp();

  const [filterGrado, setFilterGrado] = useState<GradoNombre | "todos">("todos");
  const [filterSeccion, setFilterSeccion] = useState<string>("todas");
  const [search, setSearch] = useState("");
  const [reassignId, setReassignId] = useState<string | null>(null);
  const [targetGrado, setTargetGrado] = useState<GradoNombre>(GRADOS[4]);
  const [targetSec, setTargetSec] = useState("A");
  const [savedId, setSavedId] = useState<string | null>(null);

  const allStudents = Object.values(students).flat();
  const anio = anioActivo.id;

  function linkOf(studentId: string) {
    return studentLinks.find(l => l.estudianteId === studentId && l.anioEscolar === anio);
  }

  const filtered = allStudents.filter(st => {
    const link = linkOf(st.id);
    const gMatch = filterGrado === "todos" || link?.gradoNombre === filterGrado;
    const sMatch = filterSeccion === "todas" || link?.seccion === filterSeccion;
    const q = search.toLowerCase();
    const nameMatch = !q || st.nombre.toLowerCase().includes(q) || st.id.toLowerCase().includes(q);
    return gMatch && sMatch && nameMatch;
  });

  function handleAssign(studentId: string) {
    assignStudentToGrado(studentId, targetGrado, targetSec, anio);
    setSavedId(studentId);
    setReassignId(null);
    setTimeout(() => setSavedId(null), 1800);
  }

  // Count by grado
  const countByGrado = GRADOS.reduce((acc, g) => {
    acc[g] = studentLinks.filter(l => l.gradoNombre === g && l.anioEscolar === anio).length;
    return acc;
  }, {} as Record<GradoNombre, number>);

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-foreground text-xl font-semibold">Estudiantes por grado</h1>
          <p className="text-muted-foreground text-sm">Asigna o reasigna estudiantes a un grado académico · {anioActivo.nombre}</p>
        </div>
      </div>

      {/* Grado chips with counts */}
      <div className="grid grid-cols-6 gap-3">
        {GRADOS.map(g => (
          <button key={g} onClick={() => { setFilterGrado(g); setFilterSeccion("todas"); }}
            className={`rounded-xl p-3 text-center border-2 transition-all ${filterGrado === g ? "bg-[#0ED9B5] border-[#0ED9B5] text-[#111C1C]" : "bg-card border-border text-foreground hover:border-[#34A6AA]/40"}`}>
            <p className="text-xl font-bold">{countByGrado[g] ?? 0}</p>
            <p className="text-xs font-medium mt-0.5 leading-tight">{g}</p>
          </button>
        ))}
      </div>

      {/* Filters bar */}
      <div className="bg-card rounded-xl border border-border shadow-sm px-4 py-3 flex flex-wrap items-center gap-3">
        <Filter size={14} className="text-muted-foreground" />
        <div className="flex gap-1">
          <button onClick={() => { setFilterGrado("todos"); setFilterSeccion("todas"); }}
            className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${filterGrado==="todos"?"bg-[#0ED9B5] text-[#111C1C] font-medium":"bg-muted text-muted-foreground hover:bg-accent"}`}>
            Todos
          </button>
          {GRADOS.map(g => (
            <button key={g} onClick={() => { setFilterGrado(g); setFilterSeccion("todas"); }}
              className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${filterGrado===g?"bg-[#0ED9B5] text-[#111C1C] font-medium":"bg-muted text-muted-foreground hover:bg-accent"}`}>
              {g.replace(" EGB","").replace(" BGU","")}
            </button>
          ))}
        </div>
        {filterGrado !== "todos" && (
          <>
            <div className="w-px h-5 bg-border" />
            {["todas", ...SECCIONES_GRADO[filterGrado]].map(s => (
              <button key={s} onClick={() => setFilterSeccion(s)}
                className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${filterSeccion===s?"bg-foreground text-background font-medium":"bg-muted text-muted-foreground hover:bg-accent"}`}>
                {s === "todas" ? "Todas las secciones" : `Sección ${s}`}
              </button>
            ))}
          </>
        )}
        <div className="ml-auto relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar estudiante…"
            className="pl-7 pr-3 py-1.5 rounded-lg border border-border text-xs focus:outline-none focus:ring-2 focus:ring-[#0ED9B5] bg-background w-48" />
        </div>
      </div>

      {/* Reassign modal */}
      {reassignId && (() => {
        const st = allStudents.find(s => s.id === reassignId)!;
        const current = linkOf(reassignId);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4">
            <div className="bg-card rounded-2xl border border-border shadow-2xl w-full max-w-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-foreground font-semibold">Asignar a grado</h3>
                <button onClick={() => setReassignId(null)} className="text-muted-foreground hover:text-foreground p-1 rounded"><X size={16} /></button>
              </div>
              <div className="flex items-center gap-3 mb-4 p-3 bg-[#E6F7F5] rounded-xl">
                <div className={`w-9 h-9 rounded-full ${st.color} flex items-center justify-center text-white font-bold text-sm`}>{st.iniciales}</div>
                <div>
                  <p className="text-foreground font-medium text-sm">{st.nombre}</p>
                  {current ? <p className="text-muted-foreground text-xs">Actualmente: {current.gradoNombre} · Sec. {current.seccion}</p> : <p className="text-muted-foreground text-xs">Sin grado asignado</p>}
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Grado</label>
                  <select value={targetGrado} onChange={e => { setTargetGrado(e.target.value as GradoNombre); setTargetSec("A"); }}
                    className="w-full px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#0ED9B5] bg-background">
                    {GRADOS.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Sección</label>
                  <div className="flex gap-2">
                    {SECCIONES_GRADO[targetGrado].map(s => (
                      <button key={s} onClick={() => setTargetSec(s)}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${targetSec===s?"bg-[#0ED9B5] text-[#111C1C]":"bg-muted text-muted-foreground hover:bg-accent"}`}>
                        Sección {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mt-5">
                <button onClick={() => setReassignId(null)} className="flex-1 border border-border text-muted-foreground rounded-lg py-2 text-sm hover:bg-muted">Cancelar</button>
                <button onClick={() => handleAssign(reassignId)} className="flex-1 bg-[#0ED9B5] text-[#111C1C] rounded-lg py-2 text-sm font-medium hover:bg-[#0ac9a7]">Confirmar</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Student table */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border bg-muted/30 flex items-center justify-between">
          <p className="text-foreground font-medium text-sm">{filtered.length} estudiantes</p>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/20 text-muted-foreground text-xs">
              <th className="text-left px-5 py-2.5 font-medium">#</th>
              <th className="text-left px-5 py-2.5 font-medium">Estudiante</th>
              <th className="text-center px-3 py-2.5 font-medium">Grado asignado</th>
              <th className="text-center px-3 py-2.5 font-medium">Sección</th>
              <th className="text-center px-3 py-2.5 font-medium">Promedio</th>
              <th className="text-center px-3 py-2.5 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((st, idx) => {
              const link = linkOf(st.id);
              const secActs = activities.filter(a => a.seccion === st.seccion);
              const avg = weightedAvg(grades, secActs, st.id);
              const isSaved = savedId === st.id;
              return (
                <tr key={st.id} className={`border-b border-border last:border-0 ${idx%2===0?"":"bg-muted/10"}`}>
                  <td className="px-5 py-2.5 text-muted-foreground text-xs">{idx+1}</td>
                  <td className="px-5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-full ${st.color} flex items-center justify-center text-white text-xs font-semibold flex-shrink-0`}>{st.iniciales}</div>
                      <div>
                        <p className="text-foreground font-medium">{st.nombre}</p>
                        <p className="text-muted-foreground text-xs font-mono">{st.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    {link ? (
                      <span className="text-xs font-medium bg-[#E6F7F5] text-[#34A6AA] border border-[#0ED9B5]/20 px-2 py-1 rounded-lg">{link.gradoNombre}</span>
                    ) : (
                      <span className="text-xs text-amber-600 bg-amber-50 border border-amber-200 px-2 py-1 rounded-lg">Sin asignar</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-center text-muted-foreground text-sm font-medium">
                    {link?.seccion ?? "—"}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={`text-sm font-bold border rounded-lg px-2 py-0.5 ${gradeColor(avg)}`}>{avg?.toFixed(2) ?? "—"}</span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center justify-center gap-1">
                      <button onClick={() => { setReassignId(st.id); if (link) { setTargetGrado(link.gradoNombre); setTargetSec(link.seccion); } }}
                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${isSaved ? "bg-emerald-600 text-white" : "bg-[#E6F7F5] text-[#34A6AA] hover:bg-[#D0F0EC]"}`}>
                        {isSaved ? <><Check size={11} /> Asignado</> : <><UserPlus size={11} /> {link ? "Reasignar" : "Asignar"}</>}
                      </button>
                      {link && (
                        <button onClick={() => removeStudentFromGrado(st.id, anio)}
                          className="text-muted-foreground hover:text-[#FF6B6B] p-1.5 rounded-lg hover:bg-red-50 transition-colors">
                          <X size={13} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-muted-foreground">No se encontraron estudiantes.</td></tr>
            )}
          </tbody>
        </table>
        <div className="px-5 py-3 border-t border-border bg-muted/20 flex justify-between text-xs text-muted-foreground">
          <span>Mostrando {filtered.length} de {allStudents.length} estudiantes</span>
          <span>{studentLinks.filter(l => l.anioEscolar === anio).length} con grado asignado · {anioActivo.nombre}</span>
        </div>
      </div>
    </div>
  );
}
