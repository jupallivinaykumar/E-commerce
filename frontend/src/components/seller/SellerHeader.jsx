
import { Link } from "react-router-dom";

function SellerHeader() {
  return (
    <header className="seller-header">
      <div>
        <h2>Seller Dashboard</h2>
        <p>Manage your store and business</p>
      </div>

      <div className="seller-header-actions">
        <button type="button" className="seller-notification-btn">
          🔔
        </button>

        <Link to="/seller/store-profile" className="seller-profile-link">
          <span className="seller-avatar">S</span>
          <span>Seller</span>
        </Link>
      </div>
    </header>
  );
}

export default SellerHeader;
