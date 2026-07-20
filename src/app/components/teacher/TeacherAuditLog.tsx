import { useApp } from "../../data/AppContext";
import { ClipboardList } from "lucide-react";

const ACTION_COLORS: Record<string, string> = {
  MODIFICAR_NOTA:      "bg-[#E6F7F5] text-[#34A6AA] border-[#0ED9B5]/30",
  AGREGAR_ACTIVIDAD:   "bg-violet-50 text-violet-700 border-violet-200",
  ELIMINAR_ACTIVIDAD:  "bg-red-50 text-[#FF6B6B] border-[#FF6B6B]/30",
  EDITAR_ACTIVIDAD:    "bg-amber-50 text-amber-700 border-amber-200",
  IMPORTAR_NOTAS:      "bg-emerald-50 text-emerald-700 border-emerald-200",
  REGISTRAR_SESION:    "bg-[#D0F0EC] text-[#0a9e85] border-[#0ED9B5]/20",
  CORREGIR_SESION:     "bg-amber-50 text-amber-700 border-amber-200",
  AGREGAR_ESTUDIANTE:  "bg-indigo-50 text-indigo-700 border-indigo-200",
  ELIMINAR_ESTUDIANTE: "bg-red-50 text-[#FF6B6B] border-[#FF6B6B]/30",
};

function fmt(ts: string) {
  try { return new Date(ts).toLocaleString("es-EC", { dateStyle: "medium", timeStyle: "short" }); }
  catch { return ts; }
}

export function TeacherAuditLog() {
  const { auditLog } = useApp();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-foreground">Bitácora de cambios</h1>
        <p className="text-muted-foreground text-sm">RF-22 · Registro de todas las acciones realizadas en el sistema</p>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-3.5 border-b border-border bg-muted/30">
          <ClipboardList size={15} className="text-[#34A6AA]" />
          <h3 className="text-foreground">{auditLog.length} registros</h3>
        </div>

        {auditLog.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <ClipboardList size={28} className="text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">No hay acciones registradas aún.</p>
            <p className="text-muted-foreground text-xs mt-1">Las acciones aparecen aquí en tiempo real.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/20 text-muted-foreground text-xs">
                <th className="text-left px-5 py-2.5 font-medium">Fecha y hora</th>
                <th className="text-left px-3 py-2.5 font-medium">Usuario</th>
                <th className="text-left px-3 py-2.5 font-medium">Acción</th>
                <th className="text-left px-3 py-2.5 font-medium">Detalle</th>
                <th className="text-left px-3 py-2.5 font-medium">Antes</th>
                <th className="text-left px-3 py-2.5 font-medium">Después</th>
              </tr>
            </thead>
            <tbody>
              {auditLog.map((e, i) => (
                <tr key={e.id} className={`border-b border-border last:border-0 ${i%2===0?"":"bg-muted/10"}`}>
                  <td className="px-5 py-2.5 text-muted-foreground text-xs whitespace-nowrap">{fmt(e.timestamp)}</td>
                  <td className="px-3 py-2.5 text-foreground text-xs font-medium">{e.usuario}</td>
                  <td className="px-3 py-2.5">
                    <span className={`text-xs font-medium border px-2 py-0.5 rounded-full ${ACTION_COLORS[e.accion] ?? "bg-muted text-muted-foreground border-border"}`}>
                      {e.accion.replace(/_/g," ")}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-foreground text-xs max-w-[200px] truncate" title={e.detalle}>{e.detalle}</td>
                  <td className="px-3 py-2.5 text-muted-foreground text-xs font-mono max-w-[80px] truncate" title={e.antes}>{e.antes || "—"}</td>
                  <td className="px-3 py-2.5 text-[#0a9e85] text-xs font-mono max-w-[80px] truncate" title={e.despues}>{e.despues || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
