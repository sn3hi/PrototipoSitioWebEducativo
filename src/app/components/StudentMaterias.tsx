import { useState } from "react";
import { ChevronDown, ChevronUp, MessageSquare } from "lucide-react";
import { useApp } from "../data/AppContext";
import { gradeColor, weightedAvg, TIPO_COLOR } from "../data/types";

const STUDENT_ID = "3roA-01";
const SECCION = "3ro A" as const;
const BIMESTRES = [1, 2, 3, 4] as const;

export function StudentMaterias() {
  const { activities, grades } = useApp();
  const [openBim, setOpenBim] = useState<number | null>(3);

  const secActs = activities.filter(a => a.seccion === SECCION);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-foreground">Mis calificaciones</h1>
        <p className="text-muted-foreground text-sm">Matemáticas · Escala 0–5 · Haz clic en un bimestre para desplegar</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-5 gap-3">
        {BIMESTRES.map(b => {
          const bActs = secActs.filter(a => a.bimestre === b);
          const avg = weightedAvg(grades, bActs, STUDENT_ID);
          return (
            <div key={b} className={`rounded-xl border-2 p-3 text-center ${gradeColor(avg)}`}>
              <p className="text-xs opacity-70 mb-1">Bimestre {b}</p>
              <p className="text-2xl font-bold">{avg?.toFixed(2) ?? "—"}</p>
            </div>
          );
        })}
        <div className={`rounded-xl border-2 p-3 text-center ${gradeColor(weightedAvg(grades, secActs, STUDENT_ID))}`}>
          <p className="text-xs opacity-70 mb-1">Definitiva</p>
          <p className="text-2xl font-bold">{weightedAvg(grades, secActs, STUDENT_ID)?.toFixed(2) ?? "—"}</p>
        </div>
      </div>

      {/* Per-bimestre detail */}
      {BIMESTRES.map(b => {
        const bActs = secActs.filter(a => a.bimestre === b);
        const avg = weightedAvg(grades, bActs, STUDENT_ID);
        const open = openBim === b;
        return (
          <div key={b} className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
            <button
              onClick={() => setOpenBim(open ? null : b)}
              className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-[#E6F7F5]/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-foreground font-medium">Bimestre {b}</span>
                {avg !== null && <span className={`text-sm font-bold border rounded-lg px-2.5 py-0.5 ${gradeColor(avg)}`}>Promedio: {avg.toFixed(2)}</span>}
              </div>
              {open ? <ChevronUp size={16} className="text-muted-foreground" /> : <ChevronDown size={16} className="text-muted-foreground" />}
            </button>

            {open && (
              <div className="border-t border-border">
                {bActs.length === 0 ? (
                  <p className="px-5 py-5 text-muted-foreground text-sm">Sin actividades registradas.</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/20 text-muted-foreground text-xs">
                        <th className="text-left px-5 py-2.5 font-medium">Actividad</th>
                        <th className="text-center px-3 py-2.5 font-medium">Tipo</th>
                        <th className="text-center px-3 py-2.5 font-medium">%</th>
                        <th className="text-center px-3 py-2.5 font-medium">Nota</th>
                        <th className="text-left px-3 py-2.5 font-medium">Comentario</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bActs.map((act, i) => {
                        const entry = grades.find(g => g.actividadId === act.id && g.studentId === STUDENT_ID);
                        return (
                          <tr key={act.id} className={`border-b border-border last:border-0 ${i%2===0?"":"bg-muted/10"}`}>
                            <td className="px-5 py-2.5 text-foreground font-medium">{act.nombre}</td>
                            <td className="px-3 py-2.5 text-center">
                              <span className={`text-xs px-2 py-0.5 rounded-full ${TIPO_COLOR[act.tipo]}`}>{act.tipo}</span>
                            </td>
                            <td className="px-3 py-2.5 text-center text-muted-foreground">{act.porcentaje}%</td>
                            <td className="px-3 py-2.5 text-center">
                              <span className={`text-sm font-bold border rounded-lg px-2.5 py-0.5 ${gradeColor(entry?.nota ?? null)}`}>
                                {entry?.nota?.toFixed(1) ?? "—"}
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-muted-foreground text-xs">
                              {entry?.comentario ? (
                                <span className="flex items-center gap-1">
                                  <MessageSquare size={11} className="text-[#34A6AA] flex-shrink-0" />
                                  <span className="bg-[#E6F7F5] border border-[#0ED9B5]/20 rounded-lg px-2 py-0.5 text-[#34A6AA]">{entry.comentario}</span>
                                </span>
                              ) : "—"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
