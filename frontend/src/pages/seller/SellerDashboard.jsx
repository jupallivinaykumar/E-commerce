import { useEffect, useState } from "react";
import SellerStatsCard from "../../components/seller/SellerStatsCard";
import SellerTable from "../../components/seller/SellerTable";
import { getDashboardStats } from "../../services/dashboardApi";
import { getOrders } from "../../services/ordersApi";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

function SellerDashboard() {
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
          setError(requestError.message || "Unable to load seller data.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <h1 className="seller-page-title">Dashboard</h1>
      <p className="seller-page-description">Welcome to your seller dashboard.</p>

      {error && <p role="alert">{error}</p>}
      {!stats && !error && <p>Loading dashboard data...</p>}

      <div className="seller-stats-grid">
        <SellerStatsCard
          title="Total Products"
          value={stats?.total_products ?? 0}
          icon="📦"
          description="Products in your store"
        />
        <SellerStatsCard
          title="Total Orders"
          value={stats?.total_orders ?? 0}
          icon="🛒"
          description="Orders containing your products"
        />
        <SellerStatsCard
          title="Total Revenue"
          value={formatCurrency(stats?.revenue)}
          icon="💰"
          description="From successful payments"
        />
        <SellerStatsCard
          title="Pending Orders"
          value={stats?.pending_orders ?? 0}
          icon="⏳"
          description="Awaiting processing"
        />
      </div>

      <SellerTable
        title="Recent Orders"
        columns={["Order ID", "Customer", "Status"]}
        data={orders.slice(0, 5)}
        renderRow={(order) => (
          <>
            <td>{order.order_number}</td>
            <td>{order.user_email || "Customer"}</td>
            <td>{order.status}</td>
          </>
        )}
      />
    </div>
  );
}

export default SellerDashboard;
