import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPayments } from "../../services/paymentApi";

function MyPayments() {
  const [payments, setPayments] = useState([]);
  const [page, setPage] = useState(1);
  const [pageInfo, setPageInfo] = useState({
    count: 0,
    next: null,
    previous: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getPayments(page)
      .then((response) => {
        if (!active) return;
        setPayments(response.results || []);
        setPageInfo({
          count: response.count || 0,
          next: response.next,
          previous: response.previous,
        });
        setError("");
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load payment history.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page]);

  return (
    <section className="container section">
      <h1>Payment History</h1>
      {error && <p className="error-message" role="alert">{error}</p>}
      {loading ? (
        <p>Loading payment history...</p>
      ) : payments.length ? (
        <>
          {payments.map((payment) => (
            <article className="account-panel" key={payment.id}>
              <h2>Order {payment.order_number}</h2>
              <p>Payment ID: {payment.gateway_payment_id || payment.transaction_id}</p>
              <p>
                Amount: {payment.currency}{" "}
                {Number(payment.amount).toLocaleString("en-IN")}
              </p>
              <p>Method: {payment.payment_method || payment.method}</p>
              <p>Status: {payment.status}</p>
              <p>Payment date: {new Date(payment.created_at).toLocaleString()}</p>
              {payment.refund_status !== "NONE" && (
                <p>Refund status: {payment.refund_status}</p>
              )}
              {payment.status === "FAILED" &&
                payment.gateway === "RAZORPAY" && (
                  <Link
                    className="primary-link"
                    to={`/checkout/payment?retry_payment_id=${payment.id}`}
                  >
                    Retry Payment
                  </Link>
                )}
            </article>
          ))}
          {(pageInfo.previous || pageInfo.next) && (
            <div className="checkout-steps">
              <button
                type="button"
                disabled={!pageInfo.previous}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Previous
              </button>
              <span>Page {page}</span>
              <button
                type="button"
                disabled={!pageInfo.next}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state">
          <h2>No payments yet</h2>
          <p>Payment receipts will appear here after checkout.</p>
          <Link to="/products" className="primary-link">
            Browse products
          </Link>
        </div>
      )}
    </section>
  );
}

export default MyPayments;
