import { Download, TrendingUp, TrendingDown, Minus } from "lucide-react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip
} from "recharts";

const courseStats = [
  { subject: "Matemáticas", A: 8.2 },
  { subject: "Física", A: 7.5 },
  { subject: "Química", A: 6.8 },
  { subject: "Cálculo", A: 7.9 },
  { subject: "Biología", A: 7.1 },
  { subject: "Historia", A: 7.8 },
  { subject: "Inglés", A: 8.0 },
  { subject: "Programación", A: 8.5 },
];

const semesterComparison = [
  { semestre: "2024-A", promedio: 7.4, aprobados: 82 },
  { semestre: "2024-B", promedio: 7.6, aprobados: 84 },
  { semestre: "2025-A", promedio: 7.5, aprobados: 83 },
  { semestre: "2025-B", promedio: 7.8, aprobados: 87 },
];

const topStudents = [
  { name: "Julia Núñez", avg: 9.8, rank: 1 },
  { name: "Diana Reyes", avg: 9.5, rank: 2 },
  { name: "Alejandro García", avg: 8.8, rank: 3 },
  { name: "Laura Ibáñez", avg: 8.3, rank: 4 },
  { name: "Gabriel Torres", avg: 8.1, rank: 5 },
];

const kpis = [
  { label: "Tasa de aprobación", value: "87%", prev: "84%", trend: "up" },
  { label: "Promedio institucional", value: "7.8", prev: "7.6", trend: "up" },
  { label: "Deserción semestral", value: "3.2%", prev: "4.1%", trend: "down_good" },
  { label: "Estudiantes en riesgo", value: "52", prev: "61", trend: "down_good" },
];

function TrendIcon({ t }: { t: string }) {
  if (t === "up") return <TrendingUp size={14} className="text-emerald-500" />;
  if (t === "down_good") return <TrendingDown size={14} className="text-emerald-500" />;
  return <Minus size={14} className="text-muted-foreground" />;
}

export function ReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-foreground">Reportes</h1>
          <p className="text-muted-foreground text-sm">Análisis académico · Semestre 2025-B</p>
        </div>
        <button className="flex items-center gap-2 border border-border text-foreground px-4 py-2 rounded-lg text-sm hover:bg-muted transition-colors">
          <Download size={16} /> Exportar PDF
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {kpis.map(({ label, value, prev, trend }) => (
          <div key={label} className="bg-card rounded-xl border border-border shadow-sm p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-muted-foreground text-xs">{label}</p>
              <TrendIcon t={trend} />
            </div>
            <p className="text-2xl font-semibold text-foreground">{value}</p>
            <p className="text-muted-foreground text-xs mt-1">Anterior: <span className="text-foreground">{prev}</span></p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Radar por materia */}
        <div className="bg-card rounded-xl border border-border shadow-sm p-5">
          <h3 className="text-foreground mb-1">Rendimiento por materia</h3>
          <p className="text-muted-foreground text-xs mb-4">Promedio de calificaciones</p>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={courseStats}>
              <PolarGrid stroke="rgba(0,0,0,0.07)" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "#64748b" }} />
              <Radar name="Promedio" dataKey="A" stroke="#2563eb" fill="#2563eb" fillOpacity={0.15} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Comparativo semestral */}
        <div className="bg-card rounded-xl border border-border shadow-sm p-5">
          <h3 className="text-foreground mb-1">Comparativo semestral</h3>
          <p className="text-muted-foreground text-xs mb-4">Promedio y % aprobación</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={semesterComparison} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="semestre" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }} />
              <Bar dataKey="promedio" fill="#2563eb" radius={[4, 4, 0, 0]} name="Promedio" barSize={20} />
              <Bar dataKey="aprobados" fill="#10b981" radius={[4, 4, 0, 0]} name="% Aprobados" barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top estudiantes */}
      <div className="bg-card rounded-xl border border-border shadow-sm p-5">
        <h3 className="text-foreground mb-4">Top 5 estudiantes del semestre</h3>
        <div className="space-y-3">
          {topStudents.map(({ name, avg, rank }) => (
            <div key={name} className="flex items-center gap-4">
              <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                rank === 1 ? "bg-amber-400 text-amber-900" :
                rank === 2 ? "bg-slate-300 text-slate-700" :
                rank === 3 ? "bg-orange-300 text-orange-900" :
                "bg-muted text-muted-foreground"
              }`}>{rank}</span>
              <span className="text-foreground text-sm flex-1">{name}</span>
              <div className="flex-1 bg-border rounded-full h-2 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-500 transition-all"
                  style={{ width: `${(avg / 10) * 100}%` }}
                />
              </div>
              <span className="text-emerald-600 font-semibold text-sm w-10 text-right">{avg}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
