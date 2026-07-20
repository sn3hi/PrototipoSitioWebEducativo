import { useState } from "react";
import { Plus, X, Check, BookOpen, Link, Unlink } from "lucide-react";
import { useAdmin } from "../../data/AdminContext";
import { GRADOS, GradoNombre } from "../../data/adminTypes";

export function AdminGrados() {
  const { asignaturas, gradoLinks, linkAsignaturaGrado, unlinkAsignaturaGrado, docentes } = useAdmin();
  const [selectedGrado, setSelectedGrado] = useState<GradoNombre>(GRADOS[4]); // 2do BGU default
  const [newHoras, setNewHoras] = useState<Record<string, number>>({});
  const [savedId, setSavedId] = useState<string | null>(null);

  const linkedAsigs = gradoLinks.filter(l => l.gradoNombre === selectedGrado);
  const linkedIds = new Set(linkedAsigs.map(l => l.asignaturaId));
  const unlinkedAsigs = asignaturas.filter(a => !linkedIds.has(a.id));

  function handleLink(asigId: string) {
    const horas = newHoras[asigId] ?? 4;
    linkAsignaturaGrado(selectedGrado, asigId, horas);
    setSavedId(asigId);
    setTimeout(() => setSavedId(null), 1800);
  }

  function docenteForAsig(asigId: string) {
    return docentes.find(d => d.asignaturasIds.includes(asigId) && d.activo);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-foreground text-xl font-semibold">Grados y asignaturas</h1>
        <p className="text-muted-foreground text-sm">Relaciona las asignaturas con los grados en los que se cursan</p>
      </div>

      {/* Grado selector */}
      <div className="bg-card rounded-xl border border-border shadow-sm p-4">
        <p className="text-muted-foreground text-xs mb-3">Selecciona un grado académico</p>
        <div className="flex flex-wrap gap-2">
          {["EGB","BGU"].map(nivel => (
            <div key={nivel} className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground font-medium w-8">{nivel}</span>
              {GRADOS.filter(g => g.includes(nivel)).map(g => (
                <button key={g} onClick={() => setSelectedGrado(g)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-colors font-medium ${selectedGrado === g ? "bg-[#0ED9B5] text-[#111C1C]" : "bg-muted text-muted-foreground hover:bg-accent"}`}>
                  {g.replace(` ${nivel}`, "")}
                </button>
              ))}
              {nivel === "EGB" && <div className="w-px h-6 bg-border mx-1" />}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4">
        {/* Linked asignaturas */}
        <div className="col-span-3 bg-card rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-3.5 border-b border-border bg-[#E6F7F5]/60">
            <Link size={14} className="text-[#34A6AA]" />
            <h3 className="text-foreground font-medium">Asignaturas en {selectedGrado}</h3>
            <span className="ml-auto text-xs font-bold text-[#34A6AA] bg-[#D0F0EC] border border-[#0ED9B5]/30 px-2 py-0.5 rounded-full">{linkedAsigs.length}</span>
          </div>

          {linkedAsigs.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <BookOpen size={28} className="text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">No hay asignaturas asignadas a este grado.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {linkedAsigs.map(link => {
                const asig = asignaturas.find(a => a.id === link.asignaturaId)!;
                const doc = docenteForAsig(asig.id);
                return (
                  <div key={asig.id} className="flex items-center gap-3 px-5 py-3.5">
                    <div className={`w-9 h-9 rounded-xl ${asig.color} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                      {asig.nombre.slice(0,2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground font-medium text-sm">{asig.nombre}</p>
                      <p className="text-muted-foreground text-xs">{asig.descripcion}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-center">
                        <p className="text-foreground text-sm font-semibold">{link.horasSemanales}</p>
                        <p className="text-muted-foreground text-[10px]">h/sem</p>
                      </div>
                      {doc ? (
                        <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-2 py-1 rounded-lg">
                          <div className={`w-5 h-5 rounded-full ${doc.color} flex items-center justify-center text-white text-[9px] font-bold`}>{doc.iniciales}</div>
                          {doc.nombre.split(" ")[0]} {doc.nombre.split(" ")[1]}
                        </div>
                      ) : (
                        <span className="hidden sm:block text-xs text-amber-600 bg-amber-50 border border-amber-200 px-2 py-1 rounded-lg">Sin docente</span>
                      )}
                      <button onClick={() => unlinkAsignaturaGrado(selectedGrado, asig.id)}
                        className="text-muted-foreground hover:text-[#FF6B6B] p-1.5 rounded-lg hover:bg-red-50 transition-colors">
                        <Unlink size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Available to add */}
        <div className="col-span-2 bg-card rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3.5 border-b border-border bg-muted/30">
            <Plus size={14} className="text-[#34A6AA]" />
            <h3 className="text-foreground font-medium text-sm">Agregar asignatura</h3>
          </div>
          {unlinkedAsigs.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <Check size={24} className="text-[#0ED9B5] mx-auto mb-2" />
              <p className="text-foreground text-sm font-medium">Todas asignadas</p>
              <p className="text-muted-foreground text-xs">Este grado tiene todas las asignaturas disponibles.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {unlinkedAsigs.map(asig => (
                <div key={asig.id} className="flex items-center gap-3 px-4 py-3">
                  <div className={`w-8 h-8 rounded-lg ${asig.color} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                    {asig.nombre.slice(0,2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-foreground text-sm font-medium">{asig.nombre}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <input type="number" min={1} max={10}
                        value={newHoras[asig.id] ?? 4}
                        onChange={e => setNewHoras(prev => ({ ...prev, [asig.id]: parseInt(e.target.value) || 4 }))}
                        className="w-10 text-center border border-border rounded text-xs py-0.5 focus:outline-none focus:ring-1 focus:ring-[#0ED9B5]" />
                      <span className="text-muted-foreground text-xs">h/sem</span>
                    </div>
                  </div>
                  <button onClick={() => handleLink(asig.id)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${savedId === asig.id ? "bg-emerald-600 text-white" : "bg-[#0ED9B5] text-[#111C1C] hover:bg-[#0ac9a7]"}`}>
                    {savedId === asig.id ? <Check size={11} /> : <Plus size={11} />}
                    {savedId === asig.id ? "Listo" : "Agregar"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Summary grid all grados */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border bg-muted/30">
          <h3 className="text-foreground">Resumen — todas las asignaturas por grado</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/20 text-muted-foreground text-xs">
                <th className="text-left px-5 py-2.5 font-medium">Asignatura</th>
                {GRADOS.map(g => (
                  <th key={g} className="text-center px-2 py-2.5 font-medium whitespace-nowrap">{g.replace(" EGB","").replace(" BGU","")}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {asignaturas.map((asig, i) => (
                <tr key={asig.id} className={`border-b border-border last:border-0 ${i%2===0?"":"bg-muted/10"}`}>
                  <td className="px-5 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded ${asig.color} flex-shrink-0`} />
                      <span className="text-foreground font-medium">{asig.nombre}</span>
                    </div>
                  </td>
                  {GRADOS.map(g => {
                    const link = gradoLinks.find(l => l.gradoNombre === g && l.asignaturaId === asig.id);
                    return (
                      <td key={g} className="px-2 py-2.5 text-center">
                        {link ? (
                          <span className="inline-flex items-center justify-center w-8 h-6 bg-[#D0F0EC] text-[#0a9e85] rounded text-[10px] font-bold border border-[#0ED9B5]/20">{link.horasSemanales}h</span>
                        ) : (
                          <span className="text-muted-foreground/30 text-lg">·</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
