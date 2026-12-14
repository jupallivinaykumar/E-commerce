import { useEffect, useState } from "react";
import SuperAdminStatsCard from "../../components/superadmin/SuperAdminStatsCard";
import SuperAdminTable from "../../components/superadmin/SuperAdminTable";
import { getOrders } from "../../services/ordersApi";
import { getDashboardStats } from "../../services/dashboardApi";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

function SuperAdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([getDashboardStats(), getOrders()])
      .then(([stats, orderPage]) => {
        if (!active) return;
        setDashboard(stats);
        setOrders(orderPage.results || []);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load platform data.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = [
    { title: "Total Users", value: dashboard?.total_users ?? 0, icon: "👥", description: "Registered accounts" },
    { title: "Total Sellers", value: dashboard?.total_sellers ?? 0, icon: "🏪", description: "Approved seller accounts" },
    { title: "Total Orders", value: dashboard?.total_orders ?? 0, icon: "📦", description: "All order statuses" },
    { title: "Total Revenue", value: formatCurrency(dashboard?.revenue), icon: "💰", description: "Successful payments" },
    { title: "Administrators", value: dashboard?.total_admins ?? 0, icon: "👨‍💼", description: "Admin accounts" },
    { title: "Delivery Partners", value: dashboard?.total_delivery_partners ?? 0, icon: "🚚", description: "Active accounts" },
    { title: "Support Agents", value: dashboard?.total_support_agents ?? 0, icon: "🎧", description: "Active accounts" },
    { title: "Pending Approvals", value: dashboard?.pending_approvals ?? 0, icon: "⏳", description: "Seller applications" },
  ];

  return (
    <section>
      <div className="superadmin-page-heading">
        <h2>Platform Dashboard</h2>
        <p>Overview of the complete ShopZone business.</p>
      </div>

      {error && <p role="alert">{error}</p>}
      {!dashboard && !error && <p>Loading dashboard data...</p>}

      <div className="superadmin-stats-grid">
        {stats.map((item) => (
          <SuperAdminStatsCard key={item.title} {...item} />
        ))}
      </div>

      <SuperAdminTable
        title="Recent Orders"
        columns={["Order ID", "Customer", "Amount", "Status"]}
        data={orders.slice(0, 5)}
        renderRow={(order) => (
          <tr key={order.id}>
            <td>{order.order_number}</td>
            <td>{order.user_email || "Customer"}</td>
            <td>{formatCurrency(order.total_amount)}</td>
            <td>{order.status}</td>
          </tr>
        )}
      />
    </section>
  );
}

export default SuperAdminDashboard;
