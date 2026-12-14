import { useEffect, useState } from "react";
import DeliveryStatsCard from "../../components/delivery/DeliveryStatsCard";
import DeliveryTable from "../../components/delivery/DeliveryTable";
import { getDeliveryAssignments } from "../../services/deliveryApi";

const formatStatus = (status = "") =>
  status.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );

function DeliveryEarnings() {
  const [assignments, setAssignments] = useState([]);
  const [error, setError] = useState("");
  const [currentMonth] = useState(() => new Date());

  useEffect(() => {
    let active = true;
    getDeliveryAssignments()
      .then((rows) => {
        if (active) setAssignments(rows);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load delivery records.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const completed = assignments.filter((item) => item.status === "DELIVERED");
  const thisMonth = completed.filter((item) => {
    if (!item.delivered_at) return false;
    const date = new Date(item.delivered_at);
    return (
      date.getFullYear() === currentMonth.getFullYear() &&
      date.getMonth() === currentMonth.getMonth()
    );
  });
  const pending = assignments.filter((item) =>
    ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"].includes(item.status)
  );

  return (
    <div className="delivery-page">
      <div className="delivery-page-heading">
        <div>
          <h2>Delivery Activity & Payouts</h2>
          <p>Review delivery records. Payout amounts are not stored by the application.</p>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}

      <div className="delivery-stats-grid">
        <DeliveryStatsCard
          title="Completed Deliveries"
          value={completed.length}
          icon="✅"
          description="Based on delivery assignment records"
        />
        <DeliveryStatsCard
          title="This Month"
          value={thisMonth.length}
          icon="📅"
          description="Completed this calendar month"
        />
        <DeliveryStatsCard
          title="Pending Deliveries"
          value={pending.length}
          icon="⏳"
          description="Currently in progress"
        />
        <DeliveryStatsCard
          title="Payout Amounts"
          value="Not tracked"
          icon="💰"
          description="No payout records are stored"
        />
      </div>

      <DeliveryTable
        title="Completed Delivery Records"
        columns={["Order ID", "Date", "Customer", "Status"]}
        data={completed}
        renderRow={(item) => (
          <>
            <td>{item.order_number}</td>
            <td>
              {new Date(item.delivered_at).toLocaleDateString()}
            </td>
            <td>{item.customer_name}</td>
            <td>
              <span className="delivery-status">
                {formatStatus(item.status)}
              </span>
            </td>
          </>
        )}
      />
    </div>
  );
}

export default DeliveryEarnings;
