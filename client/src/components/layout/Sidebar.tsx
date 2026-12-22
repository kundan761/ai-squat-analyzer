
export type Page =
  | "dashboard"
  | "analysis"
  | "history"
  | "instructions";

interface SidebarProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
}

const navigationItems: {
  id: Page;
  label: string;
  icon: string;
}[] = [
  { id: "dashboard", label: "Dashboard", icon: "◫" },
  { id: "analysis", label: "Video Analysis", icon: "◎" },
  { id: "history", label: "Analysis History", icon: "↺" },
  { id: "instructions", label: "Instructions", icon: "ⓘ" },
];

export default function Sidebar({
  activePage,
  onNavigate,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">S</div>

        <div className="brand-text" onClick={() => onNavigate("dashboard")}>
          <h2>SQUAT<span>AI</span></h2>
          <p>MOVEMENT INTELLIGENCE</p>
        </div>
      </div>

      <div className="sidebar-divider" />

      <p className="sidebar-section-label">WORKSPACE</p>

      <nav className="sidebar-navigation">
        {navigationItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`sidebar-link ${
              activePage === item.id ? "active" : ""
            }`}
            onClick={() => onNavigate(item.id)}
          >
            <span className="sidebar-link-icon">{item.icon}</span>
            <span>{item.label}</span>

            {activePage === item.id && (
              <span className="active-indicator" />
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-help-card">
          <div className="help-icon">✦</div>
          <h3>Improve your form</h3>
          <p>
            Analyze your squat movements and understand your
            performance.
          </p>

          <button
            type="button"
            onClick={() => onNavigate("analysis")}
          >
            Start analyzing <span>→</span>
          </button>
        </div>

        <div className="sidebar-footer">
          <span className="footer-status-dot" />
          <span>AI ANALYSIS WORKSPACE</span>
        </div>
      </div>
    </aside>
  );
}
