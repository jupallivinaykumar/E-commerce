
import { Link } from "react-router-dom";

function AdminHeader() {
  return (
    <header className="admin-header">
      <div>
        <h2>Admin Panel</h2>
        <p>Manage your online store</p>
      </div>

      <div className="admin-header-actions">
        <button type="button" className="notification-button">
          ♧
        </button>

        <div className="admin-profile">
          <div className="admin-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <small>Store Owner</small>
          </div>
        </div>

        <Link to="/admin/login" className="admin-logout">
          Logout
        </Link>
      </div>
    </header>
  );
}

export default AdminHeader;
