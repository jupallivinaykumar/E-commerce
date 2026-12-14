
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiFetch } from "../../services/api";
import { getRoleHome, loginUser } from "../../services/authApi";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkingAuth, setCheckingAuth] = useState(() =>
    Boolean(localStorage.getItem("access"))
  );

  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    async function redirectIfAuthenticated() {
      const accessToken = localStorage.getItem("access");

      if (!accessToken) {
        setCheckingAuth(false);
        return;
      }

      try {
        const user = await apiFetch("/api/accounts/me/");
        navigate(getRoleHome(user.role), { replace: true });
      } catch (error) {
        console.error("Unable to verify the current login.", error);
        if (isMounted) {
          setError("Unable to verify your current login. Please try again.");
          setCheckingAuth(false);
        }
      }
    }

    redirectIfAuthenticated();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const user = await loginUser(email, password);
      navigate(getRoleHome(user.role));
    } catch (error) {
      setError(error.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (checkingAuth) {
    return (
      <section className="container section">
        <p>Checking your account...</p>
      </section>
    );
  }

  return (
    <section className="container section">
      <form className="form-card" onSubmit={handleSubmit}>
        <h1>Login</h1>

        {error && <p className="error-message">{error}</p>}

        <label>Email Address</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <div className="form-extra">
          <Link to="/forgot-password">Forgot Password?</Link>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <p>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </section>
  );
}

export default Login;
