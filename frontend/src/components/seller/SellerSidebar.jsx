
import { NavLink, useNavigate } from "react-router-dom";

function SellerSidebar() {
  const navigate = useNavigate();

  const menuItems = [
    { name: "Dashboard", path: "/seller/dashboard", icon: "📊" },
    { name: "My Products", path: "/seller/products", icon: "📦" },
    { name: "Add Product", path: "/seller/products/add", icon: "➕" },
    { name: "My Orders", path: "/seller/orders", icon: "🛒" },
    { name: "Inventory", path: "/seller/inventory", icon: "🏷️" },
    { name: "Earnings & Payments", path: "/seller/earnings", icon: "💰" },
    { name: "Store Profile", path: "/seller/store-profile", icon: "🏪" },
    { name: "Settings", path: "/seller/settings", icon: "⚙️" },
  ];

  function handleLogout() {
    const confirmed = window.confirm("Are you sure you want to logout?");

    if (confirmed) {
      navigate("/seller/login");
    }
  }

  return (
    <aside className="seller-sidebar">
      <div className="seller-sidebar-logo">
        <h2>ShopZone</h2>
        <p>Seller Panel</p>
      </div>

      <nav className="seller-sidebar-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? "seller-nav-link active" : "seller-nav-link"
            }
          >
            <span>{item.icon}</span>
            {item.name}
          </NavLink>
        ))}
      </nav>

      <button className="seller-logout-btn" onClick={handleLogout}>
        🚪 Logout
      </button>
    </aside>
  );
}

export default SellerSidebar;
