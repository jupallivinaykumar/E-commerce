
import { Link } from "react-router-dom";

function SupportHeader() {
  return (
    <header className="support-header">
      <div>
        <h2>Support Agent Dashboard</h2>
        <p>Manage customer queries, complaints and requests.</p>
      </div>

      <div className="support-header-actions">
        <span className="support-avatar">S</span>
        <Link to="/support/settings">Support Agent</Link>
      </div>
    </header>
  );
}

export default SupportHeader;
