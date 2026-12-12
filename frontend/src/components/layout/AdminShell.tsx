import { useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { AdminSidebar } from "./AdminSidebar";
import { AdminTopbar } from "./AdminTopbar";

export function AdminShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const dashboard = useLocation().pathname === "/panel";
  return (
    <div className={`app-layout ${collapsed ? "sidebar-collapsed" : ""}`}>
      <AdminSidebar onCollapse={() => setCollapsed(true)} />
      <div className="app-main">
        <AdminTopbar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
        <main className={`page-content ${dashboard ? "dashboard-content" : ""}`}>{children}</main>
        <footer className="app-footer">
          <span>ResiDesk © 2026</span>
          <span>Datos de ejemplo · No se envían correos</span>
        </footer>
      </div>
    </div>
  );
}
