import { useState } from "react";
import { UserPlus, X, Check, Pencil, ToggleLeft, ToggleRight, Mail, BookOpen, GraduationCap } from "lucide-react";
import { useAdmin } from "../../data/AdminContext";
import { Docente, GRADOS, GradoNombre, ASIGNATURAS_BASE } from "../../data/adminTypes";

const COLORS = [
  "bg-emerald-600","bg-violet-500","bg-amber-500","bg-rose-500",
  "bg-indigo-500","bg-teal-500","bg-orange-500","bg-pink-500","bg-[#34A6AA]",
];

const EMPTY_FORM: Omit<Docente, "id"> = {
  nombre: "", iniciales: "", especialidad: "", email: "",
  asignaturasIds: [], gradosIds: [], color: COLORS[0], activo: true,
};

function DocenteModal({ initial, onSave, onClose, asignaturas }: {
  initial: Omit<Docente,"id">;
  onSave: (d: Omit<Docente,"id">) => void;
  onClose: () => void;
  asignaturas: typeof ASIGNATURAS_BASE;
}) {
  const [form, setForm] = useState(initial);

  function toggleAsig(id: string) {
    setForm(f => ({ ...f, asignaturasIds: f.asignaturasIds.includes(id) ? f.asignaturasIds.filter(x => x !== id) : [...f.asignaturasIds, id] }));
  }
  function toggleGrado(g: GradoNombre) {
    setForm(f => ({ ...f, gradosIds: (f.gradosIds as GradoNombre[]).includes(g) ? f.gradosIds.filter(x => x !== g) : [...f.gradosIds, g] }));
  }
  function autoIniciales(nombre: string) {
    const parts = nombre.trim().split(" ");
    return (parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "").toUpperCase();
  }

  const valid = form.nombre.trim() && form.email.trim() && form.asignaturasIds.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4">
      <div className="bg-card rounded-2xl border border-border shadow-2xl w-full max-w-lg p-6 overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-foreground font-semibold">{initial.nombre ? "Editar docente" : "Nuevo docente"}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1 rounded"><X size={16} /></button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="text-xs text-muted-foreground block mb-1">Nombre completo</label>
              <input autoFocus value={form.nombre} onChange={e => setForm(f => ({ ...f, nombre: e.target.value, iniciales: autoIniciales(e.target.value) }))}
                className="w-full px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#0ED9B5] bg-background" placeholder="Ej. María González" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Especialidad</label>
              <input value={form.especialidad} onChange={e => setForm(f => ({ ...f, especialidad: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#0ED9B5] bg-background" placeholder="Ej. Física" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Correo institucional</label>
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-[#0ED9B5] bg-background" placeholder="docente@sandres.edu.ec" />
            </div>
          </div>

          <div>
            <label className="text-xs text-muted-foreground block mb-1.5">Color de avatar</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map(c => (
                <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                  className={`w-7 h-7 rounded-full ${c} transition-all ${form.color === c ? "ring-2 ring-offset-2 ring-[#0ED9B5]" : "opacity-60 hover:opacity-100"}`} />
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-muted-foreground block mb-1.5">Asignaturas que imparte</label>
            <div className="flex flex-wrap gap-1.5">
              {asignaturas.map(a => (
                <button key={a.id} onClick={() => toggleAsig(a.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${form.asignaturasIds.includes(a.id) ? "bg-[#0ED9B5] text-[#111C1C]" : "bg-muted text-muted-foreground hover:bg-accent"}`}>
                  {a.nombre}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-muted-foreground block mb-1.5">Grados asignados</label>
            <div className="flex flex-wrap gap-1.5">
              {GRADOS.map(g => (
                <button key={g} onClick={() => toggleGrado(g)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${(form.gradosIds as GradoNombre[]).includes(g) ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:bg-accent"}`}>
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <button onClick={onClose} className="flex-1 border border-border text-muted-foreground rounded-lg py-2 text-sm hover:bg-muted">Cancelar</button>
          <button onClick={() => { if (valid) { onSave(form); onClose(); } }} disabled={!valid}
            className="flex-1 bg-[#0ED9B5] text-[#111C1C] rounded-lg py-2 text-sm font-medium disabled:opacity-40 hover:bg-[#0ac9a7]">
            {initial.nombre ? "Guardar cambios" : "Agregar docente"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminDocentes() {
  const { docentes, asignaturas, addDocente, updateDocente, toggleDocenteActivo } = useAdmin();
  const [modal, setModal] = useState<"add" | Docente | null>(null);
  const [filterActivo, setFilterActivo] = useState<"todos" | "activos" | "inactivos">("activos");

  const filtered = docentes.filter(d =>
    filterActivo === "todos" ? true : filterActivo === "activos" ? d.activo : !d.activo
  );

  return (
    <div className="space-y-5">
      {modal === "add" && (
        <DocenteModal initial={EMPTY_FORM} asignaturas={asignaturas}
          onSave={d => addDocente(d)} onClose={() => setModal(null)} />
      )}
      {modal && modal !== "add" && (
        <DocenteModal initial={modal as Docente} asignaturas={asignaturas}
          onSave={d => updateDocente((modal as Docente).id, d)} onClose={() => setModal(null)} />
      )}

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-foreground text-xl font-semibold">Docentes</h1>
          <p className="text-muted-foreground text-sm">Agrega y gestiona los profesores del sistema</p>
        </div>
        <button onClick={() => setModal("add")}
          className="flex items-center gap-2 bg-[#0ED9B5] text-[#111C1C] px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#0ac9a7] transition-colors">
          <UserPlus size={15} /> Nuevo docente
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Activos", value: docentes.filter(d => d.activo).length, color: "text-[#0a9e85]" },
          { label: "Inactivos", value: docentes.filter(d => !d.activo).length, color: "text-amber-600" },
          { label: "Total registrados", value: docentes.length, color: "text-foreground" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-card rounded-xl border border-border shadow-sm p-4 text-center">
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
            <p className="text-muted-foreground text-sm mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-1">
        {(["todos","activos","inactivos"] as const).map(f => (
          <button key={f} onClick={() => setFilterActivo(f)}
            className={`px-3 py-1.5 rounded-lg text-sm capitalize transition-colors ${filterActivo===f?"bg-[#0ED9B5] text-[#111C1C] font-medium":"bg-muted text-muted-foreground hover:bg-accent"}`}>
            {f}
          </button>
        ))}
      </div>

      {/* Docentes grid */}
      <div className="grid grid-cols-2 gap-4">
        {filtered.map(d => {
          const asigNames = d.asignaturasIds.map(id => asignaturas.find(a => a.id === id)?.nombre).filter(Boolean);
          return (
            <div key={d.id} className={`bg-card rounded-xl border shadow-sm overflow-hidden transition-all ${d.activo ? "border-border" : "border-border opacity-60"}`}>
              <div className="flex items-center gap-3 p-4 border-b border-border bg-muted/20">
                <div className={`w-12 h-12 rounded-full ${d.color} flex items-center justify-center text-white text-base font-bold flex-shrink-0`}>{d.iniciales}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-foreground font-semibold truncate">{d.nombre}</p>
                  <p className="text-muted-foreground text-xs">{d.especialidad}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => setModal(d)} className="text-muted-foreground hover:text-[#34A6AA] p-1.5 rounded-lg hover:bg-[#E6F7F5] transition-colors"><Pencil size={14} /></button>
                  <button onClick={() => toggleDocenteActivo(d.id)}
                    className={`p-1.5 rounded-lg transition-colors ${d.activo ? "text-[#0ED9B5] hover:text-amber-600 hover:bg-amber-50" : "text-muted-foreground hover:text-[#0ED9B5] hover:bg-[#E6F7F5]"}`}>
                    {d.activo ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                  </button>
                </div>
              </div>

              <div className="p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Mail size={12} className="flex-shrink-0" />
                  <span className="truncate">{d.email}</span>
                </div>
                <div className="flex items-start gap-2 text-xs">
                  <BookOpen size={12} className="text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div className="flex flex-wrap gap-1">
                    {asigNames.map(n => (
                      <span key={n} className="bg-[#E6F7F5] text-[#34A6AA] border border-[#0ED9B5]/20 px-1.5 py-0.5 rounded-full">{n}</span>
                    ))}
                  </div>
                </div>
                <div className="flex items-start gap-2 text-xs">
                  <GraduationCap size={12} className="text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div className="flex flex-wrap gap-1">
                    {(d.gradosIds as GradoNombre[]).map(g => (
                      <span key={g} className="bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full">{g}</span>
                    ))}
                    {d.gradosIds.length === 0 && <span className="text-muted-foreground italic">Sin grados asignados</span>}
                  </div>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${d.activo ? "bg-[#D0F0EC] text-[#0a9e85] border-[#0ED9B5]/30" : "bg-muted text-muted-foreground border-border"}`}>
                    {d.activo ? "Activo" : "Inactivo"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="bg-card rounded-xl border border-border p-10 text-center">
          <p className="text-muted-foreground">No hay docentes en esta categoría.</p>
        </div>
      )}
    </div>
  );
}
