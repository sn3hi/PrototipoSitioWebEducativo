import { useState, useRef, useCallback } from "react";
import { Plus, Trash2, Save, Check, Upload, X, ChevronLeft, AlertCircle, FileSpreadsheet, Pencil, Lock } from "lucide-react";
import { useApp } from "../../data/AppContext";
import { SECCIONES, Seccion, Bimestre, TipoActividad, gradeColor, TIPO_COLOR, weightedAvg, Activity } from "../../data/types";

const TIPOS: TipoActividad[] = ["Examen","Tarea","Proyecto","Participación","Laboratorio"];
const BIMESTRES: Bimestre[] = [1,2,3,4];

// ── Inline grade + comment editor ────────────────────────────────────────────
function GradeCell({ nota, comentario, onChange, disabled }: {
  nota: number | null; comentario: string;
  onChange: (n: number | null, c: string) => void;
  disabled: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [rawNota, setRawNota] = useState("");
  const [rawComent, setRawComent] = useState("");

  function open() {
    if (disabled) return;
    setRawNota(nota !== null ? String(nota) : "");
    setRawComent(comentario);
    setEditing(true);
  }
  function commit() {
    const n = parseFloat(rawNota.replace(",","."));
    onChange(!rawNota.trim() ? null : isNaN(n) ? nota : Math.min(5, Math.max(0, Math.round(n*100)/100)), rawComent);
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="flex flex-col gap-1 min-w-[140px]">
        <input autoFocus value={rawNota} onChange={e => setRawNota(e.target.value)}
          onKeyDown={e => { if (e.key==="Enter") commit(); if (e.key==="Escape") setEditing(false); }}
          placeholder="0–5" className="w-full text-center py-1 px-2 rounded-lg border-2 border-[#0ED9B5] bg-white text-sm font-semibold focus:outline-none" />
        <input value={rawComent} onChange={e => setRawComent(e.target.value)}
          placeholder="Comentario..." className="w-full py-1 px-2 rounded-lg border border-border bg-white text-xs focus:outline-none focus:border-[#0ED9B5]" />
        <div className="flex gap-1">
          <button onClick={commit} className="flex-1 bg-[#0ED9B5] text-[#111C1C] rounded-lg py-0.5 text-xs font-medium"><Check size={10} /></button>
          <button onClick={() => setEditing(false)} className="flex-1 bg-muted text-muted-foreground rounded-lg py-0.5 text-xs"><X size={10} /></button>
        </div>
      </div>
    );
  }

  return (
    <div onClick={open} className={`group flex flex-col items-center gap-0.5 ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}>
      <span className={`text-sm font-bold border rounded-lg px-3 py-1 min-w-[52px] text-center transition-all ${gradeColor(nota)} ${!disabled ? "group-hover:ring-2 group-hover:ring-[#0ED9B5]/40" : ""}`}>
        {nota !== null ? nota.toFixed(1) : "—"}
      </span>
      {comentario && <span className="text-muted-foreground text-xs max-w-[100px] truncate text-center">{comentario}</span>}
      {!disabled && <Pencil size={9} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />}
    </div>
  );
}

// ── Add/Edit activity modal ───────────────────────────────────────────────────
function ActivityModal({ seccion, bimestre, periodoId, existing, onSave, onClose }: {
  seccion: Seccion; bimestre: Bimestre; periodoId: string;
  existing?: Activity;
  onSave: (data: { nombre: string; tipo: TipoActividad; porcentaje: number }) => void;
  onClose: () => void;
}) {
  const [nombre, setNombre] = useState(existing?.nombre ?? "");
  const [tipo, setTipo] = useState<TipoActividad>(existing?.tipo ?? "Examen");
  const [pct, setPct] = useState(String(existing?.porcentaje ?? 30));

  function submit() {
    if (!nombre.trim()) return;
    const p = parseInt(pct);
    onSave({ nombre: nombre.trim(), tipo, porcentaje: isNaN(p) ? 30 : Math.min(100, Math.max(1,p)) });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4">
      <div className="bg-card rounded-2xl border border-border shadow-2xl w-full max-w-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-foreground font-semibold">{existing ? "Editar" : "Nueva"} actividad · B{bimestre}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1 rounded"><X size={16} /></button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Nombre</label>
            <input autoFocus value={nombre} onChange={e => setNombre(e.target.value)} onKeyDown={e => e.key==="Enter" && submit()}
              className="w-full px-3 py-2 rounded-lg border border-border bg-input-background text-sm focus:outline-none focus:ring-2 focus:ring-[#0ED9B5]" placeholder="Ej. Examen bimestral 3" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Tipo</label>
            <div className="flex flex-wrap gap-1.5">
              {TIPOS.map(t => (
                <button key={t} onClick={() => setTipo(t)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${tipo===t ? "bg-[#0ED9B5] text-[#111C1C]" : "bg-muted text-muted-foreground hover:bg-accent"}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Porcentaje (%)</label>
            <input type="number" min={1} max={100} value={pct} onChange={e => setPct(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-input-background text-sm focus:outline-none focus:ring-2 focus:ring-[#0ED9B5]" />
          </div>
        </div>
        <div className="flex gap-2 mt-5">
          <button onClick={onClose} className="flex-1 border border-border text-muted-foreground rounded-lg py-2 text-sm hover:bg-muted transition-colors">Cancelar</button>
          <button onClick={submit} disabled={!nombre.trim()} className="flex-1 bg-[#0ED9B5] text-[#111C1C] rounded-lg py-2 text-sm font-medium hover:bg-[#0ac9a7] disabled:opacity-40 transition-colors">
            {existing ? "Guardar" : "Agregar"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Excel import modal ────────────────────────────────────────────────────────
function ImportModal({ seccion, bimestre, onClose }: { seccion: Seccion; bimestre: Bimestre; onClose: () => void }) {
  const { importGrades } = useApp();
  const [status, setStatus] = useState<"idle"|"loading"|"done">("idle");
  const [result, setResult] = useState<{ imported: number; errors: string[] } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const MOCK_ROWS = [
    { nombre: "Sofía Ramírez", actividad: "Examen", nota: 4.5, comentario: "Excelente" },
    { nombre: "Andrés Molina", actividad: "Examen", nota: 3.8 },
    { nombre: "EstudianteXYZ", actividad: "Examen", nota: 6.0 }, // error: out of range
    { nombre: "No existe",     actividad: "Examen", nota: 3.0 }, // error: not found
  ];

  function simulate() {
    setStatus("loading");
    setTimeout(() => {
      const res = importGrades(MOCK_ROWS, seccion, bimestre);
      setResult(res);
      setStatus("done");
    }, 1200);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4">
      <div className="bg-card rounded-2xl border border-border shadow-2xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FileSpreadsheet size={18} className="text-emerald-600" />
            <h3 className="text-foreground font-semibold">Importar notas (.xlsx)</h3>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1 rounded"><X size={16} /></button>
        </div>

        {status === "idle" && (
          <div className="space-y-4">
            <div className="bg-[#E6F7F5] border border-[#0ED9B5]/30 rounded-xl p-4 text-sm text-[#111C1C]/80">
              <p className="font-medium mb-1">Formato requerido (columnas):</p>
              <code className="text-xs bg-white px-2 py-1 rounded border border-border block">Nombre | Actividad | Nota (0–5) | Comentario</code>
              <p className="mt-2 text-xs text-muted-foreground">El sistema valida el rango de notas y coincidencia de nombres/actividades. Los errores se reportan por fila.</p>
            </div>
            <div
              className="border-2 border-dashed border-[#0ED9B5]/40 rounded-xl p-8 text-center cursor-pointer hover:bg-[#E6F7F5]/50 transition-colors"
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={24} className="text-[#34A6AA] mx-auto mb-2" />
              <p className="text-foreground text-sm font-medium">Arrastra el archivo aquí o haz clic</p>
              <p className="text-muted-foreground text-xs mt-1">Solo archivos .xlsx</p>
              <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={simulate} />
            </div>
            <p className="text-xs text-muted-foreground text-center">Demo: se usarán datos de ejemplo para simular la importación.</p>
            <button onClick={simulate} className="w-full bg-[#0ED9B5] text-[#111C1C] rounded-lg py-2 text-sm font-medium hover:bg-[#0ac9a7] transition-colors">
              Simular importación (demo)
            </button>
          </div>
        )}

        {status === "loading" && (
          <div className="text-center py-10">
            <div className="w-8 h-8 border-4 border-[#0ED9B5] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-foreground text-sm">Validando y procesando archivo…</p>
          </div>
        )}

        {status === "done" && result && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 p-3 rounded-xl bg-[#D0F0EC] border border-[#0ED9B5]/30">
              <Check size={16} className="text-[#0a9e85]" />
              <p className="text-[#0a9e85] text-sm font-medium">{result.imported} notas importadas correctamente.</p>
            </div>
            {result.errors.length > 0 && (
              <div className="bg-red-50 border border-[#FF6B6B]/30 rounded-xl p-3">
                <p className="text-[#FF6B6B] text-sm font-medium mb-2 flex items-center gap-1"><AlertCircle size={14} /> {result.errors.length} error(es) encontrado(s):</p>
                <ul className="space-y-1">
                  {result.errors.map((e, i) => <li key={i} className="text-red-700 text-xs">• {e}</li>)}
                </ul>
              </div>
            )}
            <button onClick={onClose} className="w-full bg-[#0ED9B5] text-[#111C1C] rounded-lg py-2 text-sm font-medium hover:bg-[#0ac9a7] transition-colors">Cerrar</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export function TeacherGrades() {
  const { students, activities, grades, upsertGrade, addActivity, updateActivity, deleteActivity, isPeriodActive, activePeriod } = useApp();
  const [seccion, setSeccion] = useState<Seccion>("3ro A");
  const [bimestre, setBimestre] = useState<Bimestre>(3);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modal, setModal] = useState<"add"|"edit"|"import"|null>(null);
  const [editAct, setEditAct] = useState<Activity | null>(null);
  const [saved, setSaved] = useState(false);

  const secStudents = students[seccion];
  const secActs = activities.filter(a => a.seccion === seccion);
  const bimActs = secActs.filter(a => a.bimestre === bimestre);
  const selectedStudent = secStudents.find(s => s.id === selectedId);

  function gradeOf(studentId: string, actId: string) {
    return grades.find(g => g.actividadId === actId && g.studentId === studentId) ?? null;
  }

  function handleSave() { setSaved(true); setTimeout(() => setSaved(false), 2000); }

  // ── Student detail ──────────────────────────────────────────────────────────
  if (selectedStudent) {
    const stGrades = secActs.map(act => ({ act, entry: gradeOf(selectedStudent.id, act.id) }));

    return (
      <div className="space-y-5">
        {modal === "add" && <ActivityModal seccion={seccion} bimestre={bimestre} periodoId={activePeriod.id} onSave={d => addActivity({ ...d, bimestre, seccion, periodoId: activePeriod.id })} onClose={() => setModal(null)} />}
        {modal === "edit" && editAct && <ActivityModal seccion={seccion} bimestre={bimestre} periodoId={activePeriod.id} existing={editAct} onSave={d => updateActivity(editAct.id, d)} onClose={() => setModal(null)} />}

        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full ${selectedStudent.color} flex items-center justify-center text-white font-semibold`}>{selectedStudent.iniciales}</div>
            <div>
              <h1 className="text-foreground">{selectedStudent.nombre}</h1>
              <p className="text-muted-foreground text-sm">{selectedStudent.id} · Sección {seccion} · Matemáticas</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setSelectedId(null)} className="flex items-center gap-1.5 border border-border text-muted-foreground px-3 py-2 rounded-lg text-sm hover:bg-muted">
              <ChevronLeft size={14} /> Lista
            </button>
            <button onClick={handleSave} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${saved ? "bg-emerald-600 text-white" : "bg-[#0ED9B5] text-[#111C1C] hover:bg-[#0ac9a7]"}`}>
              {saved ? <><Check size={14} /> Guardado</> : <><Save size={14} /> Guardar</>}
            </button>
          </div>
        </div>

        {/* Promedios por bimestre */}
        <div className="grid grid-cols-5 gap-3">
          {BIMESTRES.map(b => {
            const avg = weightedAvg(grades, secActs.filter(a => a.bimestre === b), selectedStudent.id);
            return (
              <div key={b} className={`rounded-xl border-2 p-3 text-center ${avg !== null ? gradeColor(avg) : "border-border bg-muted/30 text-muted-foreground"}`}>
                <p className="text-xs font-medium mb-1 opacity-70">Bimestre {b}</p>
                <p className="text-xl font-bold">{avg?.toFixed(2) ?? "—"}</p>
              </div>
            );
          })}
          <div className={`rounded-xl border-2 p-3 text-center ${weightedAvg(grades, secActs, selectedStudent.id) !== null ? gradeColor(weightedAvg(grades, secActs, selectedStudent.id)) : "border-border bg-muted/30 text-muted-foreground"}`}>
            <p className="text-xs font-medium mb-1 opacity-70">Definitiva</p>
            <p className="text-xl font-bold">{weightedAvg(grades, secActs, selectedStudent.id)?.toFixed(2) ?? "—"}</p>
          </div>
        </div>

        {/* Activities per bimestre */}
        {BIMESTRES.map(b => {
          const bActs = secActs.filter(a => a.bimestre === b);
          const bAvg = weightedAvg(grades, bActs, selectedStudent.id);
          const closed = !isPeriodActive;
          return (
            <div key={b} className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-muted/30">
                <div className="flex items-center gap-3">
                  <h3 className="text-foreground">Bimestre {b}</h3>
                  {bAvg !== null && <span className={`text-sm font-bold border rounded-lg px-2.5 py-0.5 ${gradeColor(bAvg)}`}>Promedio: {bAvg.toFixed(2)}</span>}
                  {closed && <span className="flex items-center gap-1 text-xs text-muted-foreground"><Lock size={11} /> Período cerrado</span>}
                </div>
                {!closed && (
                  <button onClick={() => { setBimestre(b as Bimestre); setModal("add"); }}
                    className="flex items-center gap-1.5 text-xs text-[#34A6AA] border border-[#34A6AA]/30 px-3 py-1.5 rounded-lg hover:bg-[#E6F7F5] transition-colors">
                    <Plus size={12} /> Agregar actividad
                  </button>
                )}
              </div>
              {bActs.length === 0 ? (
                <p className="px-5 py-5 text-muted-foreground text-sm text-center">Sin actividades.</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground text-xs">
                      <th className="text-left px-5 py-2 font-medium">Actividad</th>
                      <th className="text-center px-3 py-2 font-medium">Tipo</th>
                      <th className="text-center px-3 py-2 font-medium">%</th>
                      <th className="text-center px-4 py-2 font-medium">Nota · Comentario</th>
                      {!closed && <th className="w-10 px-3 py-2" />}
                    </tr>
                  </thead>
                  <tbody>
                    {bActs.map((act, i) => {
                      const entry = gradeOf(selectedStudent.id, act.id);
                      return (
                        <tr key={act.id} className={`border-b border-border last:border-0 ${i%2===0?"":"bg-muted/10"}`}>
                          <td className="px-5 py-3 text-foreground font-medium">{act.nombre}</td>
                          <td className="px-3 py-3 text-center">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TIPO_COLOR[act.tipo]}`}>{act.tipo}</span>
                          </td>
                          <td className="px-3 py-3 text-center text-muted-foreground text-sm">{act.porcentaje}%</td>
                          <td className="px-4 py-2 text-center">
                            <GradeCell nota={entry?.nota ?? null} comentario={entry?.comentario ?? ""} disabled={closed}
                              onChange={(n, c) => upsertGrade(selectedStudent.id, act.id, n, c)} />
                          </td>
                          {!closed && (
                            <td className="px-3 py-3 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <button onClick={() => { setEditAct(act); setBimestre(b as Bimestre); setModal("edit"); }} className="text-muted-foreground hover:text-[#34A6AA] p-1 rounded transition-colors"><Pencil size={13} /></button>
                                <button onClick={() => deleteActivity(act.id, act.periodoId)} className="text-muted-foreground hover:text-[#FF6B6B] p-1 rounded transition-colors"><Trash2 size={13} /></button>
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // ── List view ───────────────────────────────────────────────────────────────
  return (
    <div className="space-y-5">
      {modal === "add" && <ActivityModal seccion={seccion} bimestre={bimestre} periodoId={activePeriod.id} onSave={d => addActivity({ ...d, bimestre, seccion, periodoId: activePeriod.id })} onClose={() => setModal(null)} />}
      {modal === "import" && <ImportModal seccion={seccion} bimestre={bimestre} onClose={() => setModal(null)} />}

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-foreground">Calificaciones</h1>
          <p className="text-muted-foreground text-sm">Matemáticas · Escala 0–5 · Haz clic en un estudiante para editar</p>
        </div>
        <div className="flex gap-2">
          {isPeriodActive && (
            <button onClick={() => setModal("import")} className="flex items-center gap-2 border border-[#34A6AA]/30 text-[#34A6AA] px-3 py-2 rounded-lg text-sm hover:bg-[#E6F7F5] transition-colors">
              <FileSpreadsheet size={14} /> Importar .xlsx
            </button>
          )}
          <button onClick={handleSave} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${saved ? "bg-emerald-600 text-white" : "bg-[#0ED9B5] text-[#111C1C] hover:bg-[#0ac9a7]"}`}>
            {saved ? <><Check size={14} /> Guardado</> : <><Save size={14} /> Guardar</>}
          </button>
        </div>
      </div>

      {/* Controles */}
      <div className="bg-card rounded-xl border border-border shadow-sm p-4 flex flex-wrap items-center gap-3">
        <span className="text-muted-foreground text-sm">Sección:</span>
        <div className="flex gap-1">
          {SECCIONES.map(s => (
            <button key={s} onClick={() => setSeccion(s)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${seccion===s ? "bg-[#0ED9B5] text-[#111C1C] font-medium" : "bg-muted text-muted-foreground hover:bg-accent"}`}>{s}</button>
          ))}
        </div>
        <div className="w-px h-6 bg-border" />
        <span className="text-muted-foreground text-sm">Ver bimestre:</span>
        <div className="flex gap-1">
          {BIMESTRES.map(b => (
            <button key={b} onClick={() => setBimestre(b)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${bimestre===b ? "bg-[#0ED9B5] text-[#111C1C] font-medium" : "bg-muted text-muted-foreground hover:bg-accent"}`}>B{b}</button>
          ))}
        </div>
        {isPeriodActive && (
          <button onClick={() => setModal("add")} className="ml-auto flex items-center gap-1.5 text-xs text-[#34A6AA] border border-[#34A6AA]/30 px-3 py-1.5 rounded-lg hover:bg-[#E6F7F5] transition-colors">
            <Plus size={12} /> Agregar actividad a B{bimestre}
          </button>
        )}
      </div>

      {!isPeriodActive && (
        <div className="flex items-center gap-3 bg-muted border border-border rounded-xl px-4 py-3">
          <Lock size={15} className="text-muted-foreground flex-shrink-0" />
          <p className="text-muted-foreground text-sm">El período está <strong>cerrado</strong>. Los registros son de solo lectura (RF-20).</p>
        </div>
      )}

      {/* Activities header for bimestre */}
      {bimActs.length > 0 && (
        <div className="bg-[#E6F7F5] border border-[#0ED9B5]/30 rounded-xl px-4 py-3 flex flex-wrap gap-3">
          {bimActs.map(act => (
            <span key={act.id} className={`text-xs px-2.5 py-1 rounded-full font-medium border ${TIPO_COLOR[act.tipo]}`}>
              {act.nombre} · {act.porcentaje}%
            </span>
          ))}
        </div>
      )}

      {/* Student table */}
      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-muted-foreground text-xs">
              <th className="text-left px-5 py-3 font-medium">#</th>
              <th className="text-left px-5 py-3 font-medium">Estudiante</th>
              {bimActs.map(act => (
                <th key={act.id} className="text-center px-2 py-3 font-medium w-24">
                  <div className="leading-tight">
                    <div className="truncate max-w-[80px] mx-auto">{act.nombre.split(":")[0]}</div>
                    <div className="text-[10px] opacity-60">{act.porcentaje}%</div>
                  </div>
                </th>
              ))}
              <th className="text-center px-3 py-3 font-medium w-20">Prom. B{bimestre}</th>
              <th className="text-center px-3 py-3 font-medium w-20">Definitiva</th>
            </tr>
          </thead>
          <tbody>
            {secStudents.map((st, idx) => {
              const bimAvg = weightedAvg(grades, bimActs, st.id);
              const total  = weightedAvg(grades, secActs, st.id);
              return (
                <tr key={st.id} onClick={() => setSelectedId(st.id)}
                  className={`border-b border-border last:border-0 cursor-pointer hover:bg-[#E6F7F5]/50 transition-colors ${idx%2===0?"":"bg-muted/10"}`}>
                  <td className="px-5 py-2.5 text-muted-foreground text-xs">{idx+1}</td>
                  <td className="px-5 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-full ${st.color} flex items-center justify-center text-white text-xs font-semibold flex-shrink-0`}>{st.iniciales}</div>
                      <span className="text-foreground font-medium">{st.nombre}</span>
                    </div>
                  </td>
                  {bimActs.map(act => {
                    const entry = gradeOf(st.id, act.id);
                    return (
                      <td key={act.id} className="px-2 py-2.5 text-center">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${gradeColor(entry?.nota ?? null)}`}>
                          {entry?.nota?.toFixed(1) ?? "—"}
                        </span>
                      </td>
                    );
                  })}
                  <td className="px-3 py-2.5 text-center">
                    <span className={`text-sm font-bold border rounded-lg px-2 py-0.5 ${gradeColor(bimAvg)}`}>{bimAvg?.toFixed(2) ?? "—"}</span>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className={`text-sm font-bold border rounded-lg px-2 py-0.5 ${gradeColor(total)}`}>{total?.toFixed(2) ?? "—"}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="px-5 py-3 border-t border-border bg-muted/20 flex justify-between text-xs text-muted-foreground">
          <span>{secStudents.length} estudiantes · {seccion}</span>
          <span>Promedio sección B{bimestre}:&nbsp;
            <strong className="text-foreground">
              {(() => { const avgs = secStudents.map(s => weightedAvg(grades, bimActs, s.id)).filter(Boolean) as number[]; return avgs.length ? (avgs.reduce((a,b)=>a+b,0)/avgs.length).toFixed(2) : "—"; })()}
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
}
