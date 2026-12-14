import { useEffect, useState } from "react";
import DeliveryTable from "../../components/delivery/DeliveryTable";
import { getDeliveryAssignments } from "../../services/deliveryApi";

const formatStatus = (status = "") =>
  status.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );

function DeliveryHistory() {
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getDeliveryAssignments()
      .then((rows) => {
        if (active) {
          setHistory(
            rows.filter((item) =>
              ["DELIVERED", "FAILED"].includes(item.status)
            )
          );
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load delivery history.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="delivery-page">
      <div className="delivery-page-heading">
        <div>
          <h2>Delivery History</h2>
          <p>Review completed or failed deliveries from your assignments.</p>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}
      <DeliveryTable
        title="Previous Deliveries"
        columns={["Order ID", "Customer", "Address", "Date", "Status"]}
        data={history}
        renderRow={(item) => (
          <>
            <td>{item.order_number}</td>
            <td>{item.customer_name}</td>
            <td>{item.shipping_address}</td>
            <td>
              {new Date(
                item.delivered_at || item.assigned_at
              ).toLocaleDateString()}
            </td>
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

export default DeliveryHistory;
