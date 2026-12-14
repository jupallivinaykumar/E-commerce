
import { NavLink, useNavigate } from "react-router-dom";

function SupportSidebar() {
  const navigate = useNavigate();

  const menuItems = [
    { name: "Dashboard", path: "/support/dashboard", icon: "📊" },
    { name: "Manage Tickets", path: "/support/tickets", icon: "🎫" },
    { name: "Customer Queries", path: "/support/queries", icon: "💬" },
    { name: "Return Requests", path: "/support/returns", icon: "📦" },
    { name: "Refund Requests", path: "/support/refunds", icon: "💰" },
    { name: "Complaints", path: "/support/complaints", icon: "⚠️" },
    { name: "Customer Details", path: "/support/customers", icon: "👥" },
    { name: "Reports", path: "/support/reports", icon: "📈" },
    { name: "Settings", path: "/support/settings", icon: "⚙️" },
  ];

  function handleLogout() {
    if (window.confirm("Are you sure you want to logout?")) {
      navigate("/support/login");
    }
  }

  return (
    <aside className="support-sidebar">
      <div className="support-sidebar-logo">
        <h2>ShopZone</h2>
        <p>Support Agent</p>
      </div>

      <nav className="support-sidebar-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? "support-nav-link active" : "support-nav-link"
            }
          >
            <span>{item.icon}</span>
            {item.name}
          </NavLink>
        ))}
      </nav>

      <button className="support-logout-btn" onClick={handleLogout}>
        🚪 Logout
      </button>
    </aside>
  );
}

export default SupportSidebar;
