import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  createManagedUser,
  getManagedUser,
  resetManagedUserPassword,
  updateManagedUser,
} from "../../services/adminApi";

const roles = ["ADMIN", "SELLER", "CUSTOMER", "DELIVERY", "SUPPORT"];
const statuses = ["ACTIVE", "INACTIVE", "SUSPENDED"];

function UserManagementForm({ mode, defaultRole = "" }) {
  const { id } = useParams();
  const isEditing = mode === "edit";
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    email: "",
    phone: "",
    role: defaultRole,
    account_status: "ACTIVE",
    store_name_input: "",
    business_address_input: "",
    password: "",
    confirm_password: "",
  });
  const [passwords, setPasswords] = useState({
    password: "",
    confirm_password: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);

  useEffect(() => {
    if (!isEditing) return undefined;

    let active = true;
    getManagedUser(id)
      .then((user) => {
        if (!active) return;
        setForm({
          first_name: user.first_name || "",
          last_name: user.last_name || "",
          username: user.username || "",
          email: user.email || "",
          phone: user.phone || "",
          role: user.role,
          account_status: user.account_status,
          store_name_input: user.store_name || "",
          business_address_input: user.business_address || "",
          password: "",
          confirm_password: "",
        });
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load user.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, isEditing]);

  function updateForm(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function submitUser(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    const userData = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      username: form.username.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      role: form.role,
      account_status: form.account_status,
    };
    if (form.role === "SELLER") {
      userData.store_name_input = form.store_name_input.trim();
      userData.business_address_input = form.business_address_input.trim();
    }

    try {
      if (isEditing) {
        await updateManagedUser(id, userData);
        setMessage("User details updated.");
      } else {
        await createManagedUser({
          ...userData,
          password: form.password,
          confirm_password: form.confirm_password,
        });
        setForm((current) => ({
          ...current,
          first_name: "",
          last_name: "",
          username: "",
          email: "",
          phone: "",
          store_name_input: "",
          business_address_input: "",
          password: "",
          confirm_password: "",
        }));
        setMessage("User account created.");
      }
    } catch (requestError) {
      setError(requestError.message || "Unable to save user.");
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setResettingPassword(true);
    try {
      await resetManagedUserPassword(id, passwords);
      setPasswords({ password: "", confirm_password: "" });
      setMessage("Password reset successfully.");
    } catch (requestError) {
      setError(requestError.message || "Unable to reset password.");
    } finally {
      setResettingPassword(false);
    }
  }

  if (loading) {
    return <p>Loading user details...</p>;
  }

  return (
    <section>
      <div className="superadmin-page-heading superadmin-user-page-heading">
        <div>
          <h2>{isEditing ? "Edit User" : "Create User"}</h2>
          <p>
            {isEditing
              ? `User ID: ${id}`
              : "Create a database-backed account for a platform role."}
          </p>
        </div>
        <Link className="superadmin-primary-btn" to="/superadmin/users">
          Back to Users
        </Link>
      </div>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <form className="superadmin-form" onSubmit={submitUser}>
        <label htmlFor="managed-first-name">First Name</label>
        <input
          id="managed-first-name"
          name="first_name"
          value={form.first_name}
          onChange={updateForm}
          required
        />

        <label htmlFor="managed-last-name">Last Name</label>
        <input
          id="managed-last-name"
          name="last_name"
          value={form.last_name}
          onChange={updateForm}
          required
        />

        <label htmlFor="managed-username">Username</label>
        <input
          id="managed-username"
          name="username"
          value={form.username}
          onChange={updateForm}
          autoComplete="username"
          required
        />

        <label htmlFor="managed-email">Email</label>
        <input
          id="managed-email"
          type="email"
          name="email"
          value={form.email}
          onChange={updateForm}
          autoComplete="email"
          required
        />

        <label htmlFor="managed-phone">Phone Number</label>
        <input
          id="managed-phone"
          type="tel"
          name="phone"
          maxLength={15}
          value={form.phone}
          onChange={updateForm}
          required
        />

        <label htmlFor="managed-role">Role</label>
        <select
          id="managed-role"
          name="role"
          value={form.role}
          onChange={updateForm}
          disabled={Boolean(defaultRole)}
          required
        >
          <option value="" disabled>Select role</option>
          {roles.map((role) => (
            <option key={role} value={role}>
              {role.replace("_", " ")}
            </option>
          ))}
        </select>

        <label htmlFor="managed-account-status">Account Status</label>
        <select
          id="managed-account-status"
          name="account_status"
          value={form.account_status}
          onChange={updateForm}
          required
        >
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status.charAt(0) + status.slice(1).toLowerCase()}
            </option>
          ))}
        </select>

        {form.role === "SELLER" && (
          <>
            <label htmlFor="managed-store-name">Store Name</label>
            <input
              id="managed-store-name"
              name="store_name_input"
              value={form.store_name_input}
              onChange={updateForm}
              required
            />
            <label htmlFor="managed-business-address">Business Address</label>
            <textarea
              id="managed-business-address"
              name="business_address_input"
              value={form.business_address_input}
              onChange={updateForm}
              rows="3"
              required
            />
          </>
        )}

        {!isEditing && (
          <>
            <label htmlFor="managed-password">Password</label>
            <input
              id="managed-password"
              type="password"
              name="password"
              value={form.password}
              onChange={updateForm}
              autoComplete="new-password"
              minLength={8}
              required
            />
            <label htmlFor="managed-confirm-password">Confirm Password</label>
            <input
              id="managed-confirm-password"
              type="password"
              name="confirm_password"
              value={form.confirm_password}
              onChange={updateForm}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </>
        )}

        <button
          className="superadmin-primary-btn"
          type="submit"
          disabled={saving}
        >
          {saving ? "Saving..." : isEditing ? "Save Changes" : "Create User"}
        </button>
      </form>

      {isEditing && (
        <form className="superadmin-form" onSubmit={changePassword}>
          <h3>Reset Password</h3>
          <label htmlFor="reset-password">New Password</label>
          <input
            id="reset-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={passwords.password}
            onChange={(event) =>
              setPasswords((current) => ({
                ...current,
                password: event.target.value,
              }))
            }
            required
          />
          <label htmlFor="reset-confirm-password">Confirm New Password</label>
          <input
            id="reset-confirm-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={passwords.confirm_password}
            onChange={(event) =>
              setPasswords((current) => ({
                ...current,
                confirm_password: event.target.value,
              }))
            }
            required
          />
          <button
            className="superadmin-primary-btn"
            type="submit"
            disabled={resettingPassword}
          >
            {resettingPassword ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      )}
    </section>
  );
}

export default UserManagementForm;
