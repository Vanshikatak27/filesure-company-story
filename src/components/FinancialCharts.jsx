
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";

// Format financial values in Indian currency format
function formatAmount(value) {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "Not available";
  }

  return `₹${Number(value).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })} lakh`;
}

// Custom chart tooltip
function FinancialTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const item = payload[0];

  return (
    <div className="financial-tooltip">
      <span className="tooltip-label">FINANCIAL YEAR</span>
      <p className="tooltip-year">{label}</p>
      <p className="tooltip-value">
        {item.name || item.dataKey}
      </p>
      <h3>{formatAmount(item.value)}</h3>
    </div>
  );
}

function FinancialCharts({ timeline }) {
  // Prepare financial data for the charts
  const chartData = (Array.isArray(timeline) ? timeline : []).map(
    (item) => ({
      financialYear: item.financial_year,
      revenue:
        item.revenue === null || item.revenue === undefined
          ? null
          : Number(item.revenue),
      profit:
        item.profit === null || item.profit === undefined
          ? null
          : Number(item.profit),
    })
  );

  // Check whether valid financial information is available
  const hasRevenue = chartData.some(
    (item) =>
      item.revenue !== null &&
      Number.isFinite(item.revenue)
  );

  const hasProfit = chartData.some(
    (item) =>
      item.profit !== null &&
      Number.isFinite(item.profit)
  );

  return (
    <section className="financial-charts-section dashboard-section">
      <div className="charts-heading">
        <div>
          <p className="page-eyebrow">FINANCIAL OVERVIEW</p>
          <h2>Financial Performance</h2>
          <p>
            Track the company's revenue and profit trends
            across the available financial years.
          </p>
        </div>

        <span className="chart-unit">Values in ₹ lakh</span>
      </div>

      <div className="charts-grid">
        {/* Revenue chart */}
        <article className="chart-card">
          <div className="chart-card-heading">
            <div>
              <h3>Revenue Trend</h3>
              <p>Revenue across financial years</p>
            </div>

            <span className="chart-icon revenue-icon">₹</span>
          </div>

          {hasRevenue ? (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{
                    top: 10,
                    right: 15,
                    left: 10,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    stroke="#e8edf5"
                    strokeDasharray="4 4"
                  />

                  <XAxis
                    dataKey="financialYear"
                    tick={{ fill: "#77849a", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{ fill: "#77849a", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) =>
                      Number(value).toLocaleString("en-IN")
                    }
                  />

                  <Tooltip content={<FinancialTooltip />} />

                  <Line
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#4263eb"
                    strokeWidth={3}
                    dot={{
                      r: 4,
                      fill: "#4263eb",
                      strokeWidth: 2,
                      stroke: "#ffffff",
                    }}
                    activeDot={{ r: 6 }}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="chart-empty">
              Revenue information is not available.
            </div>
          )}
        </article>

        {/* Profit and loss chart */}
        <article className="chart-card">
          <div className="chart-card-heading">
            <div>
              <h3>Profit & Loss</h3>
              <p>Profit or loss across financial years</p>
            </div>

            <span className="chart-icon profit-icon">↗</span>
          </div>

          {hasProfit ? (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{
                    top: 10,
                    right: 15,
                    left: 10,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    stroke="#e8edf5"
                    strokeDasharray="4 4"
                  />

                  <XAxis
                    dataKey="financialYear"
                    tick={{ fill: "#77849a", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    tick={{ fill: "#77849a", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) =>
                      Number(value).toLocaleString("en-IN")
                    }
                  />

                  <Tooltip content={<FinancialTooltip />} />

                  <ReferenceLine y={0} stroke="#9aa7b8" />

                  <Bar
                    dataKey="profit"
                    name="Profit / Loss"
                    fill="#10b981"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="chart-empty">
              Profit and loss information is not available.
            </div>
          )}
        </article>
      </div>
    </section>
  );
}

export default FinancialCharts;
