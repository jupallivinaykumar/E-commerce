import { useEffect, useState } from "react";
import SuperAdminStatsCard from "../../components/superadmin/SuperAdminStatsCard";
import SuperAdminTable from "../../components/superadmin/SuperAdminTable";
import { getDashboardStats } from "../../services/dashboardApi";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

function BusinessOverview() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getDashboardStats()
      .then((result) => {
        if (active) setDashboard(result);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load business overview.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = [
    { title: "Gross Sales", value: formatCurrency(dashboard?.revenue), icon: "💰", description: "Successful payments" },
    { title: "Completed Orders", value: dashboard?.completed_orders ?? 0, icon: "📦", description: "Delivered orders" },
    { title: "Pending Orders", value: dashboard?.pending_orders ?? 0, icon: "⏳", description: "Awaiting processing" },
    { title: "Active Sellers", value: dashboard?.total_sellers ?? 0, icon: "🏪", description: "Approved seller accounts" },
  ];

  const performance = (dashboard?.category_performance || []).map((item) => ({
    category: item.category,
    orders: item.orders,
    sales: formatCurrency(item.sales),
  }));

  return (
    <section>
      <div className="superadmin-page-heading">
        <h2>Business Overview</h2>
        <p>Review the platform's database-backed business performance.</p>
      </div>

      {error && <p role="alert">{error}</p>}
      {!dashboard && !error && <p>Loading business data...</p>}

      <div className="superadmin-stats-grid">
        {stats.map((item) => (
          <SuperAdminStatsCard key={item.title} {...item} />
        ))}
      </div>

      <SuperAdminTable
        title="Category Performance (Paid Orders)"
        columns={["Category", "Orders", "Sales"]}
        data={performance}
      />
    </section>
  );
}

export default BusinessOverview;
