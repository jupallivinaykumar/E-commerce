
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../../services/authApi";

function SuperAdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await loginUser(email, password, "SUPER_ADMIN");
      navigate("/superadmin/dashboard");
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="superadmin-auth-page">
      <form className="superadmin-auth-card" onSubmit={handleLogin}>
        <h2>ShopZone</h2>
        <p>Super Admin Login</p>
        {error && <p className="error-message">{error}</p>}

        <label>Email Address</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter email address"
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
        <small>Authorized platform administrators only.</small>
      </form>
    </div>
  );
}

export default SuperAdminLogin;
