import { useEffect, useState } from "react";
import StatsCard from "../../components/admin/StatsCard";
import SalesChart from "../../components/admin/SalesChart";
import { getDashboardStats } from "../../services/dashboardApi";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

function Reports() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getDashboardStats()
      .then((result) => {
        if (active) setStats(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load reports.");
      });

    return () => {
      active = false;
    };
  }, []);

  const revenue = Number(stats?.revenue || 0);
  const successfulPayments = Number(stats?.successful_payments_count || 0);

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h1>Reports & Analytics</h1>
          <p>Understand your store performance.</p>
        </div>

        <button className="admin-btn" onClick={() => window.print()}>
          Print Report
        </button>
      </div>

      {error && <p role="alert">{error}</p>}
      {!stats && !error && <p>Loading report data...</p>}

      <div className="stats-grid">
        <StatsCard
          title="Successful Sales"
          value={formatCurrency(revenue)}
          change="Successful payment records"
          icon="₹"
          color="blue"
        />
        <StatsCard
          title="Total Orders"
          value={stats?.total_orders ?? 0}
          change="All order statuses"
          icon="▣"
          color="green"
        />
        <StatsCard
          title="Average Paid Order"
          value={formatCurrency(
            successfulPayments ? revenue / successfulPayments : 0
          )}
          change="Based on successful payments"
          icon="₹"
          color="orange"
        />
        <StatsCard
          title="Products Sold"
          value={stats?.products_sold ?? 0}
          change="Units in paid orders"
          icon="□"
          color="purple"
        />
      </div>

      <SalesChart data={stats?.daily_sales || []} />
    </div>
  );
}

export default Reports;
