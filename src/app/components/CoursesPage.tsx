import { Users, Clock, BookOpen, Plus, MoreVertical } from "lucide-react";

const courses = [
  { id: "MAT401", name: "Matemáticas IV", teacher: "Dr. Roberto Salinas", students: 42, hours: 5, avg: 8.2, semester: "4to", area: "Ciencias Exactas", color: "bg-blue-500" },
  { id: "FIS201", name: "Física II", teacher: "Dra. Carmen Ruiz", students: 38, hours: 4, avg: 7.5, semester: "2do", area: "Ciencias Exactas", color: "bg-violet-500" },
  { id: "QUI301", name: "Química Orgánica", teacher: "Dr. Pablo Núñez", students: 35, hours: 4, avg: 6.8, semester: "3er", area: "Ciencias Naturales", color: "bg-emerald-500" },
  { id: "CAL301", name: "Cálculo III", teacher: "Mtro. Luis Herrera", students: 45, hours: 5, avg: 7.9, semester: "3er", area: "Ciencias Exactas", color: "bg-amber-500" },
  { id: "BIO101", name: "Biología Celular", teacher: "Dra. Ana Moreno", students: 50, hours: 3, avg: 7.1, semester: "1er", area: "Ciencias Naturales", color: "bg-teal-500" },
  { id: "HIS201", name: "Historia Universal", teacher: "Mtro. Jorge Pérez", students: 55, hours: 3, avg: 7.8, semester: "2do", area: "Humanidades", color: "bg-rose-500" },
  { id: "ING301", name: "Inglés B2", teacher: "Mtra. Sofía Allen", students: 30, hours: 4, avg: 8.0, semester: "3er", area: "Idiomas", color: "bg-indigo-500" },
  { id: "PRO101", name: "Programación I", teacher: "Mtro. David Reyes", students: 48, hours: 5, avg: 8.5, semester: "1er", area: "Tecnología", color: "bg-orange-500" },
];

function avgColor(avg: number) {
  if (avg >= 8) return "text-emerald-600 bg-emerald-50";
  if (avg >= 7) return "text-blue-600 bg-blue-50";
  return "text-amber-600 bg-amber-50";
}

export function CoursesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-foreground">Cursos</h1>
          <p className="text-muted-foreground text-sm">{courses.length} cursos activos · Ciclo 2025–2026</p>
        </div>
        <button className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm hover:bg-primary/90 transition-colors">
          <Plus size={16} /> Nuevo curso
        </button>
      </div>

      {/* Area summary pills */}
      <div className="flex flex-wrap gap-2">
        {["Todos", "Ciencias Exactas", "Ciencias Naturales", "Humanidades", "Idiomas", "Tecnología"].map(a => (
          <button
            key={a}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${a === "Todos" ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground hover:bg-accent hover:text-accent-foreground"}`}
          >
            {a}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {courses.map(c => (
          <div key={c.id} className="bg-card rounded-xl border border-border shadow-sm overflow-hidden hover:shadow-md transition-shadow">
            <div className={`h-1.5 ${c.color}`} />
            <div className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-muted-foreground text-xs font-mono">{c.id}</span>
                    <span className="bg-secondary text-secondary-foreground text-xs px-2 py-0.5 rounded-full">{c.semester} semestre</span>
                  </div>
                  <h3 className="text-foreground">{c.name}</h3>
                  <p className="text-muted-foreground text-sm">{c.teacher}</p>
                </div>
                <button className="text-muted-foreground hover:text-foreground p-1 rounded transition-colors">
                  <MoreVertical size={15} />
                </button>
              </div>

              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border">
                <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
                  <Users size={13} /> <span>{c.students} alumnos</span>
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
                  <Clock size={13} /> <span>{c.hours} hrs/sem</span>
                </div>
                <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
                  <BookOpen size={13} /> <span>{c.area}</span>
                </div>
                <div className="ml-auto">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${avgColor(c.avg)}`}>
                    Prom: {c.avg}
                  </span>
                </div>
              </div>

              <div className="mt-3">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Rendimiento</span>
                  <span>{Math.round((c.avg / 10) * 100)}%</span>
                </div>
                <div className="bg-border rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${c.avg >= 8 ? "bg-emerald-500" : c.avg >= 7 ? "bg-blue-500" : "bg-amber-500"}`}
                    style={{ width: `${(c.avg / 10) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
