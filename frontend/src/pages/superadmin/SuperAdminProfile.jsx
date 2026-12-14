import { useEffect, useState } from "react";
import {
  getCurrentProfile,
  updateCurrentProfile,
} from "../../services/profileApi";

function SuperAdminProfile() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getCurrentProfile()
      .then((result) => {
        if (active) setProfile(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load profile.");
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

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const saved = await updateCurrentProfile({
        first_name: profile.first_name,
        last_name: profile.last_name,
        phone: profile.phone,
      });
      setProfile(saved);
      setMessage("Profile updated.");
    } catch (requestError) {
      setError(requestError.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section>
      <div className="superadmin-page-heading">
        <h2>My Profile</h2>
        <p>View and update your Super Admin profile information.</p>
      </div>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {!profile ? (
        <p>Loading profile...</p>
      ) : (
        <form className="superadmin-form" onSubmit={handleSubmit}>
          <label htmlFor="profile-first-name">First Name</label>
          <input
            id="profile-first-name"
            name="first_name"
            value={profile.first_name || ""}
            onChange={updateField}
            required
          />

          <label htmlFor="profile-last-name">Last Name</label>
          <input
            id="profile-last-name"
            name="last_name"
            value={profile.last_name || ""}
            onChange={updateField}
          />

          <label htmlFor="profile-email">Email Address</label>
          <input id="profile-email" type="email" value={profile.email} readOnly />

          <label htmlFor="profile-phone">Phone Number</label>
          <input
            id="profile-phone"
            name="phone"
            value={profile.phone || ""}
            onChange={updateField}
          />

          <button
            className="superadmin-primary-btn"
            type="submit"
            disabled={saving}
          >
            {saving ? "Saving..." : "Update Profile"}
          </button>
        </form>
      )}
    </section>
  );
}

export default SuperAdminProfile;
