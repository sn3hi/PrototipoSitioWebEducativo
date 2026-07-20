import { Users, TrendingUp, AlertCircle, CheckCircle2, ClipboardList, ArrowRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { studentsBySection, generateInitialGrades, calcPromedio, SECCIONES } from "./teacherData";

const sectionStats = SECCIONES.map(sec => {
  const students = studentsBySection[sec];
  const grades = generateInitialGrades(sec);
  const promedios = students.map(s => calcPromedio(grades[s.id]) ?? 0);
  const avg = Math.round((promedios.reduce((a, b) => a + b, 0) / promedios.length) * 10) / 10;
  const enRiesgo = promedios.filter(p => p < 7).length;
  return { sec, avg, enRiesgo, total: students.length };
});

const distribucion = [
  { rango: "< 6", count: 8 },
  { rango: "6–7", count: 14 },
  { rango: "7–8", count: 22 },
  { rango: "8–9", count: 11 },
  { rango: "9–10", count: 5 },
];

const pendientes = [
  { tarea: "Ingresar notas B3 · 3ro A", urgente: true },
  { tarea: "Ingresar notas B3 · 3ro B", urgente: true },
  { tarea: "Revisar recuperaciones · 2do A", urgente: false },
  { tarea: "Marcar asistencia de hoy · todas las secciones", urgente: true },
];

interface TeacherDashboardProps {
  onNavigate: (p: "calificaciones" | "asistencia" | "estudiantes") => void;
}

export function TeacherDashboard({ onNavigate }: TeacherDashboardProps) {
  const totalStudents = SECCIONES.reduce((s, sec) => s + studentsBySection[sec].length, 0);
  const totalEnRiesgo = sectionStats.reduce((s, st) => s + st.enRiesgo, 0);
  const promGlobal = Math.round((sectionStats.reduce((s, st) => s + st.avg, 0) / sectionStats.length) * 10) / 10;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-foreground">Buenos días, Prof. García</h1>
        <p className="text-muted-foreground text-sm">Martes, 9 de junio de 2026 · Año lectivo 2025–2026</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total estudiantes", value: totalStudents, icon: Users, color: "bg-blue-500", sub: "4 secciones" },
          { label: "Promedio general", value: promGlobal, icon: TrendingUp, color: "bg-emerald-500", sub: "Matemáticas" },
          { label: "En riesgo (< 7)", value: totalEnRiesgo, icon: AlertCircle, color: "bg-amber-500", sub: "Requieren atención" },
          { label: "Asistencia hoy", value: "Pendiente", icon: CheckCircle2, color: "bg-violet-500", sub: "Sin registrar" },
        ].map(({ label, value, icon: Icon, color, sub }) => (
          <div key={label} className="bg-card rounded-xl border border-border shadow-sm p-5">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center`}>
                <Icon size={17} className="text-white" />
              </div>
            </div>
            <p className="text-2xl font-semibold text-foreground">{value}</p>
            <p className="text-foreground text-sm mt-0.5">{label}</p>
            <p className="text-muted-foreground text-xs mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Secciones */}
        <div className="bg-card rounded-xl border border-border shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-foreground">Mis secciones</h3>
            <button onClick={() => onNavigate("calificaciones")} className="text-primary text-xs flex items-center gap-1 hover:underline">Ver notas <ArrowRight size={12} /></button>
          </div>
          <div className="space-y-3">
            {sectionStats.map(({ sec, avg, enRiesgo, total }) => (
              <div key={sec} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-xs font-semibold flex-shrink-0">
                  {sec}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-foreground font-medium">{total} estudiantes</span>
                    <span className={`font-semibold ${avg >= 8 ? "text-emerald-600" : avg >= 7 ? "text-blue-600" : "text-amber-600"}`}>{avg}</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${avg >= 8 ? "bg-emerald-500" : avg >= 7 ? "bg-blue-500" : "bg-amber-500"}`} style={{ width: `${(avg / 10) * 100}%` }} />
                  </div>
                  {enRiesgo > 0 && <p className="text-amber-600 text-xs mt-0.5">{enRiesgo} en riesgo</p>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Distribución de notas */}
        <div className="bg-card rounded-xl border border-border shadow-sm p-5">
          <h3 className="text-foreground mb-1">Distribución de notas</h3>
          <p className="text-muted-foreground text-xs mb-4">Todos los estudiantes · B3</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={distribucion} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="rango" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }} />
              <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} name="Estudiantes" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pendientes */}
        <div className="bg-card rounded-xl border border-border shadow-sm p-5">
          <div className="flex items-center gap-2 mb-4">
            <ClipboardList size={16} className="text-muted-foreground" />
            <h3 className="text-foreground">Pendientes</h3>
          </div>
          <div className="space-y-2.5">
            {pendientes.map(({ tarea, urgente }) => (
              <div key={tarea} className={`flex items-start gap-3 p-3 rounded-lg border ${urgente ? "border-amber-200 bg-amber-50" : "border-border bg-muted/30"}`}>
                <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${urgente ? "bg-amber-500" : "bg-muted-foreground"}`} />
                <p className={`text-sm ${urgente ? "text-amber-800" : "text-muted-foreground"}`}>{tarea}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button onClick={() => onNavigate("calificaciones")} className="text-xs bg-primary text-primary-foreground rounded-lg px-3 py-2 hover:bg-primary/90 transition-colors">
              Ingresar notas
            </button>
            <button onClick={() => onNavigate("asistencia")} className="text-xs bg-card border border-border text-foreground rounded-lg px-3 py-2 hover:bg-muted transition-colors">
              Marcar asistencia
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
