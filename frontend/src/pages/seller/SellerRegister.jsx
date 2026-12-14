import { useState } from "react";
import { Link } from "react-router-dom";
import { submitSellerApplication } from "../../services/sellerApi";

function SellerRegister() {
  const [formData, setFormData] = useState({
    store_name: "",
    business_email: "",
    phone: "",
    business_address: "",
  });
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await submitSellerApplication(formData);
      setSubmitted(true);
    } catch (requestError) {
      setError(requestError.message || "Unable to submit seller application.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="seller-auth-page">
      {submitted ? (
        <div className="seller-auth-card seller-register-card">
          <h1>Application Submitted</h1>
          <p>Your seller application has been saved for administrator review.</p>
          <Link to="/login">Return to customer login</Link>
        </div>
      ) : (
        <form
          className="seller-auth-card seller-register-card"
          onSubmit={handleSubmit}
        >
          <h1>Seller Application</h1>
          <p>Sign in as a customer before submitting your store details.</p>
          <p>
            <Link to="/login">Customer login</Link>
          </p>

          {error && <p role="alert">{error}</p>}

          <label htmlFor="seller-store-name">Store Name</label>
          <input
            id="seller-store-name"
            name="store_name"
            value={formData.store_name}
            onChange={handleChange}
            required
          />

          <label htmlFor="seller-business-email">Business Email</label>
          <input
            id="seller-business-email"
            type="email"
            name="business_email"
            value={formData.business_email}
            onChange={handleChange}
            required
          />

          <label htmlFor="seller-phone">Phone Number</label>
          <input
            id="seller-phone"
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            required
          />

          <label htmlFor="seller-address">Business Address</label>
          <textarea
            id="seller-address"
            name="business_address"
            value={formData.business_address}
            onChange={handleChange}
            rows="4"
            required
          />

          <button type="submit" disabled={saving}>
            {saving ? "Submitting..." : "Submit Application"}
          </button>
        </form>
      )}
    </section>
  );
}

export default SellerRegister;
