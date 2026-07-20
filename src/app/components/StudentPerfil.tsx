import { User, Mail, Phone, MapPin, Calendar, Users, School, BookOpen } from "lucide-react";

export function StudentPerfil() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-foreground">Mi Perfil</h1>
        <p className="text-muted-foreground text-sm">Información académica y datos personales</p>
      </div>

      {/* Card estudiante */}
      <div className="bg-card rounded-xl border border-border shadow-sm p-6">
        <div className="flex items-center gap-5 mb-6">
          <div className="w-20 h-20 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground font-bold" style={{ fontSize: "1.75rem" }}>
            SR
          </div>
          <div>
            <h2 className="text-foreground">Sofía Ramírez Delgado</h2>
            <p className="text-muted-foreground text-sm">Código: EST-2023-0142</p>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="bg-emerald-50 text-emerald-700 text-xs font-medium px-3 py-1 rounded-full">Estudiante activa</span>
              <span className="bg-blue-50 text-blue-700 text-xs font-medium px-3 py-1 rounded-full">3ro de Bachillerato</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Mail,     label: "Correo institucional", value: "s.ramirez@colegio-sanandres.edu" },
            { icon: Phone,    label: "Teléfono",              value: "+593 98 765 4321" },
            { icon: Calendar, label: "Fecha de nacimiento",   value: "14 de marzo, 2008 (17 años)" },
            { icon: MapPin,   label: "Domicilio",             value: "Quito, Pichincha" },
            { icon: School,   label: "Colegio",               value: "Colegio San Andrés" },
            { icon: BookOpen, label: "Sección",               value: "3ro de Bachillerato · Sección A" },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Icon size={14} className="text-primary" />
              </div>
              <div>
                <p className="text-muted-foreground text-xs">{label}</p>
                <p className="text-foreground text-sm">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Representantes legales */}
      <div className="bg-card rounded-xl border border-border shadow-sm p-6">
        <div className="flex items-center gap-2 mb-4">
          <Users size={16} className="text-muted-foreground" />
          <h3 className="text-foreground">Representantes legales</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            { nombre: "Carlos Ramírez", parentesco: "Padre", telefono: "+593 99 111 2233", correo: "c.ramirez@gmail.com" },
            { nombre: "Elena Delgado", parentesco: "Madre",  telefono: "+593 98 444 5566", correo: "e.delgado@gmail.com" },
          ].map(r => (
            <div key={r.nombre} className="p-4 rounded-xl border border-border">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
                  <User size={16} className="text-muted-foreground" />
                </div>
                <div>
                  <p className="text-foreground text-sm font-medium">{r.nombre}</p>
                  <p className="text-muted-foreground text-xs">{r.parentesco}</p>
                </div>
              </div>
              <div className="space-y-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-2"><Phone size={11} /> {r.telefono}</div>
                <div className="flex items-center gap-2"><Mail size={11} /> {r.correo}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Resumen académico */}
      <div className="bg-card rounded-xl border border-border shadow-sm p-6">
        <h3 className="text-foreground mb-4">Resumen académico</h3>
        <div className="grid grid-cols-3 gap-4 mb-5">
          {[
            { label: "Promedio actual", value: "8.6", sub: "3er Bimestre" },
            { label: "Promedio histórico", value: "8.4", sub: "1ro y 2do bachillerato" },
            { label: "Conducta", value: "9.5", sub: "Muy satisfactorio" },
          ].map(({ label, value, sub }) => (
            <div key={label} className="text-center p-4 rounded-xl border border-border">
              <p className="text-2xl font-semibold text-foreground">{value}</p>
              <p className="text-foreground text-sm mt-0.5">{label}</p>
              <p className="text-muted-foreground text-xs mt-0.5">{sub}</p>
            </div>
          ))}
        </div>
        <div>
          <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
            <span>Avance del bachillerato</span>
            <span>3ro de 3 años (80% completado)</span>
          </div>
          <div className="h-2.5 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: "80%" }} />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>Ingreso: Sep 2023</span>
            <span>Graduación esperada: Jul 2026</span>
          </div>
        </div>
      </div>
    </div>
  );
}
