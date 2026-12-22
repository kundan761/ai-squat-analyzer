
import type { ReactNode } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import type { Page } from "./Sidebar";

interface DashboardLayoutProps {
  children: ReactNode;
  activePage: Page;
  onNavigate: (page: Page) => void;
  backendOnline: boolean | null;
}

export default function DashboardLayout({
  children,
  activePage,
  onNavigate,
  backendOnline,
}: DashboardLayoutProps) {
  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
      />

      <main className="main-area">
        <Header
          activePage={activePage}
          backendOnline={backendOnline}
        />

        <div className="page-content">
          {children}
        </div>

        <footer className="main-footer">
          <span>SquatAI © {new Date().getFullYear()}</span>
          <span>AI-powered movement analysis</span>
        </footer>
      </main>
    </div>
  );
}
