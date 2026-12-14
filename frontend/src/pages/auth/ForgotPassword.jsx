import { Link } from "react-router-dom";

function ForgotPassword() {
  return (
    <section className="container section">
      <div className="form-card">
        <h1>Password Reset</h1>
        <p>
          Password reset is unavailable because this application does not yet
          have a configured email delivery service.
        </p>
        <p>Contact an administrator for help recovering your account.</p>
        <Link to="/login">Back to Login</Link>
      </div>
    </section>
  );
}

export default ForgotPassword;
