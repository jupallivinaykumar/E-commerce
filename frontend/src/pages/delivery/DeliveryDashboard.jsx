import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DeliveryStatsCard from "../../components/delivery/DeliveryStatsCard";
import DeliveryTable from "../../components/delivery/DeliveryTable";
import { getDashboardStats } from "../../services/dashboardApi";
import { getDeliveryAssignments } from "../../services/deliveryApi";

const formatStatus = (status = "") =>
  status.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );

function DeliveryDashboard() {
  const [stats, setStats] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([getDashboardStats(), getDeliveryAssignments()])
      .then(([dashboard, rows]) => {
        if (!active) return;
        setStats(dashboard);
        setAssignments(rows);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load delivery data.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const recentDeliveries = [...assignments]
    .sort((left, right) => new Date(right.assigned_at) - new Date(left.assigned_at))
    .slice(0, 5);

  return (
    <div className="delivery-page">
      <div className="delivery-page-heading">
        <div>
          <h2>Dashboard</h2>
          <p>Welcome back! Here is your delivery overview.</p>
        </div>
        <Link to="/delivery/orders" className="delivery-primary-link">
          View Assigned Orders
        </Link>
      </div>

      {error && <p role="alert">{error}</p>}
      {!stats && !error && <p>Loading dashboard data...</p>}

      <div className="delivery-stats-grid">
        <DeliveryStatsCard
          title="Assigned Orders"
          value={stats?.assigned_deliveries ?? 0}
          icon="📦"
          description="Orders assigned to you"
        />
        <DeliveryStatsCard
          title="Completed Deliveries"
          value={stats?.completed_orders ?? 0}
          icon="✅"
          description="Successfully delivered"
        />
        <DeliveryStatsCard
          title="Pending Deliveries"
          value={stats?.pending_deliveries ?? 0}
          icon="⏳"
          description="Still in progress"
        />
        <DeliveryStatsCard
          title="Payouts"
          value="Not tracked"
          icon="💰"
          description="No payout records are stored"
        />
      </div>

      <DeliveryTable
        title="Recent Deliveries"
        columns={["Order ID", "Customer", "Address", "Status", "Action"]}
        data={recentDeliveries}
        renderRow={(assignment) => (
          <>
            <td>{assignment.order_number}</td>
            <td>{assignment.customer_name}</td>
            <td>{assignment.shipping_address}</td>
            <td>
              <span className="delivery-status">
                {formatStatus(assignment.status)}
              </span>
            </td>
            <td>
              <Link to={`/delivery/orders/${assignment.id}`}>View</Link>
            </td>
          </>
        )}
      />
    </div>
  );
}

export default DeliveryDashboard;
