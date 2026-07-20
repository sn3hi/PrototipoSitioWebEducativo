import { useState } from "react";
import { AdminHeader } from "./AdminHeader";
import { AdminNav, AdminPage } from "./AdminNav";
import { AdminOverview } from "./AdminOverview";
import { AdminGrados } from "./AdminGrados";
import { AdminEstudiantes } from "./AdminEstudiantes";
import { AdminDocentes } from "./AdminDocentes";
import { AdminHistorial } from "./AdminHistorial";
import { AdminConfiguracion } from "./AdminConfiguracion";

export function AdminView() {
  const [page, setPage] = useState<AdminPage>("overview");

  function renderPage() {
    switch (page) {
      case "overview":      return <AdminOverview />;
      case "grados":        return <AdminGrados />;
      case "estudiantes":   return <AdminEstudiantes />;
      case "docentes":      return <AdminDocentes />;
      case "historial":     return <AdminHistorial />;
      case "configuracion": return <AdminConfiguracion />;
    }
  }

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      <AdminHeader />
      <AdminNav active={page} onChange={setPage} />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-6 py-6">
          {renderPage()}
        </div>
      </main>
    </div>
  );
}
