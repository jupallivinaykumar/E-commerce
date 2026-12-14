import { Link } from "react-router-dom";

function SupportRegister() {
  return (
    <div className="support-auth-page">
      <section className="support-auth-card">
        <h2>ShopZone</h2>
        <h3>Support Agent Accounts</h3>
        <p>
          Support access is provisioned by an administrator. Public registration
          cannot create staff accounts.
        </p>
        <Link to="/support/login">Sign in</Link>
      </section>
    </div>
  );
}

export default SupportRegister;
