
import { Link } from "react-router-dom";

function DeliveryHeader() {
  return (
    <header className="delivery-header">
      <div>
        <h2>Delivery Partner Dashboard</h2>
        <p>Manage your assigned deliveries.</p>
      </div>

      <div className="delivery-header-actions">
        <span className="delivery-avatar">D</span>
        <Link to="/delivery/profile">Delivery Partner</Link>
      </div>
    </header>
  );
}

export default DeliveryHeader;
