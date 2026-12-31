
const navigationItems = [
  { label: "Overview", icon: "layout-dashboard", target: "overview" },
  {
    label: "Financial Performance",
    icon: "chart-no-axes-combined",
    target: "financial-performance",
  },
  {
    label: "Anomalies & Risks",
    icon: "shield-alert",
    target: "anomalies",
  },
  { label: "Filing History", icon: "files", target: "filing-history" },
  {
    label: "Company Information",
    icon: "building-2",
    target: "company-information",
  },
  {
    label: "About This Report",
    icon: "info",
    target: "about-report",
  },
];

function Sidebar({ isOpen, onClose, onNavigate, activeSection }) {
  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="main-sidebar"
        className={`sidebar ${isOpen ? "sidebar-open" : ""}`}
        aria-label="Main navigation"
      >
        <div className="sidebar-brand">
          <div className="brand-icon">
            <span>F</span>
          </div>

          <div>
            <h2>FileSure</h2>
            <p>Financial Intelligence</p>
          </div>
        </div>

        <div className="sidebar-section-label">
          WORKSPACE
        </div>

        <nav className="sidebar-navigation">
          {navigationItems.map((item) => {
            const isActive = activeSection === item.target;

            return (
              <button
                key={item.target}
                type="button"
                className={`sidebar-link ${isActive ? "active" : ""}`}
                onClick={() => onNavigate(item.target)}
                aria-current={isActive ? "location" : undefined}
                title={`Go to ${item.label}`}
              >
                <i
                  className={`icon-${item.icon}`}
                  aria-hidden="true"
                />

                <span>{item.label}</span>

                {isActive && (
                  <span className="active-indicator" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-icon">FS</div>

          <div>
            <p>FileSure Dashboard</p>
            <span>Company Report</span>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
