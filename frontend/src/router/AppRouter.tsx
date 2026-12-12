import { useEffect } from "react";
import { Outlet, Route, Routes, useLocation } from "react-router-dom";
import { AdminShell } from "@/components/layout/AdminShell";
import { ResidentShell } from "@/components/layout/ResidentShell";
import { NotFound } from "./NotFound";
import { Page } from "./Page";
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
            <AdminShell>
              <Outlet />
            </AdminShell>
          }
        >
          {adminRoutes.map(toRoute)}
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route
          element={
            <ResidentShell>
              <Outlet />
            </ResidentShell>
          }
        >
          {residentRoutes.map(toRoute)}
        </Route>
        {publicRoutes.map(toRoute)}
      </Routes>
    </>
  );
}
