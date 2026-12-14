
import { NavLink } from "react-router-dom";

const menuItems = [
  { label: "Dashboard", path: "/admin/dashboard", icon: "▦" },
  { label: "Products", path: "/admin/products", icon: "□" },
  { label: "Categories", path: "/admin/categories", icon: "▤" },
  { label: "Orders", path: "/admin/orders", icon: "▣" },
  { label: "Customers", path: "/admin/customers", icon: "♙" },
  { label: "Inventory", path: "/admin/inventory", icon: "▥" },
  { label: "Payments", path: "/admin/payments", icon: "₹" },
  { label: "Coupons", path: "/admin/coupons", icon: "%" },
  { label: "Reports", path: "/admin/reports", icon: "▧" },
  { label: "Settings", path: "/admin/settings", icon: "⚙" },
];

function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">
        <span className="brand-icon">S</span>
        <span>ShopZone</span>
      </div>

      <p className="sidebar-label">MAIN MENU</p>

      <nav className="sidebar-menu">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sidebar-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <p>ShopZone Admin</p>
        <small>Store Management</small>
      </div>
    </aside>
  );
}

export default AdminSidebar;
