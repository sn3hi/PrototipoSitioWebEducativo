import { useState } from "react";
import { Search, Filter, Download, ChevronDown, ChevronUp, Plus } from "lucide-react";

interface GradeRecord {
  id: number;
  student: string;
  studentId: string;
  course: string;
  partial1: number;
  partial2: number;
  partial3: number;
  final: number;
  status: "Aprobado" | "Reprobado" | "En riesgo";
}

const gradesData: GradeRecord[] = [
  { id: 1, student: "Alejandro García", studentId: "A001", course: "Matemáticas IV", partial1: 8.5, partial2: 9.0, partial3: 8.8, final: 8.8, status: "Aprobado" },
  { id: 2, student: "Beatriz López", studentId: "A002", course: "Física II", partial1: 6.2, partial2: 7.0, partial3: 6.5, final: 6.6, status: "Aprobado" },
  { id: 3, student: "Carlos Mendoza", studentId: "A003", course: "Química Orgánica", partial1: 5.0, partial2: 5.5, partial3: 5.2, final: 5.2, status: "Reprobado" },
  { id: 4, student: "Diana Reyes", studentId: "A004", course: "Cálculo III", partial1: 9.5, partial2: 9.2, partial3: 9.8, final: 9.5, status: "Aprobado" },
  { id: 5, student: "Eduardo Silva", studentId: "A005", course: "Biología Celular", partial1: 6.0, partial2: 5.8, partial3: 6.3, final: 6.0, status: "En riesgo" },
  { id: 6, student: "Fernanda Castro", studentId: "A006", course: "Historia Universal", partial1: 8.0, partial2: 7.5, partial3: 8.2, final: 7.9, status: "Aprobado" },
  { id: 7, student: "Gabriel Torres", studentId: "A007", course: "Inglés B2", partial1: 7.8, partial2: 8.5, partial3: 7.9, final: 8.1, status: "Aprobado" },
  { id: 8, student: "Hana Vásquez", studentId: "A008", course: "Filosofía", partial1: 4.5, partial2: 5.0, partial3: 4.8, final: 4.8, status: "Reprobado" },
  { id: 9, student: "Iván Morales", studentId: "A009", course: "Estadística", partial1: 7.2, partial2: 7.0, partial3: 7.5, final: 7.2, status: "Aprobado" },
  { id: 10, student: "Julia Núñez", studentId: "A010", course: "Programación I", partial1: 9.8, partial2: 9.5, partial3: 10.0, final: 9.8, status: "Aprobado" },
];

function statusBadge(status: GradeRecord["status"]) {
  const map = {
    "Aprobado": "bg-emerald-50 text-emerald-700",
    "Reprobado": "bg-red-50 text-red-700",
    "En riesgo": "bg-amber-50 text-amber-700",
  };
  return map[status];
}

function gradeCell(val: number) {
  if (val >= 8) return "text-emerald-600 font-semibold";
  if (val >= 6) return "text-blue-600 font-semibold";
  return "text-red-500 font-semibold";
}

export function GradesPage() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("Todos");
  const [sortKey, setSortKey] = useState<keyof GradeRecord>("student");
  const [sortAsc, setSortAsc] = useState(true);

  const filtered = gradesData
    .filter(r =>
      (r.student.toLowerCase().includes(search.toLowerCase()) || r.course.toLowerCase().includes(search.toLowerCase())) &&
      (filterStatus === "Todos" || r.status === filterStatus)
    )
    .sort((a, b) => {
      const va = a[sortKey];
      const vb = b[sortKey];
      if (typeof va === "string" && typeof vb === "string") {
        return sortAsc ? va.localeCompare(vb) : vb.localeCompare(va);
      }
      return sortAsc ? (va as number) - (vb as number) : (vb as number) - (va as number);
    });

  function toggleSort(key: keyof GradeRecord) {
    if (sortKey === key) setSortAsc(prev => !prev);
    else { setSortKey(key); setSortAsc(true); }
  }

  function SortIcon({ k }: { k: keyof GradeRecord }) {
    if (sortKey !== k) return null;
    return sortAsc ? <ChevronUp size={13} /> : <ChevronDown size={13} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-foreground">Calificaciones</h1>
          <p className="text-muted-foreground text-sm">Registro de notas por parcial</p>
        </div>
        <button className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm hover:bg-primary/90 transition-colors">
          <Plus size={16} /> Registrar nota
        </button>
      </div>

      {/* Filters */}
      <div className="bg-card rounded-xl border border-border shadow-sm p-4 flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar estudiante o materia..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-input-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex items-center gap-2">
          {["Todos", "Aprobado", "En riesgo", "Reprobado"].map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${filterStatus === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"}`}
            >
              {s}
            </button>
          ))}
        </div>
        <button className="ml-auto flex items-center gap-2 text-muted-foreground hover:text-foreground text-sm px-3 py-2 rounded-lg border border-border transition-colors">
          <Download size={15} /> Exportar
        </button>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              {[
                { label: "Estudiante", key: "student" as keyof GradeRecord },
                { label: "ID", key: "studentId" as keyof GradeRecord },
                { label: "Materia", key: "course" as keyof GradeRecord },
                { label: "Parcial 1", key: "partial1" as keyof GradeRecord },
                { label: "Parcial 2", key: "partial2" as keyof GradeRecord },
                { label: "Parcial 3", key: "partial3" as keyof GradeRecord },
                { label: "Final", key: "final" as keyof GradeRecord },
                { label: "Estado", key: "status" as keyof GradeRecord },
              ].map(({ label, key }) => (
                <th
                  key={key}
                  onClick={() => toggleSort(key)}
                  className="text-left px-4 py-3 text-muted-foreground font-medium cursor-pointer hover:text-foreground select-none"
                >
                  <span className="flex items-center gap-1">{label}<SortIcon k={key} /></span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={r.id} className={`border-b border-border last:border-0 hover:bg-muted/30 transition-colors ${i % 2 === 0 ? "" : "bg-muted/10"}`}>
                <td className="px-4 py-3 text-foreground font-medium">{r.student}</td>
                <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{r.studentId}</td>
                <td className="px-4 py-3 text-foreground">{r.course}</td>
                <td className={`px-4 py-3 ${gradeCell(r.partial1)}`}>{r.partial1}</td>
                <td className={`px-4 py-3 ${gradeCell(r.partial2)}`}>{r.partial2}</td>
                <td className={`px-4 py-3 ${gradeCell(r.partial3)}`}>{r.partial3}</td>
                <td className={`px-4 py-3 ${gradeCell(r.final)}`}>{r.final}</td>
                <td className="px-4 py-3">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadge(r.status)}`}>
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">No se encontraron registros.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-muted-foreground text-xs">{filtered.length} de {gradesData.length} registros</p>
    </div>
  );
}
