import { useAdmin } from "../../data/AdminContext";
import { useApp } from "../../data/AppContext";
import { GRADOS } from "../../data/adminTypes";
import { weightedAvg, gradeColor } from "../../data/types";
import {
  Users, UserCog, BookOpen, GraduationCap, TrendingUp, AlertTriangle, CalendarDays, CheckCircle2
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export function AdminOverview() {
  const { docentes, anioActivo, aniosEscolares, studentLinks, gradoLinks, asignaturas } = useAdmin();
  const { students, activities, grades, sessions, computeAlerts } = useApp();

  const totalStudents = Object.values(students).flat().length;
  const totalDocentes = docentes.filter(d => d.activo).length;
  const totalAsignaturas = asignaturas.length;
  const totalGrados = GRADOS.length;

  const allAlerts = computeAlerts();

  // Grade distribution across all students
  const allActs = activities;
  const allStudents = Object.values(students).flat();
  const allAvgs = allStudents
    .map(s => weightedAvg(grades, allActs.filter(a => a.seccion === s.seccion), s.id))
    .filter(Boolean) as number[];

  const dist = [
    { rango: "0–1.9", count: allAvgs.filter(a => a < 2).length, fill: "#FF6B6B" },
    { rango: "2–2.9", count: allAvgs.filter(a => a >= 2 && a < 3).length, fill: "#f59e0b" },
    { rango: "3–3.9", count: allAvgs.filter(a => a >= 3 && a < 4).length, fill: "#34A6AA" },
    { rango: "4–4.9", count: allAvgs.filter(a => a >= 4 && a < 5).length, fill: "#0ED9B5" },
    { rango: "5.0",   count: allAvgs.filter(a => a === 5).length, fill: "#059669" },
  ];

  const globalAvg = allAvgs.length ? Math.round(allAvgs.reduce((a, b) => a + b, 0) / allAvgs.length * 100) / 100 : null;
  const enRiesgo = allAvgs.filter(a => a < 3).length;

  // Students per grado
  const gradoData = GRADOS.map(g => ({
    grado: g.replace(" EGB","").replace(" BGU",""),
    full: g,
    count: studentLinks.filter(l => l.gradoNombre === g && l.anioEscolar === anioActivo.id).length,
  }));

  const ALERT_PIE = [
    { name: "Promedio bajo", value: allAlerts.filter(a => a.tipo === "PROMEDIO_BAJO").length, fill: "#FF6B6B" },
    { name: "Inasistencias", value: allAlerts.filter(a => a.tipo === "INASISTENCIAS").length, fill: "#f59e0b" },
    { name: "Tendencia neg.", value: allAlerts.filter(a => a.tipo === "TENDENCIA_NEGATIVA").length, fill: "#8b5cf6" },
  ].filter(p => p.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-foreground text-xl font-semibold">Resumen institucional</h1>
          <p className="text-muted-foreground text-sm">Año escolar {anioActivo.nombre} · {anioActivo.inicio} – {anioActivo.fin}</p>
        </div>
        <div className="flex gap-2">
          {aniosEscolares.map(a => (
            <span key={a.id} className={`text-xs px-2.5 py-1 rounded-full border font-medium ${a.activo ? "bg-[#D0F0EC] text-[#0a9e85] border-[#0ED9B5]/30" : "bg-muted text-muted-foreground border-border"}`}>
              {a.nombre} {a.activo ? "· Activo" : "· Cerrado"}
            </span>
          ))}
        </div>
      </div>

      {/* KPIs row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { icon: Users,        label: "Estudiantes",        value: totalStudents,     sub: `${GRADOS.length} grados académicos`, color: "text-[#0ED9B5]" },
          { icon: UserCog,      label: "Docentes activos",   value: totalDocentes,     sub: `${docentes.length} registrados`,     color: "text-emerald-500" },
          { icon: BookOpen,     label: "Asignaturas",        value: totalAsignaturas,  sub: "Todas las áreas",                    color: "text-violet-500" },
          { icon: GraduationCap,label: "Grados",             value: totalGrados,       sub: "EGB + BGU",                         color: "text-[#34A6AA]" },
        ].map(({ icon: Icon, label, value, sub, color }) => (
          <div key={label} className="bg-card rounded-xl border border-border shadow-sm p-5">
            <div className="w-10 h-10 rounded-xl bg-[#E6F7F5] flex items-center justify-center mb-4">
              <Icon size={18} className="text-[#34A6AA]" />
            </div>
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
            <p className="text-foreground text-sm mt-1">{label}</p>
            <p className="text-muted-foreground text-xs mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      {/* Second metrics row */}
      <div className="grid grid-cols-3 gap-4">
        <div className={`rounded-xl border-2 p-5 ${gradeColor(globalAvg)}`}>
          <p className="text-xs font-medium opacity-70 mb-1 flex items-center gap-1"><TrendingUp size={11} /> Promedio institucional</p>
          <p className="text-4xl font-bold">{globalAvg?.toFixed(2) ?? "—"}</p>
          <p className="text-xs opacity-60 mt-1">Escala 0–5 · {allAvgs.length} estudiantes calificados</p>
        </div>
        <div className={`rounded-xl border-2 p-5 ${enRiesgo > 0 ? "bg-red-50 border-red-200 text-[#FF6B6B]" : "bg-[#D0F0EC] border-[#0ED9B5]/30 text-[#0a9e85]"}`}>
          <p className="text-xs font-medium opacity-70 mb-1 flex items-center gap-1"><AlertTriangle size={11} /> Estudiantes en riesgo</p>
          <p className="text-4xl font-bold">{enRiesgo}</p>
          <p className="text-xs opacity-60 mt-1">Promedio inferior a 3.0</p>
        </div>
        <div className="rounded-xl border-2 border-border bg-card p-5">
          <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1"><CalendarDays size={11} /> Alertas activas</p>
          <p className="text-4xl font-bold text-foreground">{allAlerts.length}</p>
          <p className="text-muted-foreground text-xs mt-1">Promedio bajo · Inasistencias · Tendencia</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Distribution chart */}
        <div className="col-span-2 bg-card rounded-xl border border-border shadow-sm p-5">
          <h3 className="text-foreground mb-1">Distribución de promedios institucional</h3>
          <p className="text-muted-foreground text-xs mb-3">Todos los grados y secciones · Escala 0–5</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={dist} barSize={36}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="rango" tick={{ fontSize: 11, fill: "#4a6363" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#4a6363" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="count" radius={[5,5,0,0]} name="Estudiantes">
                {dist.map((d, i) => <Cell key={i} fill={d.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Alert pie */}
        <div className="bg-card rounded-xl border border-border shadow-sm p-5">
          <h3 className="text-foreground mb-1">Tipos de alerta</h3>
          <p className="text-muted-foreground text-xs mb-3">Distribución actual</p>
          {ALERT_PIE.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40">
              <CheckCircle2 size={28} className="text-[#0ED9B5] mb-2" />
              <p className="text-foreground text-sm font-medium">Sin alertas activas</p>
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={ALERT_PIE} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {ALERT_PIE.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {ALERT_PIE.map(p => (
                  <div key={p.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: p.fill }} />
                      <span className="text-muted-foreground">{p.name}</span>
                    </div>
                    <span className="font-semibold text-foreground">{p.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Students per grado */}
      <div className="bg-card rounded-xl border border-border shadow-sm p-5">
        <h3 className="text-foreground mb-1">Estudiantes por grado</h3>
        <p className="text-muted-foreground text-xs mb-4">Año escolar {anioActivo.nombre}</p>
        <div className="grid grid-cols-6 gap-3">
          {gradoData.map(({ grado, full, count }) => (
            <div key={full} className="text-center p-3 rounded-xl bg-[#E6F7F5] border border-[#0ED9B5]/20">
              <p className="text-2xl font-bold text-[#34A6AA]">{count}</p>
              <p className="text-foreground text-xs font-medium mt-1">{grado}</p>
              <p className="text-muted-foreground text-[10px]">{full.includes("EGB") ? "EGB" : "BGU"}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Active teachers quick view */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-3.5 border-b border-border bg-muted/30">
          <UserCog size={15} className="text-[#34A6AA]" />
          <h3 className="text-foreground">Docentes activos</h3>
        </div>
        <div className="divide-y divide-border">
          {docentes.filter(d => d.activo).map(d => (
            <div key={d.id} className="flex items-center gap-3 px-5 py-3">
              <div className={`w-9 h-9 rounded-full ${d.color} flex items-center justify-center text-white text-sm font-semibold flex-shrink-0`}>{d.iniciales}</div>
              <div className="flex-1 min-w-0">
                <p className="text-foreground text-sm font-medium">{d.nombre}</p>
                <p className="text-muted-foreground text-xs">{d.especialidad}</p>
              </div>
              <div className="flex gap-1 flex-wrap justify-end">
                {d.gradosIds.slice(0,3).map(g => (
                  <span key={g} className="text-[10px] px-1.5 py-0.5 bg-[#E6F7F5] text-[#34A6AA] rounded-full border border-[#0ED9B5]/20">{g}</span>
                ))}
                {d.gradosIds.length > 3 && <span className="text-[10px] px-1.5 py-0.5 bg-muted text-muted-foreground rounded-full">+{d.gradosIds.length-3}</span>}
              </div>
              <p className="text-muted-foreground text-xs hidden sm:block">{d.email}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
