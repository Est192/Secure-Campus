import { createBrowserRouter, Navigate, Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { CampusLayout } from "../components/layout/CampusLayout";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { ResourcePage } from "./pages/ResourcePage";

function RequireAuth() {
  const { user, isRestoring } = useAuth();
  const location = useLocation();
  const { t } = useTranslation();

  if (isRestoring) {
    return <div aria-live="polite" className="sr-only" role="status">{t("login.restoringSession")}</div>;
  }

  if (!user) {
    return <Navigate replace state={{ from: location }} to="/login" />;
  }

  return <Outlet />;
}

export const router = createBrowserRouter([
  {
    element: <RequireAuth />,
    children: [
      {
        element: <CampusLayout />,
        children: [
          { path: "/", element: <DashboardPage /> },
          { path: "/:section", element: <ResourcePage /> },
          { path: "*", element: <Navigate replace to="/" /> },
        ],
      },
    ],
  },
  { path: "/login", element: <LoginPage /> },
]);