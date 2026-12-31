
import { useEffect, useState } from "react";

import FinancialCharts from "./components/FinancialCharts";
import CompanyOverview from "./components/CompanyOverview";
import Sidebar from "./components/Sidebar";
import AnomalySection from "./components/AnomalySection";
import FilingHistory from "./components/FilingHistory";
import CompanyInformation from "./components/CompanyInformation";

import {
  processAccountFilings,
  selectFinancialYearAccounts,
  buildFinancialTimeline,
} from "./utils/dataProcessing";

import { detectFinancialAnomalies } from "./utils/anomalyDetection";

const sectionIds = [
  "overview",
  "financial-performance",
  "anomalies",
  "filing-history",
  "company-information",
  "about-report",
];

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

  // Highlight the section currently visible on the screen.
  useEffect(() => {
    if (loading || error || !dashboardData) return;

    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              b.intersectionRatio - a.intersectionRatio
          );

        if (visibleSections.length > 0) {
          setActiveSection(visibleSections[0].target.id);
        }
      },
      {
        root: null,
        rootMargin: "-100px 0px -55% 0px",
        threshold: [0, 0.1, 0.25, 0.5],
      }
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [loading, error, dashboardData]);

  // Navigate to a section and close the mobile menu.
  function handleNavigation(sectionId) {
    const target = document.getElementById(sectionId);

    if (!target) return;

    setActiveSection(sectionId);
    setMenuOpen(false);

    target.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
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
              <h1>Company Overview</h1>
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
          <div className="page-introduction" id="about-report">
            <div>
              <p className="page-eyebrow">FINANCIAL DASHBOARD</p>
              <h2>Company at a glance</h2>
              <p>
                Understand the company's financial position through
                its reported filings.
              </p>
            </div>
          </div>

          <div id="overview" className="dashboard-section">
            <CompanyOverview dashboardData={dashboardData} />
          </div>

          <div
            id="financial-performance"
            className="dashboard-section"
          >
            <FinancialCharts timeline={dashboardData.timeline} />
          </div>

          <div id="anomalies" className="dashboard-section">
            <AnomalySection anomalies={dashboardData.anomalies} />
          </div>

          <div id="filing-history" className="dashboard-section">
            <FilingHistory filings={dashboardData.originalFilings} />
          </div>

          <div
            id="company-information"
            className="dashboard-section"
          >
            <CompanyInformation filings={dashboardData.originalFilings} />
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
