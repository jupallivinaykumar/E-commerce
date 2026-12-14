
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { apiFetch } from "../../services/api";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const [firstName, ...lastName] = form.name.trim().split(/\s+/);

    try {
      setLoading(true);
      setError("");
      await apiFetch("/api/accounts/register/", {
        method: "POST",
        auth: false,
        body: {
          email: form.email.trim(),
          password: form.password,
          first_name: firstName,
          last_name: lastName.join(" "),
        },
      });
      navigate("/login", { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Unable to create your account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="container section">
      <form className="form-card" onSubmit={handleSubmit}>
        <h1>Create Account</h1>
        {error && <p className="error-message">{error}</p>}

        <label>Full Name</label>
        <input name="name" value={form.name} onChange={handleChange} required />

        <label>Email Address</label>
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <label>Password</label>
        <input
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <label>Confirm Password</label>
        <input
          name="confirmPassword"
          type="password"
          value={form.confirmPassword}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Create Account"}
        </button>
        <p>Already registered? <Link to="/login">Login</Link></p>
      </form>
    </section>
  );
}

export default Register;
