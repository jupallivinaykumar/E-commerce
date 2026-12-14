import { Link } from "react-router-dom";

function DeliveryRegister() {
  return (
    <div className="delivery-auth-page">
      <section className="delivery-auth-card">
        <h2>ShopZone</h2>
        <h3>Delivery Partner Accounts</h3>
        <p>
          Delivery access is provisioned by an administrator. Public delivery
          registration is disabled so users cannot assign themselves a staff role.
        </p>
        <Link to="/delivery/login">Sign in</Link>
      </section>
    </div>
  );
}

export default DeliveryRegister;
