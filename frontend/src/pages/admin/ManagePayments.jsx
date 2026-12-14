import { useEffect, useState } from "react";
import AdminTable from "../../components/admin/AdminTable";
import { getPayments, refundPayment } from "../../services/paymentApi";

const formatLabel = (value = "") =>
  value.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );

function ManagePayments() {
  const [payments, setPayments] = useState([]);
  const [page, setPage] = useState(1);
  const [pageInfo, setPageInfo] = useState({
    count: 0,
    next: null,
    previous: null,
  });
  const [loading, setLoading] = useState(true);
  const [pendingRefund, setPendingRefund] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);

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
          setError(requestError.message || "Unable to load payments.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, reload]);

  async function handleRefund(payment) {
    if (
      !window.confirm(
        `Initiate a full refund of ₹${Number(payment.amount).toLocaleString("en-IN")} for order ${payment.order_number}?`
      )
    ) {
      return;
    }
    const reason = window.prompt("Refund reason (optional):") || "";
    setPendingRefund(payment.id);
    setError("");
    setMessage("");
    try {
      const updated = await refundPayment(payment.id, reason.trim());
      setMessage(
        updated.refund_status === "PROCESSED"
          ? `Refund for order ${payment.order_number} is complete.`
          : `Refund for order ${payment.order_number} was submitted and is awaiting Razorpay confirmation.`
      );
      setReload((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message || "Unable to initiate refund.");
    } finally {
      setPendingRefund(null);
    }
  }

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h1>Payment Management</h1>
          <p>Monitor transactions and manage full Razorpay refunds.</p>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {loading ? (
        <p>Loading payments...</p>
      ) : (
        <AdminTable
          title={`Payment Transactions (${pageInfo.count})`}
          columns={[
            "Payment ID",
            "Order Number",
            "Customer",
            "Amount",
            "Method",
            "Status",
            "Refund",
            "Payment Date",
            "Action",
          ]}
          data={payments.map((payment) => [
            payment.gateway_payment_id || payment.transaction_id,
            payment.order_number,
            payment.customer_email,
            `${payment.currency} ${Number(payment.amount).toLocaleString("en-IN")}`,
            formatLabel(payment.payment_method || payment.method),
            formatLabel(payment.status),
            formatLabel(payment.refund_status),
            new Date(payment.created_at).toLocaleString(),
            payment.gateway === "RAZORPAY" &&
            payment.status === "SUCCESS" &&
            payment.refund_status === "NONE" ? (
              <button
                type="button"
                className="admin-btn admin-btn-small admin-btn-secondary"
                key={payment.id}
                disabled={pendingRefund === payment.id}
                onClick={() => handleRefund(payment)}
              >
                {pendingRefund === payment.id ? "Submitting..." : "Refund"}
              </button>
            ) : (
              "-"
            ),
          ])}
        />
      )}

      {(pageInfo.previous || pageInfo.next) && (
        <div className="product-review-pagination">
          <button
            type="button"
            className="admin-btn admin-btn-secondary"
            disabled={!pageInfo.previous || loading}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Previous
          </button>
          <span>Page {page}</span>
          <button
            type="button"
            className="admin-btn admin-btn-secondary"
            disabled={!pageInfo.next || loading}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default ManagePayments;
