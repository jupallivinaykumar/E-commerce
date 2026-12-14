
function SalesChart({ data = [] }) {
  const maximum = Math.max(0, ...data.map((item) => Number(item.amount)));

  return (
    <section className="admin-card sales-chart">
      <div className="section-heading">
        <div>
          <h3>Weekly Sales</h3>
          <p>Sales performance overview</p>
        </div>
        <span className="chart-period">Last 7 days</span>
      </div>

      <div className="chart-bars">
        {data.map((item) => {
          const amount = Number(item.amount);
          const height = maximum > 0 ? (amount / maximum) * 100 : 0;

          return (
            <div className="chart-column" key={item.day}>
              <div className="chart-bar-wrapper">
                <div
                  className="chart-bar"
                  style={{ height: `${height}%` }}
                  title={`₹${amount.toLocaleString("en-IN")}`}
                />
              </div>
              <span>{item.day}</span>
            </div>
          );
        })}
        {data.length === 0 && <p>No sales data for this period.</p>}
      </div>
    </section>
  );
}

export default SalesChart;
