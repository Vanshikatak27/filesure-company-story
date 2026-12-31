
function CompanyOverview({ dashboardData }) {
  const timeline = Array.isArray(dashboardData?.timeline)
    ? dashboardData.timeline
    : [];

  // Keep only years with valid revenue and profit information
  const availableYears = timeline.filter(
    (item) =>
      item.revenue !== null &&
      item.revenue !== undefined &&
      item.profit !== null &&
      item.profit !== undefined &&
      Number.isFinite(Number(item.revenue)) &&
      Number.isFinite(Number(item.profit))
  );

  const latestYear = availableYears[availableYears.length - 1];

  if (!latestYear) {
    return (
      <section className="company-overview">
        <p>No financial information is available.</p>
      </section>
    );
  }

  const revenue = Number(latestYear.revenue);
  const profit = Number(latestYear.profit);

  const profitMargin =
    revenue !== 0
      ? (profit / revenue) * 100
      : null;

  const financialCards = [
    {
      title: "Latest Revenue",
      value: `₹${revenue.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      })} lakh`,
      description: `Financial year ${latestYear.financial_year}`,
      icon: "₹",
      color: "blue",
    },
    {
      title: "Latest Profit",
      value: `₹${profit.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      })} lakh`,
      description: profit < 0 ? "Reported loss" : "Reported profit",
      icon: "↗",
      color: "green",
    },
    {
      title: "Profit Margin",
      value:
        profitMargin === null
          ? "Not available"
          : `${profitMargin.toFixed(2)}%`,
      description: "Profit as a percentage of revenue",
      icon: "%",
      color: "purple",
    },
    {
      title: "Financial Years",
      value: availableYears.length,
      description: "Years with available accounts",
      icon: "▦",
      color: "orange",
    },
  ];

  return (
    <section className="company-overview">
      <div className="section-heading">
        <div>
          <p className="eyebrow">FINANCIAL OVERVIEW</p>
          <h2>Company at a glance</h2>
          <p className="section-description">
            A quick look at the company's latest reported financial position.
          </p>
        </div>
      </div>

      <div className="overview-grid">
        {financialCards.map((card) => (
          <article
            className={`overview-card overview-card-${card.color}`}
            key={card.title}
          >
            <div className="overview-card-top">
              <p className="card-title">{card.title}</p>
              <div className="overview-card-icon">{card.icon}</div>
            </div>

            <h3 className="overview-card-value">{card.value}</h3>

            <div className="overview-card-bottom">
              <span className="overview-card-dot"></span>
              <p className="card-description">{card.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default CompanyOverview;
