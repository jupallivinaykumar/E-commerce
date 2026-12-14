import { useEffect, useState } from "react";
import {
  getSellerProfile,
  updateSellerProfile,
} from "../../services/sellerApi";

function StoreProfile() {
  const [store, setStore] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getSellerProfile()
      .then((profile) => {
        if (active) setStore(profile);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load store profile.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  function handleChange(event) {
    setStore((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const saved = await updateSellerProfile({
        store_name: store.store_name,
        business_email: store.business_email,
        phone: store.phone,
        business_address: store.business_address,
      });
      setStore(saved);
      setMessage("Store profile saved.");
    } catch (requestError) {
      setError(requestError.message || "Unable to save store profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h1 className="seller-page-title">Store Profile</h1>
      <p className="seller-page-description">Manage your store information.</p>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {!store ? (
        <p>Loading store profile...</p>
      ) : (
        <form className="seller-form-card" onSubmit={handleSubmit}>
          <label htmlFor="store-name">Store Name</label>
          <input
            id="store-name"
            name="store_name"
            value={store.store_name}
            onChange={handleChange}
            required
          />

          <label htmlFor="store-email">Business Email Address</label>
          <input
            id="store-email"
            type="email"
            name="business_email"
            value={store.business_email}
            onChange={handleChange}
            required
          />

          <label htmlFor="store-phone">Phone Number</label>
          <input
            id="store-phone"
            name="phone"
            value={store.phone}
            onChange={handleChange}
            required
          />

          <label htmlFor="store-address">Business Address</label>
          <textarea
            id="store-address"
            name="business_address"
            value={store.business_address}
            onChange={handleChange}
            rows="4"
            required
          />

          <p>Application status: {store.status}</p>
          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Store Profile"}
          </button>
        </form>
      )}
    </div>
  );
}

export default StoreProfile;
