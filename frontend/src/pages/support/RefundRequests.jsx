import { useEffect, useState } from "react";
import { getPayments } from "../../services/paymentsApi";

function RefundRequests() {
  const [refunds, setRefunds] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getPayments()
      .then((page) => {
        if (active) {
          setRefunds(
            (page.results || []).filter((payment) => payment.status === "REFUNDED")
          );
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load refunds.");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="support-page">
      <div className="support-page-heading">
        <h2>Refund Records</h2>
        <p>Refunded transactions recorded in the payment database.</p>
      </div>

      {error && <p role="alert">{error}</p>}
      <div className="support-table-container">
        <table className="support-table">
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Order ID</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {refunds.map((payment) => (
              <tr key={payment.id}>
                <td>{payment.transaction_id}</td>
                <td>{payment.order_number}</td>
                <td>₹{Number(payment.amount).toLocaleString("en-IN")}</td>
                <td>{payment.method}</td>
                <td>{payment.status}</td>
              </tr>
            ))}
            {refunds.length === 0 && (
              <tr>
                <td colSpan="5">No refunded transactions found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="support-info-note">
        Refund requests are not modeled yet. This view only displays transactions already recorded as refunded; it does not initiate a payment-provider refund.
      </p>
    </div>
  );
}

export default RefundRequests;
