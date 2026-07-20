import { useState } from "react";
import { useAdmin } from "../../data/AdminContext";
import { useApp } from "../../data/AppContext";
import { GRADOS, GradoNombre } from "../../data/adminTypes";
import { weightedAvg, gradeColor, Bimestre } from "../../data/types";
import { History, ChevronDown, ChevronUp, Lock, BookOpen } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export function AdminHistorial() {
  const { aniosEscolares, anioActivo, historial, asignaturas, setAnioActivo, studentLinks } = useAdmin();
  const { students, activities, grades } = useApp();
  const [anioFiltro, setAnioFiltro] = useState(anioActivo.id);
  const [gradoFiltro, setGradoFiltro] = useState<GradoNombre | "todos">("todos");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const allStudents = Object.values(students).flat();
  const anio = aniosEscolares.find(a => a.id === anioFiltro)!;
  const isClosed = !anio?.activo;

  // For active year: derive from live grades
  // For closed years: use historial
  function getStudentHistory(studentId: string, anioId: string) {
    if (anioId === anioActivo.id) {
      // Live data
      const secActs = activities.filter(a => a.seccion === allStudents.find(s => s.id === studentId)?.seccion);
      return ([1,2,3,4] as Bimestre[]).map(b => ({
        bimestre: b,
        promedio: weightedAvg(grades, secActs.filter(a => a.bimestre === b), studentId),
        asignaturaId: "asig-mat",
      }));
    } else {
      return historial.filter(h => h.estudianteId === studentId && h.anioEscolar === anioId);
    }
  }

  function getOverallForYear(studentId: string, anioId: string): number | null {
    if (anioId === anioActivo.id) {
      const sec = allStudents.find(s => s.id === studentId)?.seccion;
      const secActs = activities.filter(a => a.seccion === sec);
      return weightedAvg(grades, secActs, studentId);
    }
    const recs = historial.filter(h => h.estudianteId === studentId && h.anioEscolar === anioId);
    if (!recs.length) return null;
    const valid = recs.map(r => r.promedio).filter(Boolean) as number[];
    return valid.length ? Math.round(valid.reduce((a, b) => a + b, 0) / valid.length * 100) / 100 : null;
  }

  const anioId = anioFiltro;

  // Filter students by grado for the selected year
  const studentsForAnio = anioId === anioActivo.id
    ? allStudents
    : allStudents.filter(s => studentLinks.some(l => l.estudianteId === s.id && l.anioEscolar === anioId));
  const filteredStudents = studentsForAnio.filter(s =>
    gradoFiltro === "todos" || studentLinks.find(l => l.estudianteId === s.id && l.anioEscolar === anioId)?.gradoNombre === gradoFiltro
  ).slice(0, 60); // cap for perf

  // Trend chart — average per period across all students (active year only)
  const trendData = ([1,2,3,4] as Bimestre[]).map(b => {
    const avgs = allStudents.map(s => {
      const sec = s.seccion;
      return weightedAvg(grades, activities.filter(a => a.seccion === sec && a.bimestre === b), s.id);
    }).filter(Boolean) as number[];
    return { periodo: `B${b}`, promedio: avgs.length ? Math.round(avgs.reduce((a, b) => a + b, 0) / avgs.length * 100) / 100 : null };
  });

  // Grade distribution for year
  const distForYear = filteredStudents
    .map(s => getOverallForYear(s.id, anioId))
    .filter(Boolean) as number[];

  const dist = [
    { label: "0–1.9", count: distForYear.filter(a => a < 2).length, color: "#FF6B6B" },
    { label: "2–2.9", count: distForYear.filter(a => a >= 2 && a < 3).length, color: "#f59e0b" },
    { label: "3–3.9", count: distForYear.filter(a => a >= 3 && a < 4).length, color: "#34A6AA" },
    { label: "4–5.0", count: distForYear.filter(a => a >= 4).length, color: "#0ED9B5" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-foreground text-xl font-semibold flex items-center gap-2">
            <History size={20} className="text-[#34A6AA]" /> Historial académico
          </h1>
          <p className="text-muted-foreground text-sm">Calificaciones por período y año escolar · Períodos cerrados son de solo lectura</p>
        </div>
      </div>

      {/* Year selector */}
      <div className="bg-card rounded-xl border border-border shadow-sm p-4 flex flex-wrap items-center gap-3">
        <span className="text-muted-foreground text-sm">Año escolar:</span>
        <div className="flex gap-2">
          {aniosEscolares.map(a => (
            <button key={a.id} onClick={() => setAnioFiltro(a.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors font-medium ${anioFiltro===a.id ? "bg-[#0ED9B5] text-[#111C1C]" : "bg-muted text-muted-foreground hover:bg-accent"}`}>
              {!a.activo && <Lock size={10} />}
              {a.nombre}
              {a.activo && <span className="text-[10px] opacity-70">· Activo</span>}
            </button>
          ))}
        </div>
        {isClosed && (
          <span className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
            <Lock size={11} /> Año cerrado — datos históricos, solo lectura
          </span>
        )}
        <div className="flex gap-1 ml-auto">
          <button onClick={() => setGradoFiltro("todos")}
            className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${gradoFiltro==="todos"?"bg-foreground text-background font-medium":"bg-muted text-muted-foreground hover:bg-accent"}`}>
            Todos
          </button>
          {GRADOS.map(g => (
            <button key={g} onClick={() => setGradoFiltro(g)}
              className={`px-2.5 py-1 rounded-lg text-xs transition-colors ${gradoFiltro===g?"bg-foreground text-background font-medium":"bg-muted text-muted-foreground hover:bg-accent"}`}>
              {g.replace(" EGB","").replace(" BGU","")}
            </button>
          ))}
        </div>
      </div>

      {/* Trend chart (only active year has bimestre data) */}
      {!isClosed && (
        <div className="grid grid-cols-4 gap-4">
          <div className="col-span-3 bg-card rounded-xl border border-border shadow-sm p-5">
            <h3 className="text-foreground mb-1">Evolución institucional por bimestre</h3>
            <p className="text-muted-foreground text-xs mb-3">Promedio de todos los estudiantes · {anio?.nombre}</p>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
                <XAxis dataKey="periodo" tick={{ fontSize: 12, fill: "#4a6363" }} axisLine={false} tickLine={false} />
                <YAxis domain={[0,5]} tick={{ fontSize: 12, fill: "#4a6363" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="promedio" stroke="#0ED9B5" strokeWidth={2.5} dot={{ r: 5, fill: "#0ED9B5" }} name="Promedio institucional" connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-card rounded-xl border border-border shadow-sm p-5">
            <h3 className="text-foreground mb-3 text-sm">Distribución</h3>
            <div className="space-y-2">
              {dist.map(d => (
                <div key={d.label}>
                  <div className="flex justify-between text-xs mb-0.5">
                    <span className="text-muted-foreground">{d.label}</span>
                    <span className="font-semibold text-foreground">{d.count}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${distForYear.length ? (d.count/distForYear.length)*100 : 0}%`, background: d.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Student records table */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-3.5 border-b border-border bg-muted/30">
          <BookOpen size={15} className="text-[#34A6AA]" />
          <h3 className="text-foreground">Registros por estudiante · {anio?.nombre}</h3>
          <span className="ml-auto text-xs text-muted-foreground">{filteredStudents.length} estudiantes</span>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/20 text-muted-foreground text-xs">
              <th className="text-left px-5 py-2.5 font-medium">Estudiante</th>
              <th className="text-center px-3 py-2.5 font-medium">Grado</th>
              <th className="text-center px-3 py-2.5 font-medium">B1</th>
              <th className="text-center px-3 py-2.5 font-medium">B2</th>
              <th className="text-center px-3 py-2.5 font-medium">B3</th>
              <th className="text-center px-3 py-2.5 font-medium">B4</th>
              <th className="text-center px-3 py-2.5 font-medium">Definitiva</th>
              <th className="w-10 px-3 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((st, i) => {
              const link = studentLinks.find(l => l.estudianteId === st.id && l.anioEscolar === anioId);
              const secActs = activities.filter(a => a.seccion === st.seccion);
              const bimAvgs = ([1,2,3,4] as Bimestre[]).map(b =>
                anioId === anioActivo.id
                  ? weightedAvg(grades, secActs.filter(a => a.bimestre === b), st.id)
                  : historial.find(h => h.estudianteId === st.id && h.anioEscolar === anioId)?.promedio ?? null
              );
              const overall = getOverallForYear(st.id, anioId);
              const isExpanded = expandedId === st.id;

              return (
                <>
                  <tr key={st.id} className={`border-b border-border ${i%2===0?"":"bg-muted/10"} ${isExpanded?"bg-[#E6F7F5]/30":""}`}>
                    <td className="px-5 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-7 h-7 rounded-full ${st.color} flex items-center justify-center text-white text-xs font-semibold flex-shrink-0`}>{st.iniciales}</div>
                        <span className="text-foreground font-medium">{st.nombre}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span className="text-xs text-muted-foreground">{link?.gradoNombre ?? st.seccion}</span>
                    </td>
                    {bimAvgs.map((avg, bi) => (
                      <td key={bi} className="px-3 py-2.5 text-center">
                        <span className={`text-xs font-bold border rounded-lg px-2 py-0.5 ${gradeColor(avg)}`}>{avg?.toFixed(1) ?? "—"}</span>
                      </td>
                    ))}
                    <td className="px-3 py-2.5 text-center">
                      <span className={`text-sm font-bold border-2 rounded-lg px-2 py-0.5 ${gradeColor(overall)}`}>{overall?.toFixed(2) ?? "—"}</span>
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <button onClick={() => setExpandedId(isExpanded ? null : st.id)} className="text-muted-foreground hover:text-foreground p-1 rounded">
                        {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      </button>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr key={`${st.id}-expand`} className="border-b border-border">
                      <td colSpan={8} className="px-8 py-4 bg-[#E6F7F5]/20">
                        {isClosed ? (
                          <div>
                            <p className="text-muted-foreground text-xs mb-2 flex items-center gap-1"><Lock size={11} /> Historial cerrado · {anio.nombre}</p>
                            <div className="flex gap-3">
                              {asignaturas.map(asig => {
                                const h = historial.find(h => h.estudianteId === st.id && h.asignaturaId === asig.id && h.anioEscolar === anioId);
                                return (
                                  <div key={asig.id} className={`text-center p-2 rounded-lg border ${gradeColor(h?.promedio ?? null)}`}>
                                    <p className="text-[10px] opacity-70 mb-0.5">{asig.nombre}</p>
                                    <p className="text-sm font-bold">{h?.promedio?.toFixed(2) ?? "—"}</p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ) : (
                          <div>
                            <p className="text-muted-foreground text-xs mb-2">Detalle por bimestre · Matemáticas · Sección {st.seccion}</p>
                            <div className="flex gap-3">
                              {([1,2,3,4] as Bimestre[]).map(b => {
                                const bActs = secActs.filter(a => a.bimestre === b);
                                const bAvg = weightedAvg(grades, bActs, st.id);
                                return (
                                  <div key={b} className={`text-center p-3 rounded-xl border-2 ${gradeColor(bAvg)}`}>
                                    <p className="text-xs opacity-70 mb-0.5">Bimestre {b}</p>
                                    <p className="text-lg font-bold">{bAvg?.toFixed(2) ?? "—"}</p>
                                    <p className="text-[10px] opacity-60">{bActs.length} actividades</p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
