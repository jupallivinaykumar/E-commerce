import { Link } from "react-router-dom";

function SellerSettings() {
  return (
    <div>
      <h1 className="seller-page-title">Seller Settings</h1>
      <p className="seller-page-description">
        Notification preferences are not currently stored by the backend.
      </p>
      <p>
        You can update your database-backed store details on the{" "}
        <Link to="/seller/store-profile">Store Profile</Link> page.
      </p>
    </div>
  );
}

export default SellerSettings;
