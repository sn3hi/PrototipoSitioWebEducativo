import { useApp } from "../../data/AppContext";
import { SECCIONES, Seccion, weightedAvg, gradeColor } from "../../data/types";
import { Download, FileText, BarChart2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useState } from "react";

export function TeacherReportes() {
  const { students, activities, grades, sessions } = useApp();
  const [seccion, setSeccion] = useState<Seccion>("3ro A");

  const sectionData = SECCIONES.map(sec => {
    const secActs = activities.filter(a => a.seccion === sec);
    const secStudents = students[sec];
    const avgs = secStudents.map(s => weightedAvg(grades, secActs, s.id)).filter(Boolean) as number[];
    const avg = avgs.length ? Math.round((avgs.reduce((a, b) => a + b, 0) / avgs.length) * 100) / 100 : 0;
    const enRiesgo = avgs.filter(a => a < 3.0).length;
    const secSessions = sessions.filter(s => s.seccion === sec);
    const totalAbs = secStudents.reduce((s, st) => s + secSessions.filter(se => se.ausentes.includes(st.id)).length, 0);
    return { sec, avg, enRiesgo, totalAbs, totalStudents: secStudents.length };
  });

  const chartData = sectionData.map(d => ({ sección: d.sec, promedio: d.avg, enRiesgo: d.enRiesgo }));

  function simulatePDF(type: string) {
    alert(`Generando PDF de ${type}... (simulado RF-21)\n\nEn producción se usaría @react-pdf/renderer o similar para generar el reporte.`);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-foreground">Reportes institucionales</h1>
          <p className="text-muted-foreground text-sm">RF-21 · RF-23 · Métricas globales y exportación PDF</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => simulatePDF("calificaciones")} className="flex items-center gap-2 border border-[#34A6AA]/30 text-[#34A6AA] px-3 py-2 rounded-lg text-sm hover:bg-[#E6F7F5] transition-colors">
            <Download size={14} /> Exportar PDF general
          </button>
        </div>
      </div>

      {/* Institution KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total estudiantes", value: Object.values(students).flat().length, sub: "4 secciones" },
          { label: "Promedio institucional", value: (() => { const all = sectionData.map(d => d.avg).filter(Boolean); return all.length ? (all.reduce((a,b)=>a+b,0)/all.length).toFixed(2) : "—"; })(), sub: "Escala 0–5" },
          { label: "En riesgo (< 3.0)", value: sectionData.reduce((s, d) => s + d.enRiesgo, 0), sub: "Todas las secciones" },
          { label: "Total inasistencias", value: sectionData.reduce((s, d) => s + d.totalAbs, 0), sub: "Período activo" },
        ].map(({ label, value, sub }) => (
          <div key={label} className="bg-card rounded-xl border border-border shadow-sm p-5">
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-foreground text-sm mt-0.5">{label}</p>
            <p className="text-muted-foreground text-xs">{sub}</p>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-card rounded-xl border border-border shadow-sm p-5">
          <h3 className="text-foreground mb-1">Promedio por sección</h3>
          <p className="text-muted-foreground text-xs mb-3">Comparativa institucional</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} barSize={30}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
              <XAxis dataKey="sección" tick={{ fontSize: 11, fill: "#4a6363" }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 5]} tick={{ fontSize: 11, fill: "#4a6363" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #D0F0EC", fontSize: 12 }} />
              <Bar dataKey="promedio" fill="#0ED9B5" radius={[4,4,0,0]} name="Promedio" />
              <Bar dataKey="enRiesgo" fill="#FF6B6B" radius={[4,4,0,0]} name="En riesgo" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Per-section table */}
        <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border bg-muted/30">
            <h3 className="text-foreground">Resumen por sección</h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/20 text-muted-foreground text-xs">
                <th className="text-left px-5 py-2.5 font-medium">Sección</th>
                <th className="text-center px-3 py-2.5 font-medium">Estudiantes</th>
                <th className="text-center px-3 py-2.5 font-medium">Promedio</th>
                <th className="text-center px-3 py-2.5 font-medium">En riesgo</th>
                <th className="text-center px-3 py-2.5 font-medium">Inasistencias</th>
              </tr>
            </thead>
            <tbody>
              {sectionData.map((d, i) => (
                <tr key={d.sec} className={`border-b border-border last:border-0 ${i%2===0?"":"bg-muted/10"}`}>
                  <td className="px-5 py-2.5 text-foreground font-medium">{d.sec}</td>
                  <td className="px-3 py-2.5 text-center text-muted-foreground">{d.totalStudents}</td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={`text-sm font-bold border rounded-lg px-2 py-0.5 ${gradeColor(d.avg || null)}`}>{d.avg.toFixed(2)}</span>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={`text-sm font-semibold ${d.enRiesgo > 0 ? "text-[#FF6B6B]" : "text-muted-foreground"}`}>{d.enRiesgo}</span>
                  </td>
                  <td className="px-3 py-2.5 text-center text-muted-foreground">{d.totalAbs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* PDF export options */}
      <div className="bg-card rounded-xl border border-border shadow-sm p-5">
        <h3 className="text-foreground mb-3 flex items-center gap-2"><FileText size={15} className="text-[#34A6AA]" /> Opciones de exportación PDF (RF-21)</h3>
        <div className="grid grid-cols-4 gap-3">
          {["Por estudiante", "Por sección", "Por asignatura", "Institucional"].map(tipo => (
            <button key={tipo} onClick={() => simulatePDF(tipo)}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-dashed border-[#34A6AA]/30 text-[#34A6AA] hover:bg-[#E6F7F5] hover:border-[#34A6AA]/60 transition-colors">
              <Download size={18} />
              <span className="text-xs font-medium text-center">{tipo}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
