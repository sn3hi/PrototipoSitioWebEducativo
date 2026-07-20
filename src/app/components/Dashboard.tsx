import { Users, BookOpen, TrendingUp, Award, ArrowUp, ArrowDown } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from "recharts";

const statsCards = [
  { label: "Total Estudiantes", value: "348", change: "+12", trend: "up", icon: Users, color: "bg-blue-500" },
  { label: "Cursos Activos", value: "24", change: "+3", trend: "up", icon: BookOpen, color: "bg-emerald-500" },
  { label: "Promedio General", value: "7.8", change: "-0.2", trend: "down", icon: TrendingUp, color: "bg-violet-500" },
  { label: "Con Honores", value: "47", change: "+8", trend: "up", icon: Award, color: "bg-amber-500" },
];

const gradesDistribution = [
  { rango: "0-5", cantidad: 18 },
  { rango: "5-6", cantidad: 34 },
  { rango: "6-7", cantidad: 72 },
  { rango: "7-8", cantidad: 98 },
  { rango: "8-9", cantidad: 87 },
  { rango: "9-10", cantidad: 39 },
];

const monthlyAvg = [
  { mes: "Feb", promedio: 7.4 },
  { mes: "Mar", promedio: 7.6 },
  { mes: "Abr", promedio: 7.5 },
  { mes: "May", promedio: 7.9 },
  { mes: "Jun", promedio: 8.1 },
  { mes: "Jul", promedio: 7.8 },
];

const coursePerformance = [
  { name: "Aprobados", value: 278, color: "#10b981" },
  { name: "En riesgo", value: 52, color: "#f59e0b" },
  { name: "Reprobados", value: 18, color: "#ef4444" },
];

const recentActivity = [
  { student: "Carlos Mendoza", course: "Matemáticas IV", grade: 9.2, date: "Hoy, 14:30" },
  { student: "Lucía Ramírez", course: "Física II", grade: 7.5, date: "Hoy, 13:10" },
  { student: "Andrea Torres", course: "Química Org.", grade: 6.8, date: "Hoy, 11:45" },
  { student: "Miguel Herrera", course: "Cálculo III", grade: 8.4, date: "Ayer, 16:20" },
  { student: "Valentina Cruz", course: "Biología", grade: 5.9, date: "Ayer, 09:00" },
];

function gradeColor(g: number) {
  if (g >= 9) return "text-emerald-600 bg-emerald-50";
  if (g >= 7) return "text-blue-600 bg-blue-50";
  if (g >= 6) return "text-amber-600 bg-amber-50";
  return "text-red-600 bg-red-50";
}

export function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-foreground">Dashboard General</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Ciclo escolar 2025–2026 · Semestre B</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {statsCards.map(({ label, value, change, trend, icon: Icon, color }) => (
          <div key={label} className="bg-card rounded-xl p-5 border border-border shadow-sm">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
                <Icon size={18} className="text-white" />
              </div>
              <span className={`flex items-center gap-0.5 text-xs font-medium ${trend === "up" ? "text-emerald-600" : "text-red-500"}`}>
                {trend === "up" ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                {change}
              </span>
            </div>
            <p className="text-2xl font-semibold text-foreground">{value}</p>
            <p className="text-muted-foreground text-xs mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-3 gap-4">
        {/* Distribución de calificaciones */}
        <div className="col-span-2 bg-card rounded-xl p-5 border border-border shadow-sm">
          <h3 className="text-foreground mb-1">Distribución de calificaciones</h3>
          <p className="text-muted-foreground text-xs mb-4">Todos los cursos activos</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={gradesDistribution} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="rango" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }} />
              <Bar dataKey="cantidad" fill="#2563eb" radius={[4, 4, 0, 0]} name="Estudiantes" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Estado estudiantil */}
        <div className="bg-card rounded-xl p-5 border border-border shadow-sm">
          <h3 className="text-foreground mb-1">Estado académico</h3>
          <p className="text-muted-foreground text-xs mb-4">348 estudiantes</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={coursePerformance} cx="50%" cy="50%" innerRadius={50} outerRadius={72} paddingAngle={3} dataKey="value">
                {coursePerformance.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {coursePerformance.map(({ name, value, color }) => (
              <div key={name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                  <span className="text-muted-foreground">{name}</span>
                </div>
                <span className="text-foreground font-medium">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tendencia mensual + Actividad reciente */}
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 bg-card rounded-xl p-5 border border-border shadow-sm">
          <h3 className="text-foreground mb-1">Tendencia de promedios</h3>
          <p className="text-muted-foreground text-xs mb-4">Últimos 6 meses</p>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={monthlyAvg}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="mes" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis domain={[6.5, 9]} tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }} />
              <Line type="monotone" dataKey="promedio" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4, fill: "#2563eb" }} name="Promedio" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card rounded-xl p-5 border border-border shadow-sm">
          <h3 className="text-foreground mb-4">Actividad reciente</h3>
          <div className="space-y-3">
            {recentActivity.map(({ student, course, grade, date }) => (
              <div key={student + date} className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm text-foreground truncate">{student}</p>
                  <p className="text-xs text-muted-foreground truncate">{course} · {date}</p>
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${gradeColor(grade)}`}>
                  {grade}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
