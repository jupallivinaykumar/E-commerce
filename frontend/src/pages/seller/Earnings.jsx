import { useEffect, useState } from "react";
import SellerStatsCard from "../../components/seller/SellerStatsCard";
import SellerTable from "../../components/seller/SellerTable";
import { getDashboardStats } from "../../services/dashboardApi";
import { getOrders } from "../../services/ordersApi";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

function Earnings() {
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
        if (active) setError(requestError.message || "Unable to load earnings.");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <h1 className="seller-page-title">Earnings & Payments</h1>
      <p className="seller-page-description">
        Track paid and pending order totals for your products.
      </p>

      {error && <p role="alert">{error}</p>}

      <div className="seller-stats-grid">
        <SellerStatsCard
          title="Total Earnings"
          value={formatCurrency(stats?.revenue)}
          icon="💰"
          description="Successful paid order items"
        />
        <SellerStatsCard
          title="Available Balance"
          value="Not tracked"
          icon="🏦"
          description="Payout balances are not stored"
        />
        <SellerStatsCard
          title="Pending Payments"
          value={formatCurrency(stats?.pending_revenue)}
          icon="⏳"
          description="Order items awaiting payment"
        />
      </div>

      <SellerTable
        title="Recent Order Payments"
        columns={["Order ID", "Date", "Your Order Amount", "Payment Status"]}
        data={orders}
        renderRow={(order) => (
          <>
            <td>{order.order_number}</td>
            <td>{new Date(order.created_at).toLocaleDateString()}</td>
            <td>{formatCurrency(order.total_amount)}</td>
            <td>{order.payment_status}</td>
          </>
        )}
      />
    </div>
  );
}

export default Earnings;
