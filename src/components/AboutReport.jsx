
function AboutReport({ onNavigate }) {
  const reportSections = [
    {
      icon: "📊",
      title: "Financial Performance",
      description:
        "Explore revenue, profit and financial trends across the available financial years.",
      section: "financial-performance",
      link: "View financial insights",
      color: "blue",
    },
    {
      icon: "🔍",
      title: "Anomaly Detection",
      description:
        "Identify unusual records, possible inconsistencies and important financial risks.",
      section: "anomalies",
      link: "Explore detected issues",
      color: "orange",
    },
    {
      icon: "📁",
      title: "Filing History",
      description:
        "Review company filings, search records and understand changes across documents.",
      section: "filing-history",
      link: "Explore filing records",
      color: "purple",
    },
    {
      icon: "🏢",
      title: "Company Information",
      description:
        "View available details about directors, shareholders and registered loans.",
      section: "company-information",
      link: "View company details",
      color: "green",
    },
  ];

  return (
    <section className="about-report-page">
      <div className="about-report-hero">
        <div className="about-report-tag">
          FILESURE | COMPANY INSIGHTS
        </div>

        <h1>About This Report</h1>

        <p>
          A clear picture of the company's financial journey,
          filing history and important business information.
        </p>
      </div>

      <div className="about-report-intro">
        <h2>Understanding the Company's Story</h2>
        <p>
          This report brings together the available company filing
          records and financial information to help understand how
          the company has changed over time. It presents important
          details in a simple and organised way.
        </p>
      </div>

      <div className="about-report-grid">
        {reportSections.map((item) => (
          <button
            type="button"
            className={`about-report-card ${item.color}`}
            key={item.section}
            onClick={() => onNavigate(item.section)}
          >
            <span className="about-report-icon">
              {item.icon}
            </span>

            <h3>{item.title}</h3>

            <p>{item.description}</p>

            <span className="about-report-link">
              {item.link} →
            </span>
          </button>
        ))}
      </div>

      <div className="about-report-note">
        <h2>How to Read This Report</h2>

        <p>
          Each section focuses on a different part of the company's
          records. Select any card above or use the dashboard
          navigation to explore the information. The findings are
          based on the records provided and should be understood
          in that context.
        </p>

        <div className="about-report-footer">
          <span>FILESURE</span>
          <span>Company Story & Insights</span>
        </div>
      </div>
    </section>
  );
}

export default AboutReport;
