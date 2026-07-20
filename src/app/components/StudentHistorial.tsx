import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const historial = [
  {
    periodo: "1ro de Bachillerato",
    año: "2023–2024",
    asignaturas: [
      { nombre: "Matemáticas",         b1: 7.5, b2: 8.0, b3: 8.2, b4: 8.0, final: 7.9 },
      { nombre: "Lengua y Literatura",  b1: 8.5, b2: 8.8, b3: 8.5, b4: 8.7, final: 8.6 },
      { nombre: "Ciencias Naturales",   b1: 7.0, b2: 7.2, b3: 7.5, b4: 7.3, final: 7.3 },
      { nombre: "Historia",             b1: 7.8, b2: 8.0, b3: 7.8, b4: 8.2, final: 8.0 },
      { nombre: "Inglés",               b1: 9.0, b2: 9.2, b3: 9.5, b4: 9.3, final: 9.3 },
      { nombre: "Biología",             b1: 7.5, b2: 7.8, b3: 8.0, b4: 7.7, final: 7.8 },
      { nombre: "Educación Física",     b1: 9.0, b2: 9.5, b3: 9.0, b4: 9.5, final: 9.3 },
      { nombre: "Arte y Cultura",       b1: 8.5, b2: 9.0, b3: 8.8, b4: 9.0, final: 8.8 },
    ],
  },
  {
    periodo: "2do de Bachillerato",
    año: "2024–2025",
    asignaturas: [
      { nombre: "Matemáticas",         b1: 8.0, b2: 8.5, b3: 8.2, b4: 8.8, final: 8.4 },
      { nombre: "Lengua y Literatura",  b1: 8.8, b2: 9.0, b3: 9.2, b4: 9.0, final: 9.0 },
      { nombre: "Física",               b1: 7.0, b2: 7.5, b3: 7.2, b4: 7.8, final: 7.4 },
      { nombre: "Historia",             b1: 8.2, b2: 8.5, b3: 8.0, b4: 8.3, final: 8.3 },
      { nombre: "Inglés",               b1: 9.2, b2: 9.5, b3: 9.3, b4: 9.8, final: 9.5 },
      { nombre: "Química",              b1: 6.5, b2: 7.0, b3: 6.8, b4: 7.2, final: 6.9 },
      { nombre: "Educación Física",     b1: 9.5, b2: 9.5, b3: 9.0, b4: 9.5, final: 9.4 },
      { nombre: "Arte y Cultura",       b1: 9.0, b2: 9.2, b3: 9.0, b4: 9.5, final: 9.2 },
    ],
  },
];

function promAsig(a: { b1: number; b2: number; b3: number; b4: number; final: number }) {
  return a.final;
}

function promPeriodo(asigs: { final: number }[]) {
  return +(asigs.reduce((s, a) => s + a.final, 0) / asigs.length).toFixed(2);
}

// Para la tendencia: promedios por bimestre acumulados de todos los periodos
const tendencia = [
  { periodo: "1ro · B1", prom: +(historial[0].asignaturas.reduce((s, a) => s + a.b1, 0) / historial[0].asignaturas.length).toFixed(2) },
  { periodo: "1ro · B2", prom: +(historial[0].asignaturas.reduce((s, a) => s + a.b2, 0) / historial[0].asignaturas.length).toFixed(2) },
  { periodo: "1ro · B3", prom: +(historial[0].asignaturas.reduce((s, a) => s + a.b3, 0) / historial[0].asignaturas.length).toFixed(2) },
  { periodo: "1ro · B4", prom: +(historial[0].asignaturas.reduce((s, a) => s + a.b4, 0) / historial[0].asignaturas.length).toFixed(2) },
  { periodo: "2do · B1", prom: +(historial[1].asignaturas.reduce((s, a) => s + a.b1, 0) / historial[1].asignaturas.length).toFixed(2) },
  { periodo: "2do · B2", prom: +(historial[1].asignaturas.reduce((s, a) => s + a.b2, 0) / historial[1].asignaturas.length).toFixed(2) },
  { periodo: "2do · B3", prom: +(historial[1].asignaturas.reduce((s, a) => s + a.b3, 0) / historial[1].asignaturas.length).toFixed(2) },
  { periodo: "2do · B4", prom: +(historial[1].asignaturas.reduce((s, a) => s + a.b4, 0) / historial[1].asignaturas.length).toFixed(2) },
];

