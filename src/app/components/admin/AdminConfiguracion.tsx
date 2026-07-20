import { useState } from "react";
import { useAdmin } from "../../data/AdminContext";
import { Calendar, Check, Lock, Unlock } from "lucide-react";

export function AdminConfiguracion() {
  const { aniosEscolares, setAnioActivo, anioActivo } = useAdmin();
  const [saved, setSaved] = useState(false);

  function handleSetActivo(id: string) {
    setAnioActivo(id);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-foreground text-xl font-semibold">Configuración institucional</h1>
        <p className="text-muted-foreground text-sm">Gestiona los años escolares y parámetros del sistema</p>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-3.5 border-b border-border bg-muted/30">
          <Calendar size={15} className="text-[#34A6AA]" />
          <h3 className="text-foreground">Años escolares</h3>
        </div>
        <div className="divide-y divide-border">
          {aniosEscolares.map(a => (
            <div key={a.id} className={`flex items-center gap-4 px-5 py-4 ${a.activo ? "bg-[#E6F7F5]/40" : ""}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${a.activo ? "bg-[#0ED9B5]" : "bg-muted"}`}>
                {a.activo ? <Unlock size={16} className="text-[#111C1C]" /> : <Lock size={16} className="text-muted-foreground" />}
              </div>
              <div className="flex-1">
                <p className="text-foreground font-semibold">{a.nombre}</p>
                <p className="text-muted-foreground text-xs">{a.inicio} → {a.fin}</p>
              </div>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${a.activo ? "bg-[#D0F0EC] text-[#0a9e85] border-[#0ED9B5]/30" : "bg-muted text-muted-foreground border-border"}`}>
                {a.activo ? "Activo" : "Cerrado"}
              </span>
              {!a.activo && (
                <button onClick={() => handleSetActivo(a.id)}
                  className="flex items-center gap-1.5 text-xs bg-[#0ED9B5] text-[#111C1C] px-3 py-1.5 rounded-lg hover:bg-[#0ac9a7] font-medium transition-colors">
                  {saved ? <><Check size={11} /> Activado</> : "Activar"}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm p-5">
        <h3 className="text-foreground mb-2">Parámetros académicos</h3>
        <div className="grid grid-cols-2 gap-4 mt-4">
          {[
            { label: "Escala de calificación", value: "0.0 – 5.0" },
            { label: "Nota mínima de aprobación", value: "3.0" },
            { label: "Bimestres por año", value: "4" },
            { label: "% máximo de inasistencias", value: "20%" },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between p-3 bg-muted/40 rounded-xl border border-border">
              <span className="text-muted-foreground text-sm">{label}</span>
              <span className="text-foreground font-semibold text-sm">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
