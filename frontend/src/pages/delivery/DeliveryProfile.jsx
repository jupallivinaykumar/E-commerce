import { useEffect, useState } from "react";
import {
  getDeliveryProfile,
  updateDeliveryProfile,
} from "../../services/deliveryApi";

function DeliveryProfile() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getDeliveryProfile()
      .then((result) => {
        if (active) setProfile(result);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load your profile.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  function updateField(event) {
    setProfile((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const saved = await updateDeliveryProfile({
        first_name: profile.first_name,
        last_name: profile.last_name,
        phone: profile.phone,
      });
      setProfile(saved);
      setMessage("Profile saved.");
    } catch (requestError) {
      setError(requestError.message || "Unable to save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="delivery-page">
      <div className="delivery-page-heading">
        <div>
          <h2>My Profile</h2>
          <p>View and update your personal information.</p>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {!profile ? (
        <p>Loading profile...</p>
      ) : (
        <form className="delivery-form-card" onSubmit={handleSave}>
          <label htmlFor="delivery-first-name">First Name</label>
          <input
            id="delivery-first-name"
            name="first_name"
            value={profile.first_name || ""}
            onChange={updateField}
            required
          />

          <label htmlFor="delivery-last-name">Last Name</label>
          <input
            id="delivery-last-name"
            name="last_name"
            value={profile.last_name || ""}
            onChange={updateField}
          />

          <label htmlFor="delivery-email">Email Address</label>
          <input id="delivery-email" type="email" value={profile.email} readOnly />

          <label htmlFor="delivery-phone">Phone Number</label>
          <input
            id="delivery-phone"
            name="phone"
            value={profile.phone || ""}
            onChange={updateField}
            required
          />

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      )}
    </div>
  );
}

export default DeliveryProfile;
