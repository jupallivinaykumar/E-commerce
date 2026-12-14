import { Link, useLocation, useSearchParams } from "react-router-dom";

function PaymentFailure() {
  const [searchParams] = useSearchParams();
  const location = useLocation();

  return (
    <section className="container section empty-state">
      <h1>Payment not completed</h1>
      <p>
        {location.state?.message ||
          "Your order remains unpaid. You can retry the payment securely."}
      </p>
      {searchParams.get("payment_id") && (
        <p>Payment reference: {searchParams.get("payment_id")}</p>
      )}
      {searchParams.get("payment_id") ? (
        <Link
          to={`/checkout/payment?retry_payment_id=${searchParams.get("payment_id")}`}
          className="primary-link"
        >
          Retry Payment
        </Link>
      ) : (
        <Link to="/checkout/payment" className="primary-link">
          Return to Payment
        </Link>
      )}
      <Link to="/account/payments">View Payment History</Link>
    </section>
  );
}

export default PaymentFailure;
