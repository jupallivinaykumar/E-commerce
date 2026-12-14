import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cancelOrder, getOrders } from "../../services/ordersApi";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async (currentPage = 1) => {
    try {
      setLoading(true);
      setError("");
      const data = await getOrders(currentPage);
      setOrders(data.results || []);
      setHasNext(Boolean(data.next));
      setHasPrevious(Boolean(data.previous));
      setPage(currentPage);
    } catch (loadError) {
      setError(loadError.message || "Unable to load your orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders(1);
  }, [loadOrders]);

  async function handleCancel(orderId) {
    if (!window.confirm("Cancel this pending order?")) {
      return;
    }

    try {
      await cancelOrder(orderId);
      await loadOrders(page);
    } catch (cancelError) {
      setError(cancelError.message || "Unable to cancel this order.");
    }
  }

  if (loading) {
    return (
      <section className="container section">
        <div className="page-heading">
          <h1>My Orders</h1>
          <Link to="/account/payments">Payment History</Link>
        </div>
        <p>Loading your orders...</p>
      </section>
    );
  }

  return (
    <section className="container section">
      <h1>My Orders</h1>
      {error && <p className="error-message">{error}</p>}

      {orders.length === 0 && !error ? (
        <div className="empty-state">
          <h2>No orders yet</h2>
          <p>Your orders will appear here after you make a purchase.</p>
          <Link to="/products" className="primary-link">
            Start Shopping
          </Link>
        </div>
      ) : (
        orders.map((order) => (
          <article className="account-panel" key={order.id}>
            <h2>Order {order.order_number}</h2>
            <p>
              Placed {new Date(order.created_at).toLocaleDateString()} ·{" "}
              {order.status}
            </p>
            <p>
              Total: ₹{Number(order.total_amount).toLocaleString("en-IN")}
            </p>
            <ul>
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.product_name} × {item.quantity}
                </li>
              ))}
            </ul>
            {order.status === "PENDING" && (
              <button
                type="button"
                onClick={() => handleCancel(order.id)}
              >
                Cancel order
              </button>
            )}
          </article>
        ))
      )}

      {(hasPrevious || hasNext) && (
        <div className="checkout-steps">
          <button
            type="button"
            disabled={!hasPrevious}
            onClick={() => loadOrders(page - 1)}
          >
            Previous
          </button>
          <span>Page {page}</span>
          <button
            type="button"
            disabled={!hasNext}
            onClick={() => loadOrders(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}

export default MyOrders;
