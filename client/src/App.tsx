
import { useEffect, useState } from "react";

import DashboardLayout from "./components/layout/DashboardLayout";
import type { Page } from "./components/layout/Sidebar";

import Dashboard from "./pages/Dashboard";
import Analysis from "./pages/Analysis";
import History from "./pages/History";
import Instructions from "./pages/Instructions";

export default function App() {
  const [activePage, setActivePage] =
    useState<Page>("dashboard");

  const [backendOnline, setBackendOnline] =
    useState<boolean | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function checkBackend() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/health"
        );

        if (!response.ok) {
          throw new Error("Backend is unavailable.");
        }

        if (isMounted) {
          setBackendOnline(true);
        }
      } catch {
        if (isMounted) {
          setBackendOnline(false);
        }
      }
    }

    checkBackend();

    return () => {
      isMounted = false;
    };
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return (
          <Dashboard
            onNavigate={setActivePage}
            backendOnline={backendOnline}
          />
        );

      case "analysis":
        return <Analysis />;

      case "history":
        return <History />;

      case "instructions":
        return <Instructions />;

      default:
        return (
          <Dashboard
            onNavigate={setActivePage}
            backendOnline={backendOnline}
          />
        );
    }
  };

  return (
    <DashboardLayout
      activePage={activePage}
      onNavigate={setActivePage}
      backendOnline={backendOnline}
    >
      {renderPage()}
    </DashboardLayout>
  );
}
