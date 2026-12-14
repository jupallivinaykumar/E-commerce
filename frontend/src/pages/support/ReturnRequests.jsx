import { useEffect, useState } from "react";
import { getOrders } from "../../services/ordersApi";

function ReturnRequests() {
  const [returns, setReturns] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getOrders()
      .then((page) => {
        if (active) {
          setReturns((page.results || []).filter((order) => order.status === "RETURNED"));
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load returned orders.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="support-page">
      <div className="support-page-heading">
        <h2>Returned Orders</h2>
        <p>Orders currently recorded with a returned status.</p>
      </div>

      {error && <p role="alert">{error}</p>}
      <div className="support-table-container">
        <table className="support-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Products</th>
              <th>Order Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {returns.map((order) => (
              <tr key={order.id}>
                <td>{order.order_number}</td>
                <td>{order.user_email || "Customer"}</td>
                <td>{order.items.map((item) => item.product_name).join(", ")}</td>
                <td>₹{Number(order.total_amount).toLocaleString("en-IN")}</td>
                <td>{order.status}</td>
              </tr>
            ))}
            {returns.length === 0 && (
              <tr>
                <td colSpan="5">No returned orders found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="support-info-note">
        Return request reasons and review workflows are not stored yet; this list shows only returned orders.
      </p>
    </div>
  );
}

export default ReturnRequests;
