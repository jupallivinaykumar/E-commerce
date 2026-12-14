import { Link } from "react-router-dom";

function SupportForgotPassword() {
  return (
    <div className="support-auth-page">
      <section className="support-auth-card">
        <h2>Password Reset</h2>
        <p>
          Password reset email delivery is not configured. Contact an
          administrator to recover your support account.
        </p>
        <Link to="/support/login">Back to Support Login</Link>
      </section>
    </div>
  );
}

export default SupportForgotPassword;
