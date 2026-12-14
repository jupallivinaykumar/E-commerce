import { Link } from "react-router-dom";

function SellerForgotPassword() {
  return (
    <div className="seller-auth-page">
      <section className="seller-auth-card">
        <h1>Password Reset</h1>
        <p>
          Password reset email delivery is not configured. Contact an
          administrator to recover your seller account.
        </p>
        <Link to="/seller/login">Back to Seller Login</Link>
      </section>
    </div>
  );
}

export default SellerForgotPassword;
