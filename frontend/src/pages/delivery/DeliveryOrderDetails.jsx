import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getDeliveryAssignment } from "../../services/deliveryApi";

const formatStatus = (status = "") =>
  status.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );

function DeliveryOrderDetails() {
  const { id } = useParams();
  const [assignment, setAssignment] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getDeliveryAssignment(id)
      .then((result) => {
        if (active) setAssignment(result);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load delivery details.");
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (error) {
    return <p role="alert">{error}</p>;
  }
  if (!assignment) {
    return <p>Loading delivery details...</p>;
  }

  return (
    <div className="delivery-page">
      <div className="delivery-page-heading">
        <div>
          <h2>Order Details</h2>
          <p>Order ID: {assignment.order_number}</p>
        </div>
        <Link to="/delivery/orders" className="delivery-secondary-link">
          Back to Orders
        </Link>
      </div>

      <div className="delivery-details-grid">
        <section className="delivery-info-card">
          <h3>Customer Information</h3>
          <p><strong>Name:</strong> {assignment.customer_name}</p>
          <p><strong>Phone:</strong> {assignment.customer_phone || "—"}</p>
          <p><strong>Email:</strong> {assignment.customer_email || "—"}</p>
          <p><strong>Address:</strong> {assignment.shipping_address}</p>
        </section>

        <section className="delivery-info-card">
          <h3>Order Information</h3>
          <p>
            <strong>Items:</strong>{" "}
            {assignment.items?.length
              ? assignment.items
                  .map((item) => `${item.product_name} × ${item.quantity}`)
                  .join(", ")
              : "No items"}
          </p>
          <p>
            <strong>Order Amount:</strong>{" "}
            ₹{Number(assignment.order_total || 0).toLocaleString("en-IN")}
          </p>
          <p>
            <strong>Order Date:</strong>{" "}
            {new Date(assignment.order_created_at).toLocaleString()}
          </p>
          <p><strong>Status:</strong> {formatStatus(assignment.status)}</p>
          <p><strong>Tracking:</strong> {assignment.tracking_number}</p>
        </section>
      </div>

      <div className="delivery-action-card">
        <h3>Manage Delivery</h3>
        <p>Update the delivery progress for this order.</p>
        <Link
          to={`/delivery/orders/${assignment.id}/update-status`}
          className="delivery-primary-link"
        >
          Update Delivery Status
        </Link>
      </div>
    </div>
  );
}

export default DeliveryOrderDetails;
