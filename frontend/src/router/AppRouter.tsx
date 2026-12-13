import { useEffect } from "react";
import { Outlet, Route, Routes, useLocation } from "react-router-dom";
import { AdminShell } from "@/components/layout/AdminShell";
import { ResidentShell } from "@/components/layout/ResidentShell";
import { CopropiedadesProvider } from "@/context/CopropiedadesContext";
import { NotFound } from "./NotFound";
import { Page } from "./Page";
import { RequiereRol } from "./RequiereRol";
import { adminRoutes, publicRoutes, residentRoutes, type AppRoute } from "./routes";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const toRoute = (route: AppRoute) => (
  <Route key={route.path} path={route.path} element={<Page {...route} />} />
);

export function AppRouter() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route
          element={
            <RequiereRol rol="ADMINISTRADOR">
              <CopropiedadesProvider>
                <AdminShell>
                  <Outlet />
                </AdminShell>
              </CopropiedadesProvider>
            </RequiereRol>
          }
        >
          {adminRoutes.map(toRoute)}
        </Route>
        <Route
          element={
            <RequiereRol rol="RESIDENTE">
              <ResidentShell>
                <Outlet />
              </ResidentShell>
            </RequiereRol>
          }
        >
          {residentRoutes.map(toRoute)}
        </Route>
        {publicRoutes.map(toRoute)}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
