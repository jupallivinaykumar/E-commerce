
import { NavLink, useNavigate } from "react-router-dom";

function SuperAdminSidebar() {
  const navigate = useNavigate();

  const menuItems = [
    { name: "Dashboard", path: "/superadmin/dashboard", icon: "📊" },
    { name: "Manage Admins", path: "/superadmin/admins", icon: "👨‍💼" },
    { name: "Roles", path: "/superadmin/roles", icon: "🛡️" },
    { name: "Permissions", path: "/superadmin/permissions", icon: "🔐" },
    { name: "Manage Users", path: "/superadmin/users", icon: "👥" },
    { name: "Manage Sellers", path: "/superadmin/sellers", icon: "🏪" },
    { name: "Manage Products", path: "/superadmin/products", icon: "📦" },
    { name: "Manage Payments", path: "/superadmin/payments", icon: "💳" },
    {
      name: "Delivery Partners",
      path: "/superadmin/delivery-partners",
      icon: "🚚",
    },
    {
      name: "Support Agents",
      path: "/superadmin/support-agents",
      icon: "🎧",
    },
    { name: "Business Overview", path: "/superadmin/business", icon: "📈" },
    { name: "Platform Settings", path: "/superadmin/settings", icon: "⚙️" },
    { name: "Reports", path: "/superadmin/reports", icon: "📑" },
    { name: "Audit Logs", path: "/superadmin/audit-logs", icon: "📋" },
    { name: "My Profile", path: "/superadmin/profile", icon: "👤" },
  ];

  const handleLogout = () => {
    navigate("/superadmin/login");
  };

  return (
    <aside className="superadmin-sidebar">
      <div className="superadmin-brand">
        <h2>ShopZone</h2>
        <p>Super Admin Panel</p>
      </div>

      <nav className="superadmin-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive
                ? "superadmin-nav-link active"
                : "superadmin-nav-link"
            }
          >
            <span>{item.icon}</span>
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <button className="superadmin-logout" onClick={handleLogout}>
        🚪 Logout
      </button>
    </aside>
  );
}

export default SuperAdminSidebar;
