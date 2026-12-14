import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getOrder } from "../../services/ordersApi";
import { getPayment } from "../../services/paymentApi";

function OrderSuccess() {
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [payment, setPayment] = useState(location.state?.payment || null);
  const [loadedOrderId, setLoadedOrderId] = useState("");
  const [error, setError] = useState("");
  const orderId =
    location.state?.order?.id || sessionStorage.getItem("lastOrderId");
  const loading =
    !order && Boolean(orderId) && loadedOrderId !== String(orderId);

  useEffect(() => {
    if (order || !orderId) return undefined;

    let isMounted = true;

    getOrder(orderId)
      .then((data) => {
        if (isMounted) {
          setOrder(data);
        }
      })
      .catch((loadError) => {
        if (isMounted) {
          setError(loadError.message || "Unable to load order details.");
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoadedOrderId(String(orderId));
        }
      });

    return () => {
      isMounted = false;
    };
  }, [order, orderId]);

  useEffect(() => {
    if (payment) return undefined;
    const paymentId =
      location.state?.payment?.id || sessionStorage.getItem("lastPaymentId");
    if (!paymentId) return undefined;

    let isMounted = true;
    getPayment(paymentId)
      .then((data) => {
        if (isMounted) setPayment(data);
      })
      .catch((loadError) => {
        if (isMounted) {
          setError(loadError.message || "Unable to load payment details.");
        }
      });

    return () => {
      isMounted = false;
    };
  }, [location.state, payment]);

  return (
    <section className="container section empty-state">
      {loading ? (
        <p>Loading order details...</p>
      ) : order ? (
        <>
          <h1>
            {payment?.status === "SUCCESS"
              ? "Payment successful"
              : "Order placed"}
          </h1>
          <p>Order number: {order.order_number}</p>
          <p>
            Total: ₹{Number(order.total_amount).toLocaleString("en-IN")}
          </p>
          <p>Payment status: {payment?.status || order.payment_status}</p>
          {payment && (
            <>
              <p>
                Payment ID: {payment.gateway_payment_id || payment.transaction_id}
              </p>
              <p>Payment method: {payment.payment_method || payment.method}</p>
              <p>
                Payment date: {new Date(payment.created_at).toLocaleString()}
              </p>
            </>
          )}
        </>
      ) : (
        <>
          <h1>Order details unavailable</h1>
          <p>{error || "No recent order was found for this account."}</p>
        </>
      )}
      <Link to="/account/orders" className="primary-link">
        View My Orders
      </Link>
      <Link to="/account/payments">View Payment History</Link>
    </section>
  );
}

export default OrderSuccess;
