import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getOrder,
  updateOrderStatus,
} from "../../services/ordersApi";

const orderStatuses = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
];

const formatLabel = (value = "") =>
  value.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );

function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getOrder(id)
      .then((result) => {
        if (!active) return;
        setOrder(result);
        setStatus(result.status);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load order.");
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function saveStatus() {
    setSaving(true);
    setError("");
    try {
      const updated = await updateOrderStatus(id, status);
      setOrder(updated);
    } catch (requestError) {
      setError(requestError.message || "Unable to update order status.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h1>Order Details</h1>
          <p>Order ID: {order?.order_number || id}</p>
        </div>
        <Link to="/admin/orders" className="admin-btn admin-btn-secondary">
          Back to Orders
        </Link>
      </div>

      {error && <p role="alert">{error}</p>}
      {!order ? (
        <p>Loading order...</p>
      ) : (
        <>
          <section className="admin-card">
            <h3>Customer Information</h3>
            <p><strong>Email:</strong> {order.user_email || "—"}</p>
            <p><strong>Address:</strong> {order.shipping_address}</p>
            <p>
              <strong>Placed:</strong>{" "}
              {new Date(order.created_at).toLocaleString()}
            </p>
            <p><strong>Payment:</strong> {formatLabel(order.payment_status)}</p>
          </section>

          <section className="admin-card">
            <h3>Ordered Products</h3>
            <div className="table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.product_name}</td>
                      <td>{item.quantity}</td>
                      <td>₹{Number(item.unit_price).toLocaleString("en-IN")}</td>
                      <td>₹{Number(item.line_total).toLocaleString("en-IN")}</td>
                    </tr>
                  ))}
                  {order.items.length === 0 && (
                    <tr>
                      <td colSpan="4">No items found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <h3>
              Total Amount: ₹
              {Number(order.total_amount).toLocaleString("en-IN")}
            </h3>
          </section>

          <section className="admin-card">
            <h3>Order Status</h3>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              {orderStatuses.map((item) => (
                <option key={item} value={item}>
                  {formatLabel(item)}
                </option>
              ))}
            </select>
            <button
              className="admin-btn"
              style={{ marginTop: 15 }}
              type="button"
              disabled={saving || status === order.status}
              onClick={saveStatus}
            >
              {saving ? "Saving..." : "Update Status"}
            </button>
          </section>
        </>
      )}
    </div>
  );
}

export default OrderDetails;
