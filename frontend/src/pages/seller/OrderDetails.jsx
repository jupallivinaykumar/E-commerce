import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getOrder } from "../../services/ordersApi";

function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getOrder(id)
      .then((result) => {
        if (active) setOrder(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load order.");
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div>
      <h1 className="seller-page-title">Order Details</h1>
      <p className="seller-page-description">
        Order ID: {order?.order_number || id}
      </p>

      {error && <p role="alert">{error}</p>}
      {!order ? (
        <p>Loading order...</p>
      ) : (
        <>
          <div className="seller-details-grid">
            <section className="seller-detail-card">
              <h3>Customer Information</h3>
              <p><strong>Email:</strong> {order.user_email || "—"}</p>
              <p><strong>Shipping Address:</strong> {order.shipping_address}</p>
              <p>
                <strong>Order Date:</strong>{" "}
                {new Date(order.created_at).toLocaleString()}
              </p>
            </section>

            <section className="seller-detail-card">
              <h3>Your Products</h3>
              {order.items.map((item) => (
                <p key={item.id}>
                  {item.product_name} × {item.quantity} — ₹
                  {Number(item.line_total).toLocaleString("en-IN")}
                </p>
              ))}
              <p><strong>Status:</strong> {order.status}</p>
              <p>
                <strong>Your item total:</strong> ₹
                {Number(order.total_amount).toLocaleString("en-IN")}
              </p>
            </section>
          </div>

          <Link className="seller-secondary-link" to="/seller/orders">
            Back to Orders
          </Link>
        </>
      )}
    </div>
  );
}

export default OrderDetails;
