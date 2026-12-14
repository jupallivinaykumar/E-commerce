import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatsCard from "../../components/admin/StatsCard";
import SalesChart from "../../components/admin/SalesChart";
import AdminTable from "../../components/admin/AdminTable";
import { getOrders } from "../../services/ordersApi";
import { getDashboardStats } from "../../services/dashboardApi";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([getDashboardStats(), getOrders()])
      .then(([dashboard, orderPage]) => {
        if (!active) return;
        setStats(dashboard);
        setOrders(orderPage.results || []);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load dashboard data.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const recentOrders = orders.slice(0, 5).map((order) => [
    order.order_number,
    order.user_name || order.user_email || "Customer",
    formatCurrency(order.total_amount),
    order.status,
  ]);

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's your store overview.</p>
        </div>
        <Link className="admin-btn" to="/admin/reports">
          View Reports
        </Link>
      </div>

      {error && <p role="alert">{error}</p>}
      {!stats && !error && <p>Loading dashboard data...</p>}

      <div className="stats-grid">
        <StatsCard
          title="Total Revenue"
          value={formatCurrency(stats?.revenue)}
          change="From successful payments"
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
          title="Total Customers"
          value={stats?.total_customers ?? 0}
          change="Registered customer accounts"
          icon="♙"
          color="orange"
        />
        <StatsCard
          title="Total Products"
          value={stats?.total_products ?? 0}
          change="Active product catalog"
          icon="□"
          color="purple"
        />
      </div>

      <SalesChart data={stats?.daily_sales || []} />

      <AdminTable
        title="Recent Orders"
        columns={["Order ID", "Customer", "Amount", "Status"]}
        data={recentOrders}
      />
    </div>
  );
}

export default Dashboard;
