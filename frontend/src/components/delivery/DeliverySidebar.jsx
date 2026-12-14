
import { NavLink, useNavigate } from "react-router-dom";

function DeliverySidebar() {
  const navigate = useNavigate();

  const menuItems = [
    { name: "Dashboard", path: "/delivery/dashboard", icon: "📊" },
    { name: "Assigned Orders", path: "/delivery/orders", icon: "📦" },
    { name: "Delivery History", path: "/delivery/history", icon: "📋" },
    { name: "Earnings", path: "/delivery/earnings", icon: "💰" },
    { name: "My Profile", path: "/delivery/profile", icon: "👤" },
    { name: "Settings", path: "/delivery/settings", icon: "⚙️" },
  ];

  function handleLogout() {
    if (window.confirm("Are you sure you want to logout?")) {
      navigate("/delivery/login");
    }
  }

  return (
    <aside className="delivery-sidebar">
      <div className="delivery-sidebar-logo">
        <h2>ShopZone</h2>
        <p>Delivery Partner</p>
      </div>

      <nav className="delivery-sidebar-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? "delivery-nav-link active" : "delivery-nav-link"
            }
          >
            <span>{item.icon}</span>
            {item.name}
          </NavLink>
        ))}
      </nav>

      <button className="delivery-logout-btn" onClick={handleLogout}>
        🚪 Logout
      </button>
    </aside>
  );
}

export default DeliverySidebar;
