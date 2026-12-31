
import { useState } from "react";

function AnomalySection({ anomalies }) {
  const [activeFilter, setActiveFilter] = useState("all");

  // Safely handle missing anomaly data
  const issueList = Array.isArray(anomalies) ? anomalies : [];

  // Normalize severity values
  const getSeverity = (severity) => {
    const value = String(severity || "").toLowerCase().trim();

    if (value === "high") return "high";

    if (value === "medium" || value === "warning") {
      return "medium";
    }

    if (value === "low" || value === "info") {
      return "low";
    }

    return "unclassified";
  };

  // Count issues by severity
  const highCount = issueList.filter(
    (item) => getSeverity(item?.severity) === "high"
  ).length;

  const mediumCount = issueList.filter(
    (item) => getSeverity(item?.severity) === "medium"
  ).length;

  const lowCount = issueList.filter(
    (item) => getSeverity(item?.severity) === "low"
  ).length;

  // Filter issues based on selected severity
  const filteredIssues =
    activeFilter === "all"
      ? issueList
      : issueList.filter(
          (item) => getSeverity(item?.severity) === activeFilter
        );

  return (
    <section className="anomaly-section">
      <div className="anomaly-heading">
        <div>
          <p className="page-eyebrow">RISK MONITORING</p>
          <h2>Anomalies & Risks</h2>
          <p>
            Unusual financial changes and filing-related issues
            identified in the available records.
          </p>
        </div>

        <div className="anomaly-total">
          <span>{issueList.length}</span>
          <p>Flagged issues</p>
        </div>
      </div>

      {/* Severity summary cards */}
      <div className="severity-summary">
        <article className="severity-card high-card">
          <span className="severity-dot high-dot"></span>
          <div>
            <p>High severity</p>
            <h3>{highCount}</h3>
          </div>
        </article>

        <article className="severity-card medium-card">
          <span className="severity-dot medium-dot"></span>
          <div>
            <p>Medium severity</p>
            <h3>{mediumCount}</h3>
          </div>
        </article>

        <article className="severity-card low-card">
          <span className="severity-dot low-dot"></span>
          <div>
            <p>Low severity</p>
            <h3>{lowCount}</h3>
          </div>
        </article>
      </div>

      {/* Severity filters */}
      <div className="anomaly-list-header">
        <div>
          <h3>Detected issues</h3>
          <p>
            Review each issue and understand why it was flagged.
          </p>
        </div>

        <div className="anomaly-filters">
          {["all", "high", "medium", "low"].map((filter) => (
            <button
              key={filter}
              type="button"
              className={
                activeFilter === filter
                  ? "filter-button active"
                  : "filter-button"
              }
              onClick={() => setActiveFilter(filter)}
              aria-pressed={activeFilter === filter}
            >
              {filter === "all"
                ? "All"
                : filter.charAt(0).toUpperCase() + filter.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Issue cards */}
      <div className="anomaly-list">
        {filteredIssues.length > 0 ? (
          filteredIssues.map((issue, index) => {
            const severity = getSeverity(issue?.severity);

            return (
              <article
                className="anomaly-card"
                key={`${issue?.type || "issue"}-${issue?.financialYear || "general"}-${index}`}
              >
                <div className="anomaly-card-top">
                  <div className="anomaly-title-group">
                    <span className={`anomaly-icon ${severity}-icon`}>
                      !
                    </span>

                    <div>
                      <h4>{issue?.title || "Unspecified issue"}</h4>

                      <p>
                        {issue?.financialYear
                          ? `Financial year ${issue.financialYear}`
                          : "Company filing records"}
                      </p>
                    </div>
                  </div>

                  <span className={`severity-badge ${severity}-badge`}>
                    {severity === "unclassified"
                      ? "Unclassified"
                      : `${severity.charAt(0).toUpperCase()}${severity.slice(1)} severity`}
                  </span>
                </div>

                <p className="anomaly-description">
                  {issue?.description ||
                    "No explanation is available for this issue."}
                </p>
              </article>
            );
          })
        ) : (
          <div className="anomaly-empty">
            <div className="empty-icon">✓</div>

            <h4>
              {issueList.length === 0
                ? "No issues detected"
                : "No issues in this severity"}
            </h4>

            <p>
              {issueList.length === 0
                ? "No anomalies were returned by the current detection process."
                : "Try selecting another severity filter to see more results."}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default AnomalySection;
