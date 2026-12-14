import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DeliveryTable from "../../components/delivery/DeliveryTable";
import { getDeliveryAssignments } from "../../services/deliveryApi";

const formatStatus = (status = "") =>
  status.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );

function AssignedOrders() {
  const [assignments, setAssignments] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getDeliveryAssignments()
      .then((rows) => {
        if (active) setAssignments(rows);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load assigned orders.");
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
          <h2>Assigned Orders</h2>
          <p>View and manage orders assigned to you.</p>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}

      <DeliveryTable
        title="My Assigned Orders"
        columns={[
          "Order ID",
          "Customer",
          "Phone",
          "Delivery Address",
          "Date",
          "Status",
          "Action",
        ]}
        data={assignments}
        renderRow={(assignment) => (
          <>
            <td>{assignment.order_number}</td>
            <td>{assignment.customer_name}</td>
            <td>{assignment.customer_phone || "—"}</td>
            <td>{assignment.shipping_address}</td>
            <td>
              {assignment.order_created_at
                ? new Date(assignment.order_created_at).toLocaleDateString()
                : "—"}
            </td>
            <td>
              <span className="delivery-status">
                {formatStatus(assignment.status)}
              </span>
            </td>
            <td>
              <Link to={`/delivery/orders/${assignment.id}`}>View Details</Link>
            </td>
          </>
        )}
      />
    </div>
  );
}

export default AssignedOrders;
