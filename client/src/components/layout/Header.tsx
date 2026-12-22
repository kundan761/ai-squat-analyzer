
import type { Page } from "./Sidebar";

interface HeaderProps {
  activePage: Page;
  backendOnline: boolean | null;
}

const pageTitles: Record<Page, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Your movement analysis workspace",
  },
  analysis: {
    title: "Video Analysis",
    subtitle: "Upload and analyze your squat technique",
  },
  history: {
    title: "Analysis History",
    subtitle: "Review your previous squat assessments",
  },
  instructions: {
    title: "Instructions",
    subtitle: "Learn how to get accurate squat analysis",
  },
};

export default function Header({
  activePage,
  backendOnline,
}: HeaderProps) {
  const page = pageTitles[activePage];

  return (
    <header className="top-header">
      <div className="header-heading">
        <h1>{page.title}</h1>
        <p>{page.subtitle}</p>
      </div>

      <div className="header-right">
        <div className="system-status">
          <span
            className={`status-dot ${
              backendOnline === true
                ? "online"
                : backendOnline === false
                  ? "offline"
                  : "checking"
            }`}
          />

          <span>
            {backendOnline === null
              ? "Checking API"
              : backendOnline
                ? "API Connected"
                : "API Offline"}
          </span>
        </div>

        <div className="header-avatar">AI</div>
      </div>
    </header>
  );
}
