import { AlertTriangle, TrendingDown, Users, BarChart2, CalendarX, CheckCircle2, Download } from "lucide-react";
import { useApp } from "../../data/AppContext";
import { SECCIONES, Seccion, weightedAvg, gradeColor } from "../../data/types";
import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

const ALERT_META = {
  PROMEDIO_BAJO:       { label: "Promedio bajo",   color: "text-[#FF6B6B] bg-red-50 border-[#FF6B6B]/30",    icon: TrendingDown },
  INASISTENCIAS:       { label: "Inasistencias",   color: "text-amber-700 bg-amber-50 border-amber-200",      icon: CalendarX },
  TENDENCIA_NEGATIVA:  { label: "Tendencia ↓",     color: "text-violet-700 bg-violet-50 border-violet-200",   icon: AlertTriangle },
};

export function TeacherPanel() {
  const { students, activities, grades, sessions, activePeriod, computeAlerts } = useApp();
  const [seccion, setSeccion] = useState<Seccion>("3ro A");
  const alerts = computeAlerts();

  const secStudents = students[seccion];
  const secActs = activities.filter(a => a.seccion === seccion);
  const secSessions = sessions.filter(s => s.seccion === seccion);

  const studentStats = secStudents.map(st => {
    const avg = weightedAvg(grades, secActs, st.id);
    const absences = secSessions.filter(s => s.ausentes.includes(st.id)).length;
    const pctAbs = secSessions.length ? Math.round((absences / secSessions.length) * 100) : 0;
    const myAlerts = alerts.filter(a => a.studentId === st.id);
    // Trend: last 3 exam grades
    const examGrades = secActs.filter(a => a.tipo === "Examen").sort((a, b) => a.bimestre - b.bimestre)
      .map(a => grades.find(g => g.actividadId === a.id && g.studentId === st.id)?.nota ?? null)
      .filter(n => n !== null) as number[];
    const trend = examGrades.length >= 2 ? examGrades[examGrades.length-1]! - examGrades[0]! : 0;
    return { student: st, avg, absences, pctAbs, alerts: myAlerts, trend };
  });

  const graded = studentStats.filter(s => s.avg !== null);
  const groupAvg = graded.length ? Math.round((graded.reduce((s, x) => s + x.avg!, 0) / graded.length) * 100) / 100 : null;
  const atRisk = studentStats.filter(s => s.avg !== null && s.avg < 3.0).length;
  const absTrouble = studentStats.filter(s => s.pctAbs > 20).length;

  const allAlerts = alerts.filter(a => secStudents.some(s => s.id === a.studentId));

  // Bar chart: distribution
  const dist = [
    { rango: "0–1.9", count: graded.filter(s => s.avg! < 2).length },
    { rango: "2–2.9", count: graded.filter(s => s.avg! >= 2 && s.avg! < 3).length },
    { rango: "3–3.9", count: graded.filter(s => s.avg! >= 3 && s.avg! < 4).length },
    { rango: "4–4.9", count: graded.filter(s => s.avg! >= 4 && s.avg! < 5).length },
    { rango: "5.0",   count: graded.filter(s => s.avg! === 5).length },
  ];

  // Bimestre averages
  const bimData = [1,2,3,4].map(b => {
    const bavg = graded.reduce((s, x) => {
      const a = weightedAvg(grades, secActs.filter(ac => ac.bimestre === b as any), x.student.id);
      return a !== null ? { sum: s.sum + a, n: s.n + 1 } : s;
    }, { sum: 0, n: 0 });
    return { bim: `B${b}`, prom: bavg.n ? Math.round(bavg.sum / bavg.n * 100) / 100 : null };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-foreground">Panel del Curso</h1>
          <p className="text-muted-foreground text-sm">Matemáticas · {activePeriod?.nombre} · RF-13</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 border border-border text-muted-foreground px-3 py-2 rounded-lg text-sm hover:bg-muted transition-colors">
            <Download size={14} /> Exportar PDF
          </button>
          <div className="flex gap-1">
            {SECCIONES.map(s => (
              <button key={s} onClick={() => setSeccion(s)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${seccion === s ? "bg-[#0ED9B5] text-[#111C1C] font-medium" : "bg-muted text-muted-foreground hover:bg-accent"}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Promedio grupal", value: groupAvg?.toFixed(2) ?? "—", sub: "Ponderado", color: groupAvg !== null && groupAvg >= 3 ? "text-[#0a9e85]" : "text-[#FF6B6B]", icon: BarChart2 },
          { label: "Total estudiantes", value: secStudents.length, sub: `Sección ${seccion}`, color: "text-foreground", icon: Users },
          { label: "En riesgo (< 3.0)", value: atRisk, sub: "Promedio bajo", color: atRisk > 0 ? "text-[#FF6B6B]" : "text-[#0a9e85]", icon: AlertTriangle },
          { label: "Prob. inasistencia", value: absTrouble, sub: "> 20% de sesiones", color: absTrouble > 0 ? "text-amber-600" : "text-[#0a9e85]", icon: CalendarX },
        ].map(({ label, value, sub, color, icon: Icon }) => (
          <div key={label} className="bg-card rounded-xl border border-border shadow-sm p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded-lg bg-[#E6F7F5] flex items-center justify-center">
                <Icon size={17} className="text-[#34A6AA]" />
              </div>
            </div>
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            <p className="text-foreground text-sm mt-0.5">{label}</p>
            <p className="text-muted-foreground text-xs mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Distribución */}
        <div className="bg-card rounded-xl border border-border shadow-sm p-5">
          <h3 className="text-foreground mb-1">Distribución de promedios</h3>
          <p className="text-muted-foreground text-xs mb-3">Escala 0–5</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={dist} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="rango" tick={{ fontSize: 10, fill: "#4a6363" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#4a6363" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #D0F0EC", fontSize: 11 }} />
              <Bar dataKey="count" fill="#34A6AA" radius={[4,4,0,0]} name="Estudiantes" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Evolución bimestral */}
        <div className="bg-card rounded-xl border border-border shadow-sm p-5">
          <h3 className="text-foreground mb-1">Evolución grupal</h3>
          <p className="text-muted-foreground text-xs mb-3">Promedio por bimestre</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={bimData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="bim" tick={{ fontSize: 11, fill: "#4a6363" }} axisLine={false} tickLine={false} />
              <YAxis domain={[0,5]} tick={{ fontSize: 11, fill: "#4a6363" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #D0F0EC", fontSize: 12 }} />
              <Line type="monotone" dataKey="prom" stroke="#0ED9B5" strokeWidth={2.5} dot={{ r: 5, fill: "#0ED9B5" }} name="Promedio" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Alertas activas */}
        <div className="bg-card rounded-xl border border-border shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-foreground">Alertas activas</h3>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${allAlerts.length > 0 ? "bg-[#FF6B6B] text-white" : "bg-[#D0F0EC] text-[#0a9e85]"}`}>
              {allAlerts.length}
            </span>
          </div>
          {allAlerts.length === 0 ? (
            <div className="text-center py-6">
              <CheckCircle2 size={28} className="text-[#0ED9B5] mx-auto mb-2" />
              <p className="text-foreground text-sm font-medium">Sin alertas</p>
              <p className="text-muted-foreground text-xs">Todos los estudiantes están bien.</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {allAlerts.slice(0, 8).map(alert => {
                const meta = ALERT_META[alert.tipo];
                const Icon = meta.icon;
                const st = secStudents.find(s => s.id === alert.studentId);
                return (
                  <div key={alert.id} className={`flex items-start gap-2 p-2.5 rounded-lg border ${meta.color}`}>
                    <Icon size={13} className="flex-shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{st?.nombre}</p>
                      <p className="text-xs opacity-80 leading-tight">{alert.mensaje}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Tabla de estudiantes en riesgo */}
      {atRisk > 0 && (
        <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-3.5 border-b border-border bg-red-50">
            <AlertTriangle size={15} className="text-[#FF6B6B]" />
            <h3 className="text-[#FF6B6B] font-semibold">Estudiantes en riesgo · Sección {seccion}</h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-muted-foreground text-xs">
                <th className="text-left px-5 py-2.5 font-medium">Estudiante</th>
                <th className="text-center px-3 py-2.5 font-medium">Promedio</th>
                <th className="text-center px-3 py-2.5 font-medium">Inasistencias</th>
                <th className="text-center px-3 py-2.5 font-medium">Tendencia</th>
                <th className="text-left px-3 py-2.5 font-medium">Alertas</th>
              </tr>
            </thead>
            <tbody>
              {studentStats.filter(s => s.avg !== null && s.avg < 3.0).map(({ student, avg, absences, pctAbs, alerts: stAlerts, trend }) => (
                <tr key={student.id} className="border-b border-border last:border-0 bg-red-50/30">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-full ${student.color} flex items-center justify-center text-white text-xs font-semibold`}>{student.iniciales}</div>
                      <span className="text-foreground font-medium">{student.nombre}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span className={`text-sm font-bold border rounded-lg px-2 py-0.5 ${gradeColor(avg)}`}>{avg?.toFixed(2) ?? "—"}</span>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span className={`text-sm font-semibold ${pctAbs > 20 ? "text-[#FF6B6B]" : "text-muted-foreground"}`}>{absences} ({pctAbs}%)</span>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span className={`text-sm font-semibold ${trend < 0 ? "text-[#FF6B6B]" : trend > 0 ? "text-[#0a9e85]" : "text-muted-foreground"}`}>
                      {trend < 0 ? `↓ ${trend.toFixed(1)}` : trend > 0 ? `↑ +${trend.toFixed(1)}` : "—"}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-1">
                      {stAlerts.map(a => (
                        <span key={a.id} className={`text-xs px-1.5 py-0.5 rounded-full border font-medium ${ALERT_META[a.tipo].color}`}>
                          {ALERT_META[a.tipo].label}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
