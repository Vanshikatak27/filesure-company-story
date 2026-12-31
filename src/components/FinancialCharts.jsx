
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

// Format financial values in Indian number style.
function formatAmount(value) {
  if (value === null || value === undefined) {
    return "Not available";
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "Not available";
  }

  return `₹${amount.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })} lakh`;
}

// Custom tooltip showing the year and metric name.
function FinancialTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const item = payload[0];
  const value = item.value;
  const metricName = item.name || item.dataKey;

  return (
    <div className="financial-tooltip">
      <p className="tooltip-year">{label}</p>
      <p className="tooltip-value">
        {metricName}: {formatAmount(value)}
      </p>
    </div>
  );
}

function FinancialCharts({ timeline }) {
  // Make sure we have valid timeline data.
  if (!Array.isArray(timeline) || timeline.length === 0) {
    return (
      <section className="financial-charts-section">
        <h2>Financial Performance</h2>
        <p>No financial data is available to display.</p>
      </section>
    );
  }

  // Prepare chart data using the existing timeline.
  const chartData = timeline.map((item) => ({
    financialYear: item.financial_year,
    revenue:
      item.revenue === null || item.revenue === undefined
        ? null
        : Number(item.revenue),
    profit:
      item.profit === null || item.profit === undefined
        ? null
        : Number(item.profit),
  }));

  const hasRevenue = chartData.some(
    (item) => Number.isFinite(item.revenue)
  );

  const hasProfit = chartData.some(
    (item) => Number.isFinite(item.profit)
  );

  return (
    <section className="financial-charts-section">
      <div className="charts-heading">
        <div>
          <p className="page-eyebrow">FINANCIAL ANALYSIS</p>
          <h2>Financial Performance</h2>
          <p>
            Track the company's revenue and profit across
            reported financial years.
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
              <p>Annual revenue over time</p>
            </div>

            <span className="chart-icon revenue-icon">↗</span>
          </div>

          {hasRevenue ? (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{
                    top: 15,
                    right: 15,
                    left: 10,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    stroke="#edf0f5"
                    strokeDasharray="4 4"
                  />

                  <XAxis
                    dataKey="financialYear"
                    tick={{ fill: "#718096", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={10}
                  />

                  <YAxis
                    tick={{ fill: "#718096", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={65}
                    tickFormatter={(value) =>
                      Number(value).toLocaleString("en-IN")
                    }
                  />

                  <Tooltip
                    content={<FinancialTooltip />}
                    cursor={{
                      stroke: "#9bbbe6",
                      strokeDasharray: "4 4",
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#3478d4"
                    strokeWidth={3}
                    dot={{
                      r: 4,
                      fill: "#3478d4",
                      strokeWidth: 2,
                      stroke: "#ffffff",
                    }}
                    activeDot={{ r: 7 }}
                    connectNulls={false}
                    isAnimationActive={true}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="chart-empty">
              Revenue information is not available.
            </p>
          )}
        </article>

        {/* Profit and loss chart */}
        <article className="chart-card">
          <div className="chart-card-heading">
            <div>
              <h3>Profit and Loss</h3>
              <p>Annual reported profit or loss</p>
            </div>

            <span className="chart-icon profit-icon">₹</span>
          </div>

          {hasProfit ? (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{
                    top: 15,
                    right: 15,
                    left: 10,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    stroke="#edf0f5"
                    strokeDasharray="4 4"
                  />

                  <XAxis
                    dataKey="financialYear"
                    tick={{ fill: "#718096", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={10}
                  />

                  <YAxis
                    tick={{ fill: "#718096", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={65}
                    tickFormatter={(value) =>
                      Number(value).toLocaleString("en-IN")
                    }
                  />

                  <ReferenceLine y={0} stroke="#9aa5b5" />

                  <Tooltip
                    content={<FinancialTooltip />}
                    cursor={{ fill: "#f1f5fa" }}
                  />

                  <Bar
                    dataKey="profit"
                    name="Profit / Loss"
                    fill="#299b75"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={42}
                    isAnimationActive={true}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="chart-empty">
              Profit information is not available.
            </p>
          )}
        </article>
      </div>
    </section>
  );
}

export default FinancialCharts;
