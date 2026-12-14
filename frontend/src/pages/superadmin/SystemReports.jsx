import { useEffect, useState } from "react";
import SuperAdminTable from "../../components/superadmin/SuperAdminTable";
import { getDashboardStats } from "../../services/dashboardApi";

function SystemReports() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getDashboardStats()
      .then((result) => {
        if (active) setDashboard(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load reports.");
      });

    return () => {
      active = false;
    };
  }, []);

  const rows = dashboard
    ? [
        ["Registered users", dashboard.total_users],
        ["Customers", dashboard.total_customers],
        ["Approved sellers", dashboard.total_sellers],
        ["Products", dashboard.total_products],
        ["Orders", dashboard.total_orders],
        ["Pending orders", dashboard.pending_orders],
        ["Delivered orders", dashboard.completed_orders],
        ["Successful payment revenue", `₹${Number(dashboard.revenue).toLocaleString("en-IN")}`],
        ["Successful payments", dashboard.successful_payments_count],
        ["Products sold (paid orders)", dashboard.products_sold],
        ["Pending seller approvals", dashboard.pending_approvals],
        ["Open support tickets", dashboard.open_support_tickets],
      ]
    : [];

  return (
    <section>
      <div className="superadmin-page-heading">
        <h2>System Reports</h2>
        <p>Current aggregate figures calculated from application records.</p>
      </div>

      {error && <p role="alert">{error}</p>}
      {!dashboard && !error && <p>Loading report data...</p>}

      <SuperAdminTable
        title="Platform Summary"
        columns={["Metric", "Value"]}
        data={rows}
      />

      <SuperAdminTable
        title="Successful Sales by Day (Last 7 Days)"
        columns={["Day", "Amount"]}
        data={(dashboard?.daily_sales || []).map((item) => [
          item.day,
          `₹${Number(item.amount).toLocaleString("en-IN")}`,
        ])}
      />
    </section>
  );
}

export default SystemReports;
