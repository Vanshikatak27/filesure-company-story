
function CompanyOverview({ dashboardData }) {
  const timeline = dashboardData.timeline;

  // Find the latest year with available financial information
  const availableYears = timeline.filter(
    (item) => item.revenue !== null && item.profit !== null
  );

  const latestYear = availableYears[availableYears.length - 1];

  if (!latestYear) {
    return <p>No financial information is available.</p>;
  }

  // Calculate the latest profit margin
  const profitMargin =
    latestYear.revenue !== 0
      ? (latestYear.profit / latestYear.revenue) * 100
      : null;

  const financialCards = [
    {
      title: "Latest Revenue",
      value: `₹${latestYear.revenue.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      })} lakh`,
      description: `Financial year ${latestYear.financial_year}`,
    },
    {
      title: "Latest Profit",
      value: `₹${latestYear.profit.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      })} lakh`,
      description:
        latestYear.profit < 0 ? "Reported loss" : "Reported profit",
    },
    {
      title: "Profit Margin",
      value:
        profitMargin === null
          ? "Not available"
          : `${profitMargin.toFixed(2)}%`,
      description: "Profit as a percentage of revenue",
    },
    {
      title: "Financial Years",
      value: availableYears.length,
      description: "Years with available accounts",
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
          <article className="overview-card" key={card.title}>
            <p className="card-title">{card.title}</p>
            <h3>{card.value}</h3>
            <p className="card-description">{card.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default CompanyOverview;
