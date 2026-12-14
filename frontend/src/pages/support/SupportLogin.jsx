import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../../services/authApi";

function SupportLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await loginUser(email, password, "SUPPORT");
      navigate("/support/dashboard");
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="support-auth-page">
      <form className="support-auth-card" onSubmit={handleLogin}>
        <h2>ShopZone</h2>
        <h3>Support Agent Login</h3>
        <p>Login to manage customer support requests.</p>
        {error && <p className="error-message">{error}</p>}

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <Link to="/support/forgot-password">Forgot Password?</Link>
        <p>
          New support agent? <Link to="/support/register">Register</Link>
        </p>
      </form>
    </div>
  );
}

export default SupportLogin;