function gradeStyle(g: number) {
  if (g >= 9) return "text-emerald-600 bg-emerald-50";
  if (g >= 8) return "text-blue-600 bg-blue-50";
  if (g >= 7) return "text-indigo-600 bg-indigo-50";
  if (g >= 6) return "text-amber-600 bg-amber-50";
  return "text-red-600 bg-red-50";
}

export function StudentHistorial() {
  const promedioAcumulado = +(
    historial.flatMap(p => p.asignaturas).reduce((s, a) => s + a.final, 0) /
    historial.flatMap(p => p.asignaturas).length
  ).toFixed(2);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-foreground">Historial Académico</h1>
        <p className="text-muted-foreground text-sm">Registro de calificaciones por año lectivo</p>
      </div>

      {/* Resumen global */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Promedio acumulado", value: promedioAcumulado },
          { label: "Años lectivos cursados", value: historial.length },
          { label: "Asignaturas aprobadas", value: historial.flatMap(p => p.asignaturas).filter(a => a.final >= 7).length },
          { label: "Período actual", value: "3ro Bach." },
        ].map(({ label, value }) => (
          <div key={label} className="bg-card rounded-xl border border-border shadow-sm p-4 text-center">
            <p className="text-2xl font-semibold text-foreground">{value}</p>
            <p className="text-muted-foreground text-xs mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Gráfica de tendencia */}
      <div className="bg-card rounded-xl border border-border shadow-sm p-5">
        <h3 className="text-foreground mb-1">Evolución de promedio</h3>
        <p className="text-muted-foreground text-xs mb-4">Por bimestre · 1ro y 2do de Bachillerato</p>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={tendencia}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
            <XAxis dataKey="periodo" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <YAxis domain={[6, 10]} tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }} />
            <Line type="monotone" dataKey="prom" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4, fill: "#2563eb" }} name="Promedio" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Tablas por año */}
      {[...historial].reverse().map(periodo => (
        <div key={periodo.periodo} className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/30">
            <div>
              <h3 className="text-foreground">{periodo.periodo}</h3>
              <p className="text-muted-foreground text-xs">Año lectivo {periodo.año} · {periodo.asignaturas.length} asignaturas</p>
            </div>
            <div className="text-right">
              <p className="text-foreground font-semibold text-lg">{promPeriodo(periodo.asignaturas)}</p>
              <p className="text-muted-foreground text-xs">Promedio del año</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-muted-foreground text-xs border-b border-border">
                  <th className="text-left px-5 py-2.5 font-medium">Asignatura</th>
                  <th className="text-center px-3 py-2.5 font-medium">Bimestre 1</th>
                  <th className="text-center px-3 py-2.5 font-medium">Bimestre 2</th>
                  <th className="text-center px-3 py-2.5 font-medium">Bimestre 3</th>
                  <th className="text-center px-3 py-2.5 font-medium">Bimestre 4</th>
                  <th className="text-center px-4 py-2.5 font-medium">Promedio final</th>
                  <th className="text-center px-4 py-2.5 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody>
                {periodo.asignaturas.map((a, i) => (
                  <tr key={a.nombre} className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/10"}`}>
                    <td className="px-5 py-3 text-foreground font-medium">{a.nombre}</td>
                    {[a.b1, a.b2, a.b3, a.b4].map((v, j) => (
                      <td key={j} className="px-3 py-3 text-center">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${gradeStyle(v)}`}>{v}</span>
                      </td>
                    ))}
                    <td className="px-4 py-3 text-center">
                      <span className={`text-sm font-bold ${a.final >= 7 ? "text-emerald-600" : "text-red-600"}`}>{a.final}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs font-medium ${a.final >= 7 ? "text-emerald-600" : "text-red-600"}`}>
                        {a.final >= 7 ? "Aprobada" : "Reprobada"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
