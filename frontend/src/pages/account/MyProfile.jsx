
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../services/api";

function MyProfile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProfile() {
      const accessToken = localStorage.getItem("access");

      if (!accessToken) {
        setError("Please login to view your profile.");
        setLoading(false);
        return;
      }

      try {
        const data = await apiFetch("/api/accounts/me/");

        setProfile({
          name:
            `${data.first_name || ""} ${data.last_name || ""}`.trim() ||
            data.username ||
            "",
          email: data.email || "",
          phone: data.phone || ""
        });
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <section className="container section customer-account">
        <p>Loading profile...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="container section customer-account">
        <h1>My Profile</h1>
        <p>{error}</p>
      </section>
    );
  }

  const initials = profile.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "U";

  return (
    <section className="container section customer-account">
      <header className="account-page-heading">
        <div>
          <p className="account-eyebrow">SHOPZONE ACCOUNT</p>
          <h1>Welcome back, {profile.name || "Shopper"}</h1>
          <p>Manage your account and keep track of your shopping.</p>
        </div>
        <Link to="/products" className="account-shop-link">
          Continue shopping
        </Link>
      </header>

      <div className="account-layout">
        <aside className="account-sidebar">
          <div className="account-user">
            <span className="account-avatar" aria-hidden="true">{initials}</span>
            <div>
              <strong>{profile.name || "ShopZone customer"}</strong>
              <span>{profile.email}</span>
            </div>
          </div>

          <nav className="account-navigation" aria-label="Account navigation">
            <Link to="/account/profile" className="active" aria-current="page">
              My profile
            </Link>
            <Link to="/account/orders">My orders</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/cart">Shopping cart</Link>
          </nav>
        </aside>

        <div className="account-main">
          <section className="account-panel">
            <div className="account-panel-heading">
              <div>
                <h2>Personal information</h2>
                <p>Your details associated with this account.</p>
              </div>
              <span className="account-badge">Customer account</span>
            </div>

            <dl className="account-details">
              <div>
                <dt>Full name</dt>
                <dd>{profile.name || "Not provided"}</dd>
              </div>
              <div>
                <dt>Email address</dt>
                <dd>{profile.email || "Not provided"}</dd>
              </div>
              <div>
                <dt>Phone number</dt>
                <dd>{profile.phone || "Not provided"}</dd>
              </div>
            </dl>
          </section>

          <section className="account-shortcuts" aria-label="Shopping shortcuts">
            <Link to="/account/orders">
              <span>Order history</span>
              <strong>View your purchases</strong>
            </Link>
            <Link to="/wishlist">
              <span>Saved items</span>
              <strong>Visit your wishlist</strong>
            </Link>
            <Link to="/products">
              <span>Shop products</span>
              <strong>Find something you love</strong>
            </Link>
          </section>
        </div>
      </div>
    </section>
  );
}

export default MyProfile;
