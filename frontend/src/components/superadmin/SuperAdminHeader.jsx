
import { Link } from "react-router-dom";

function SuperAdminHeader() {
  return (
    <header className="superadmin-header">
      <div>
        <h2>Super Admin Dashboard</h2>
        <p>Manage and monitor the entire ShopZone platform.</p>
      </div>

      <Link to="/superadmin/profile" className="superadmin-header-profile">
        <div className="superadmin-avatar">SA</div>
        <div>
          <strong>Super Admin</strong>
          <small>Platform Owner</small>
        </div>
      </Link>
    </header>
  );
}

export default SuperAdminHeader;
