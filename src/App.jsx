
import { useEffect, useState } from "react";

import FinancialCharts from "./components/FinancialCharts";
import CompanyOverview from "./components/CompanyOverview";
import Sidebar from "./components/Sidebar";
import AnomalySection from "./components/AnomalySection";
import FilingHistory from "./components/FilingHistory";
import CompanyInformation from "./components/CompanyInformation";
import AboutReport from "./components/AboutReport";

import {
  processAccountFilings,
  selectFinancialYearAccounts,
  buildFinancialTimeline,
} from "./utils/dataProcessing";

import { detectFinancialAnomalies } from "./utils/anomalyDetection";

function App() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/filings.json");

        if (!response.ok) {
          throw new Error("Unable to load the company filing data.");
        }

        const rawData = await response.json();

        const processed = processAccountFilings(rawData);
        const selected = selectFinancialYearAccounts(processed);

        const timeline = buildFinancialTimeline(
          selected.selectedAccounts
        );

        const originalFilings = Array.isArray(rawData.filings)
          ? rawData.filings
          : [];

        const anomalies = detectFinancialAnomalies(
          timeline,
          selected.otherVersions,
          {},
          originalFilings
        );

        setDashboardData({
          accounts: selected.selectedAccounts,
          timeline,
          anomalies,
          duplicates: processed.duplicates,
          otherVersions: selected.otherVersions,
          originalFilings,
        });
      } catch (err) {
        console.error("Dashboard loading error:", err);

        setError(
          err.message || "Something went wrong while loading the data."
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  function handleNavigation(sectionId) {
    setActiveSection(sectionId);
    setMenuOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  const sectionTitles = {
    overview: "Company Overview",
    "financial-performance": "Financial Performance",
    anomalies: "Anomalies & Risks",
    "filing-history": "Filing History",
    "company-information": "Company Information",
    "about-report": "About This Report",
  };

  function renderActiveSection() {
    switch (activeSection) {
      case "overview":
        return (
          <CompanyOverview dashboardData={dashboardData} />
        );

      case "financial-performance":
        return (
          <FinancialCharts timeline={dashboardData.timeline} />
        );

      case "anomalies":
        return (
          <AnomalySection anomalies={dashboardData.anomalies} />
        );

      case "filing-history":
        return (
          <FilingHistory filings={dashboardData.originalFilings} />
        );

      case "company-information":
        return (
          <CompanyInformation
            filings={dashboardData.originalFilings}
          />
        );

      case "about-report":
        return (
          <AboutReport onNavigate={handleNavigation} />
        );

      default:
        return (
          <CompanyOverview dashboardData={dashboardData} />
        );
    }
  }

  if (loading) {
    return <h2>Loading company information...</h2>;
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <h2>Unable to load company information</h2>
        <p>{error}</p>

        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigate={handleNavigation}
        activeSection={activeSection}
      />

      <div className="main-area">
        <header className="top-header">
          <div className="header-left">
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={
                menuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={menuOpen}
              aria-controls="main-sidebar"
            >
              <span></span>
              <span></span>
              <span></span>
            </button>

            <div className="header-title">
              <h1>{sectionTitles[activeSection]}</h1>
              <p>Financial performance and company insights</p>
            </div>
          </div>

          <div className="header-right">
            <span className="report-status">
              <span className="status-dot"></span>
              Report loaded
            </span>

            <div className="header-avatar" aria-label="FileSure">
              FS
            </div>
          </div>
        </header>

        <main className="dashboard-content">

          {activeSection === "overview" && (
            <div className="page-introduction">
              <div>
                <p className="page-eyebrow">FINANCIAL DASHBOARD</p>

                <p>
                  Explore company financial performance and
                  official filing records.
                </p>
              </div>
            </div>
          )}

          <div
            className="dashboard-section"
            key={activeSection}
          >
            {renderActiveSection()}
          </div>

        </main>
      </div>
    </div>
  );
}

export default App;
