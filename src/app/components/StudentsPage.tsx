import { useState } from "react";
import { Search, Plus, Mail, Phone, MoreVertical } from "lucide-react";

const students = [
  { id: "A001", name: "Alejandro García", email: "a.garcia@edu.mx", phone: "55-1234-5678", grade: 8.8, courses: 5, status: "Activo", avatar: "AG" },
  { id: "A002", name: "Beatriz López", email: "b.lopez@edu.mx", phone: "55-2345-6789", grade: 6.6, courses: 4, status: "Activo", avatar: "BL" },
  { id: "A003", name: "Carlos Mendoza", email: "c.mendoza@edu.mx", phone: "55-3456-7890", grade: 5.2, courses: 3, status: "En riesgo", avatar: "CM" },
  { id: "A004", name: "Diana Reyes", email: "d.reyes@edu.mx", phone: "55-4567-8901", grade: 9.5, courses: 6, status: "Activo", avatar: "DR" },
  { id: "A005", name: "Eduardo Silva", email: "e.silva@edu.mx", phone: "55-5678-9012", grade: 6.0, courses: 5, status: "En riesgo", avatar: "ES" },
  { id: "A006", name: "Fernanda Castro", email: "f.castro@edu.mx", phone: "55-6789-0123", grade: 7.9, courses: 5, status: "Activo", avatar: "FC" },
  { id: "A007", name: "Gabriel Torres", email: "g.torres@edu.mx", phone: "55-7890-1234", grade: 8.1, courses: 4, status: "Activo", avatar: "GT" },
  { id: "A008", name: "Hana Vásquez", email: "h.vasquez@edu.mx", phone: "55-8901-2345", grade: 4.8, courses: 3, status: "Reprobado", avatar: "HV" },
  { id: "A009", name: "Iván Morales", email: "i.morales@edu.mx", phone: "55-9012-3456", grade: 7.2, courses: 5, status: "Activo", avatar: "IM" },
  { id: "A010", name: "Julia Núñez", email: "j.nunez@edu.mx", phone: "55-0123-4567", grade: 9.8, courses: 6, status: "Activo", avatar: "JN" },
  { id: "A011", name: "Kevin Ramos", email: "k.ramos@edu.mx", phone: "55-1111-2222", grade: 7.5, courses: 5, status: "Activo", avatar: "KR" },
  { id: "A012", name: "Laura Ibáñez", email: "l.ibanez@edu.mx", phone: "55-3333-4444", grade: 8.3, courses: 4, status: "Activo", avatar: "LI" },
];

const avatarColors = [
  "bg-blue-500", "bg-violet-500", "bg-emerald-500", "bg-amber-500",
  "bg-rose-500", "bg-indigo-500", "bg-teal-500", "bg-orange-500",
];

function statusStyle(s: string) {
  if (s === "Activo") return "bg-emerald-50 text-emerald-700";
  if (s === "En riesgo") return "bg-amber-50 text-amber-700";
  return "bg-red-50 text-red-700";
}

function gradeColor(g: number) {
  if (g >= 8) return "text-emerald-600";
  if (g >= 6) return "text-blue-600";
  return "text-red-500";
}

export function StudentsPage() {
  const [search, setSearch] = useState("");

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-foreground">Estudiantes</h1>
          <p className="text-muted-foreground text-sm">{students.length} estudiantes registrados</p>
        </div>
        <button className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm hover:bg-primary/90 transition-colors">
          <Plus size={16} /> Nuevo estudiante
        </button>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm p-4">
        <div className="relative max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nombre o ID..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-input-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {filtered.map((s, i) => (
          <div key={s.id} className="bg-card rounded-xl border border-border shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-full ${avatarColors[i % avatarColors.length]} flex items-center justify-center text-white font-semibold text-sm`}>
                  {s.avatar}
                </div>
                <div>
                  <p className="text-foreground font-medium text-sm">{s.name}</p>
                  <p className="text-muted-foreground text-xs font-mono">{s.id}</p>
                </div>
              </div>
              <button className="text-muted-foreground hover:text-foreground p-1 rounded transition-colors">
                <MoreVertical size={15} />
              </button>
            </div>

            <div className="flex items-center gap-2 mb-4">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusStyle(s.status)}`}>
                {s.status}
              </span>
              <span className="text-muted-foreground text-xs">{s.courses} cursos</span>
            </div>

            <div className="bg-muted/50 rounded-lg p-3 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground text-xs">Promedio general</span>
                <span className={`font-semibold ${gradeColor(s.grade)}`}>{s.grade}</span>
              </div>
              <div className="mt-2 bg-border rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${s.grade >= 8 ? "bg-emerald-500" : s.grade >= 6 ? "bg-blue-500" : "bg-red-500"}`}
                  style={{ width: `${(s.grade / 10) * 100}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Mail size={12} /> <span className="truncate">{s.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={12} /> <span>{s.phone}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
