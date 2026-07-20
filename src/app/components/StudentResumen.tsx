import { useApp } from "../data/AppContext";
import { gradeColor, weightedAvg, TIPO_COLOR } from "../data/types";
import { AlertTriangle, TrendingDown, CalendarX, CheckCircle2 } from "lucide-react";

const STUDENT_ID = "3roA-01";
const SECCION = "3ro A" as const;

const ALERT_META = {
  PROMEDIO_BAJO:      { label: "Promedio bajo",      color: "text-[#FF6B6B] bg-red-50 border-[#FF6B6B]/30",   icon: TrendingDown },
  INASISTENCIAS:      { label: "Inasistencias",      color: "text-amber-700 bg-amber-50 border-amber-200",    icon: CalendarX },
  TENDENCIA_NEGATIVA: { label: "Tendencia negativa", color: "text-violet-700 bg-violet-50 border-violet-200", icon: AlertTriangle },
};

export function StudentResumen() {
  const { students, activities, grades, sessions, computeAlerts } = useApp();
  const student = students[SECCION].find(s => s.id === STUDENT_ID);
  const secActs = activities.filter(a => a.seccion === SECCION);
  const secSessions = sessions.filter(s => s.seccion === SECCION);
  const myAlerts = computeAlerts().filter(a => a.studentId === STUDENT_ID);

  const overall = weightedAvg(grades, secActs, STUDENT_ID);
  const bimAvgs = ([1,2,3,4] as const).map(b => ({
    b, avg: weightedAvg(grades, secActs.filter(a => a.bimestre === b), STUDENT_ID)
  }));
  const myAbsences = secSessions.filter(s => s.ausentes.includes(STUDENT_ID)).length;
  const pctAsist = secSessions.length ? Math.round((1 - myAbsences / secSessions.length) * 100) : 100;

  const recentGrades = [...grades]
    .filter(g => g.studentId === STUDENT_ID && g.nota !== null)
    .sort((a, b) => b.modificadoEn.localeCompare(a.modificadoEn))
    .slice(0, 5)
    .map(g => ({ ...g, act: secActs.find(a => a.id === g.actividadId) }))
    .filter(g => g.act);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-foreground">Hola, {student?.nombre?.split(" ")[0]} 👋</h1>
        <p className="text-muted-foreground text-sm">Matemáticas · Sección {SECCION} · Colegio San Andrés</p>
      </div>

      <div className="grid grid-cols-5 gap-3">
        <div className={`rounded-xl border-2 p-4 text-center col-span-1 ${gradeColor(overall)}`}>
          <p className="text-xs font-medium opacity-70 mb-1">Promedio</p>
          <p className="text-3xl font-bold">{overall?.toFixed(2) ?? "—"}</p>
        </div>
        {bimAvgs.map(({ b, avg }) => (
          <div key={b} className={`rounded-xl border-2 p-4 text-center ${gradeColor(avg)}`}>
            <p className="text-xs font-medium opacity-70 mb-1">Bimestre {b}</p>
            <p className="text-2xl font-bold">{avg?.toFixed(2) ?? "—"}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-card rounded-xl border border-border shadow-sm p-5">
          <p className="text-muted-foreground text-xs mb-1">Asistencia global</p>
          <p className={`text-3xl font-bold ${pctAsist < 80 ? "text-[#FF6B6B]" : "text-[#0a9e85]"}`}>{pctAsist}%</p>
          <p className="text-muted-foreground text-xs mt-1">{myAbsences} inasistencia(s) de {secSessions.length} sesiones</p>
          <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all ${pctAsist < 80 ? "bg-[#FF6B6B]" : "bg-[#0ED9B5]"}`} style={{ width: `${pctAsist}%` }} />
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-foreground text-sm font-medium">Alertas activas</p>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${myAlerts.length > 0 ? "bg-[#FF6B6B] text-white" : "bg-[#D0F0EC] text-[#0a9e85]"}`}>{myAlerts.length}</span>
          </div>
          {myAlerts.length === 0 ? (
            <div className="text-center py-2">
              <CheckCircle2 size={22} className="text-[#0ED9B5] mx-auto mb-1" />
              <p className="text-foreground text-xs font-medium">Sin alertas</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {myAlerts.map(alert => {
                const meta = ALERT_META[alert.tipo];
                const Icon = meta.icon;
                return (
                  <div key={alert.id} className={`flex items-start gap-2 p-2 rounded-lg border text-xs ${meta.color}`}>
                    <Icon size={12} className="flex-shrink-0 mt-0.5" />
                    <span className="leading-tight">{alert.mensaje}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-card rounded-xl border border-border shadow-sm p-5">
          <p className="text-foreground text-sm font-medium mb-3">Notas recientes</p>
          <div className="space-y-2.5">
            {recentGrades.length === 0 && <p className="text-muted-foreground text-xs">Sin notas registradas aún.</p>}
            {recentGrades.map((g, i) => (
              <div key={i} className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-foreground text-xs font-medium truncate">{g.act?.nombre}</p>
                  <span className={`text-[10px] px-1.5 rounded-full ${TIPO_COLOR[g.act?.tipo ?? "Examen"]}`}>{g.act?.tipo}</span>
                </div>
                <span className={`text-sm font-bold border rounded-lg px-2 py-0.5 flex-shrink-0 ${gradeColor(g.nota ?? null)}`}>{g.nota?.toFixed(1) ?? "—"}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
