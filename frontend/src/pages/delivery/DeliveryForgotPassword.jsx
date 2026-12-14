import { Link } from "react-router-dom";

function DeliveryForgotPassword() {
  return (
    <div className="delivery-auth-page">
      <section className="delivery-auth-card">
        <h2>Password Reset</h2>
        <p>
          Password reset email delivery is not configured. Contact an
          administrator to recover your delivery account.
        </p>
        <Link to="/delivery/login">Back to Delivery Login</Link>
      </section>
    </div>
  );
}

export default DeliveryForgotPassword;
