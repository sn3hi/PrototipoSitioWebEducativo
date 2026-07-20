import { useState } from "react";
import { CheckCircle2, UserX, Calendar, AlertCircle } from "lucide-react";
import { useApp } from "../../data/AppContext";
import { SECCIONES, Seccion, Bimestre } from "../../data/types";

const BIMESTRES: Bimestre[] = [1,2,3,4];

export function TeacherAttendance() {
  const { students, sessions, upsertSession, isPeriodActive } = useApp();
  const [seccion, setSeccion] = useState<Seccion>("3ro A");
  const [bimestre, setBimestre] = useState<Bimestre>(3);
  const [fecha, setFecha] = useState(() => new Date().toISOString().split("T")[0]);
  const [ausentes, setAusentes] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState<boolean | null>(null);
  const [dupWarning, setDupWarning] = useState(false);

  const secStudents = students[seccion];
  const secSessions = sessions.filter(s => s.seccion === seccion);

  function handleFechaChange(f: string) {
    setFecha(f);
    const s = secSessions.find(s => s.fecha === f);
    setAusentes(s ? new Set(s.ausentes) : new Set());
    setDupWarning(!!s);
    setSaved(null);
  }

  function toggleAbsent(studentId: string) {
    if (!isPeriodActive) return;
    setAusentes(prev => {
      const next = new Set(prev);
      next.has(studentId) ? next.delete(studentId) : next.add(studentId);
      return next;
    });
  }

  function save() {
    const result = upsertSession(fecha, seccion, bimestre, Array.from(ausentes));
    setSaved(result.created);
    setDupWarning(!result.created);
  }

  const studentAbsences = secStudents.map(st => ({
    student: st,
    count: secSessions.filter(s => s.ausentes.includes(st.id)).length,
    pct: secSessions.length ? Math.round(secSessions.filter(s => s.ausentes.includes(st.id)).length / secSessions.length * 100) : 0,
  }));

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-foreground">Asistencia</h1>
          <p className="text-muted-foreground text-sm">Matemáticas · Solo se marcan ausencias · No marcado = Presente</p>
        </div>
        <div className="flex gap-1">
          {SECCIONES.map(s => (
            <button key={s} onClick={() => { setSeccion(s); setSaved(null); setAusentes(new Set()); setDupWarning(false); }}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${seccion===s?"bg-[#0ED9B5] text-[#111C1C] font-medium":"bg-muted text-muted-foreground hover:bg-accent"}`}>{s}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4">
        {/* Session recorder */}
        <div className="col-span-3 bg-card rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border bg-muted/30 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Calendar size={15} className="text-[#34A6AA]" />
              <h3 className="text-foreground">Registrar sesión</h3>
              <div className="flex gap-1">
                {BIMESTRES.map(b => (
                  <button key={b} onClick={() => setBimestre(b)}
                    className={`px-2 py-0.5 rounded text-xs transition-colors ${bimestre===b?"bg-[#0ED9B5] text-[#111C1C] font-medium":"bg-muted text-muted-foreground hover:bg-accent"}`}>B{b}</button>
                ))}
              </div>
            </div>
            <input type="date" value={fecha} onChange={e => handleFechaChange(e.target.value)}
              className="border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0ED9B5] bg-background" />
          </div>

          {dupWarning && (
            <div className="flex items-center gap-2 bg-amber-50 border-b border-amber-200 px-5 py-2.5">
              <AlertCircle size={14} className="text-amber-600" />
              <p className="text-amber-700 text-sm">Ya existe un registro para esta fecha · Guardar sobreescribirá.</p>
            </div>
          )}
          {!isPeriodActive && (
            <div className="flex items-center gap-2 bg-muted border-b border-border px-5 py-2.5">
              <AlertCircle size={14} className="text-muted-foreground" />
              <p className="text-muted-foreground text-sm">Período cerrado — solo lectura.</p>
            </div>
          )}

          <div className="px-5 py-2.5 border-b border-border bg-[#E6F7F5]/40 flex gap-5 text-sm">
            <span className="text-foreground font-medium">Total: {secStudents.length}</span>
            <span className="text-[#0a9e85]">Presentes: {secStudents.length - ausentes.size}</span>
            <span className="text-[#FF6B6B]">Ausentes: {ausentes.size}</span>
          </div>

          <div className="divide-y divide-border max-h-[440px] overflow-y-auto">
            {secStudents.map((st, i) => {
              const absent = ausentes.has(st.id);
              return (
                <div key={st.id} onClick={() => toggleAbsent(st.id)}
                  className={`flex items-center gap-3 px-5 py-2.5 transition-colors ${isPeriodActive?"cursor-pointer hover:bg-[#E6F7F5]/50":""} ${i%2===0?"":"bg-muted/10"} ${absent?"bg-red-50/60":""}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0 ${st.color} ${absent?"opacity-40":""}`}>{st.iniciales}</div>
                  <span className={`flex-1 text-sm ${absent?"text-muted-foreground line-through":"text-foreground"}`}>{st.nombre}</span>
                  {absent ? (
                    <div className="flex items-center gap-1.5">
                      <UserX size={14} className="text-[#FF6B6B]" />
                      <span className="text-[#FF6B6B] text-xs font-medium">Ausente</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 size={14} className="text-[#0ED9B5]" />
                      <span className="text-[#0a9e85] text-xs">Presente</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {isPeriodActive && (
            <div className="px-5 py-3 border-t border-border flex justify-end items-center gap-3">
              {saved !== null && (
                <span className={`text-sm ${saved?"text-[#0a9e85]":"text-amber-600"}`}>
                  {saved ? "✓ Sesión registrada" : "✓ Sesión actualizada"}
                </span>
              )}
              <button onClick={save} className="bg-[#0ED9B5] text-[#111C1C] px-5 py-2 rounded-lg text-sm font-medium hover:bg-[#0ac9a7] transition-colors">
                {dupWarning ? "Actualizar sesión" : "Guardar sesión"}
              </button>
            </div>
          )}
        </div>

        {/* Absence summary */}
        <div className="col-span-2 bg-card rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-4 py-3.5 border-b border-border bg-muted/30">
            <h3 className="text-foreground text-sm">Resumen de inasistencias</h3>
            <p className="text-muted-foreground text-xs">{secSessions.length} sesiones · {seccion}</p>
          </div>
          <div className="divide-y divide-border overflow-y-auto max-h-[520px]">
            {studentAbsences.sort((a,b) => b.count - a.count).map(({ student, count, pct }) => (
              <div key={student.id} className={`flex items-center gap-2.5 px-4 py-2.5 ${pct > 20 ? "bg-red-50/50" : ""}`}>
                <div className={`w-7 h-7 rounded-full ${student.color} flex items-center justify-center text-white text-xs font-semibold flex-shrink-0`}>{student.iniciales}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-foreground text-xs font-medium truncate">{student.nombre}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${pct > 20 ? "bg-[#FF6B6B]" : "bg-[#0ED9B5]"}`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className={`text-xs font-medium ${pct > 20 ? "text-[#FF6B6B]" : "text-muted-foreground"}`}>{pct}%</span>
                  </div>
                </div>
                <span className={`text-sm font-bold flex-shrink-0 ${count > 0 ? (pct > 20 ? "text-[#FF6B6B]" : "text-amber-600") : "text-muted-foreground"}`}>{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Session history */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border bg-muted/30">
          <h3 className="text-foreground">Historial de sesiones · {seccion}</h3>
        </div>
        {secSessions.length === 0 ? (
          <p className="px-5 py-6 text-muted-foreground text-sm text-center">No hay sesiones registradas.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/20 text-muted-foreground text-xs">
                <th className="text-left px-5 py-2.5 font-medium">Fecha</th>
                <th className="text-center px-3 py-2.5 font-medium">Bimestre</th>
                <th className="text-center px-3 py-2.5 font-medium">Presentes</th>
                <th className="text-center px-3 py-2.5 font-medium">Ausentes</th>
                <th className="text-left px-3 py-2.5 font-medium">Nombres ausentes</th>
              </tr>
            </thead>
            <tbody>
              {[...secSessions].sort((a,b) => b.fecha.localeCompare(a.fecha)).map((s, i) => {
                const abNames = s.ausentes.map(id => secStudents.find(st => st.id === id)?.nombre?.split(" ")[0]).filter(Boolean);
                return (
                  <tr key={s.id} className={`border-b border-border last:border-0 ${i%2===0?"":"bg-muted/10"}`}>
                    <td className="px-5 py-2.5 text-foreground font-medium">{s.fecha}</td>
                    <td className="px-3 py-2.5 text-center text-muted-foreground">B{s.bimestre}</td>
                    <td className="px-3 py-2.5 text-center text-[#0a9e85] font-semibold">{secStudents.length - s.ausentes.length}</td>
                    <td className="px-3 py-2.5 text-center">
                      <span className={`font-semibold ${s.ausentes.length > 0 ? "text-[#FF6B6B]" : "text-muted-foreground"}`}>{s.ausentes.length}</span>
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground text-xs">{abNames.join(", ") || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
