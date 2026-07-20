import { useApp } from "../data/AppContext";
import { CheckCircle2, XCircle, AlertCircle } from "lucide-react";

const STUDENT_ID = "3roA-01";
const SECCION = "3ro A" as const;

export function StudentAsistencia() {
  const { sessions } = useApp();
  const secSessions = sessions.filter(s => s.seccion === SECCION);
  const sorted = [...secSessions].sort((a, b) => b.fecha.localeCompare(a.fecha));

  const myAbsences = secSessions.filter(s => s.ausentes.includes(STUDENT_ID)).length;
  const pctAsist = secSessions.length ? Math.round((1 - myAbsences / secSessions.length) * 100) : 100;
  const pctAus = 100 - pctAsist;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-foreground">Mi asistencia</h1>
        <p className="text-muted-foreground text-sm">Matemáticas · Registro de presencia por sesión</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-card rounded-xl border border-border shadow-sm p-5 text-center">
          <p className={`text-4xl font-bold mb-1 ${pctAsist < 80 ? "text-[#FF6B6B]" : "text-[#0a9e85]"}`}>{pctAsist}%</p>
          <p className="text-foreground text-sm">% Asistencia</p>
          <p className="text-muted-foreground text-xs mt-1">{secSessions.length} sesiones en total</p>
        </div>
        <div className="bg-card rounded-xl border border-border shadow-sm p-5 text-center">
          <p className="text-4xl font-bold mb-1 text-[#FF6B6B]">{myAbsences}</p>
          <p className="text-foreground text-sm">Inasistencias</p>
          <p className="text-muted-foreground text-xs mt-1">{pctAus}% del total</p>
        </div>
        <div className="bg-card rounded-xl border border-border shadow-sm p-5">
          <p className="text-muted-foreground text-xs mb-2">Estado</p>
          {pctAus > 20 ? (
            <div className="flex items-start gap-2 bg-red-50 border border-[#FF6B6B]/30 rounded-lg p-3">
              <AlertCircle size={15} className="text-[#FF6B6B] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-[#FF6B6B] text-sm font-medium">En riesgo</p>
                <p className="text-[#FF6B6B]/80 text-xs">Superaste el 20% de inasistencias permitidas.</p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2 bg-[#D0F0EC] border border-[#0ED9B5]/30 rounded-lg p-3">
              <CheckCircle2 size={15} className="text-[#0a9e85] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-[#0a9e85] text-sm font-medium">Asistencia regular</p>
                <p className="text-[#0a9e85]/80 text-xs">Dentro del límite permitido.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Barra visual */}
      <div className="bg-card rounded-xl border border-border shadow-sm p-5">
        <div className="flex items-center justify-between mb-2">
          <p className="text-foreground text-sm font-medium">Registro visual de sesiones</p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><CheckCircle2 size={11} className="text-[#0ED9B5]" /> Presente</span>
            <span className="flex items-center gap-1"><XCircle size={11} className="text-[#FF6B6B]" /> Ausente</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {sorted.map(s => {
            const absent = s.ausentes.includes(STUDENT_ID);
            return (
              <div key={s.id} title={`${s.fecha} · B${s.bimestre} · ${absent ? "Ausente" : "Presente"}`}
                className={`w-9 h-9 rounded-lg flex flex-col items-center justify-center text-[9px] font-medium border-2 ${absent ? "bg-red-50 border-[#FF6B6B]/40 text-[#FF6B6B]" : "bg-[#D0F0EC] border-[#0ED9B5]/30 text-[#0a9e85]"}`}>
                <span>{s.fecha.slice(8)}</span>
                <span className="opacity-60">{s.fecha.slice(5,7)}/{s.fecha.slice(2,4)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* History table */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border bg-muted/30">
          <h3 className="text-foreground">Historial de sesiones</h3>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/20 text-muted-foreground text-xs">
              <th className="text-left px-5 py-2.5 font-medium">Fecha</th>
              <th className="text-center px-3 py-2.5 font-medium">Bimestre</th>
              <th className="text-center px-3 py-2.5 font-medium">Estado</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((s, i) => {
              const absent = s.ausentes.includes(STUDENT_ID);
              return (
                <tr key={s.id} className={`border-b border-border last:border-0 ${i%2===0?"":"bg-muted/10"}`}>
                  <td className="px-5 py-2.5 text-foreground font-medium">{s.fecha}</td>
                  <td className="px-3 py-2.5 text-center text-muted-foreground">B{s.bimestre}</td>
                  <td className="px-3 py-2.5 text-center">
                    {absent ? (
                      <span className="inline-flex items-center gap-1 text-xs text-[#FF6B6B] font-medium"><XCircle size={13} /> Ausente</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-[#0a9e85] font-medium"><CheckCircle2 size={13} /> Presente</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {sorted.length === 0 && (
              <tr><td colSpan={3} className="px-5 py-8 text-center text-muted-foreground text-sm">Sin sesiones registradas.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
