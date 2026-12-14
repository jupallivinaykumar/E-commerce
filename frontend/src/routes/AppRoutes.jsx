
import { Routes, Route, Navigate } from "react-router-dom";

// Layouts
import CustomerLayout from "../layouts/CustomerLayout";
import AdminLayout from "../layouts/AdminLayout";
import SellerLayout from "../layouts/SellerLayout";
import DeliveryLayout from "../layouts/DeliveryLayout";
import SupportLayout from "../layouts/SupportLayout";
import SuperAdminLayout from "../layouts/SuperAdminLayout";
import RequireRole from "./RequireRole";

const CUSTOMER_ROLE = ["CUSTOMER"];
const ADMIN_ROLES = ["ADMIN", "SUPER_ADMIN"];
const SELLER_ROLE = ["SELLER"];
const DELIVERY_ROLE = ["DELIVERY"];
const SUPPORT_ROLE = ["SUPPORT"];
const SUPER_ADMIN_ROLE = ["SUPER_ADMIN"];

// Customer pages
import Home from "../pages/Home";
import Products from "../pages/products/Products";
import ProductDetails from "../pages/products/ProductDetails";
import Cart from "../pages/shopping/Cart";
import Wishlist from "../pages/shopping/Wishlist";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ForgotPassword from "../pages/auth/ForgotPassword";
import MyProfile from "../pages/account/MyProfile";
import CustomerOrders from "../pages/account/MyOrders";
import CustomerPayments from "../pages/account/MyPayments";
import Checkout from "../pages/checkout/Checkout";
import Address from "../pages/checkout/Address";
import Payment from "../pages/checkout/Payment";
import OrderSuccess from "../pages/checkout/OrderSuccess";
import TrackOrder from "../pages/orders/TrackOrder";
import NotFound from "../pages/NotFound";

// Admin pages
import AdminLogin from "../pages/admin/AdminLogin";
import Dashboard from "../pages/admin/Dashboard";
import ManageProducts from "../pages/admin/ManageProducts";
import AdminAddProduct from "../pages/admin/AddProduct";
import AdminEditProduct from "../pages/admin/EditProduct";
import ManageCategories from "../pages/admin/ManageCategories";
import ManageOrders from "../pages/admin/ManageOrders";
import AdminOrderDetails from "../pages/admin/OrderDetails";
import ManageCustomers from "../pages/admin/ManageCustomers";
import CustomerDetails from "../pages/admin/CustomerDetails";
import ManageInventory from "../pages/admin/ManageInventory";
import ManagePayments from "../pages/admin/ManagePayments";
import ManageCoupons from "../pages/admin/ManageCoupons";
import Reports from "../pages/admin/Reports";
import Settings from "../pages/admin/Settings";

// Seller pages
import SellerLogin from "../pages/seller/SellerLogin";
import SellerRegister from "../pages/seller/SellerRegister";
import SellerForgotPassword from "../pages/seller/SellerForgotPassword";
import SellerDashboard from "../pages/seller/SellerDashboard";
import SellerProducts from "../pages/seller/MyProducts";
import SellerAddProduct from "../pages/seller/AddProduct";
import SellerEditProduct from "../pages/seller/EditProduct";
import SellerOrders from "../pages/seller/MyOrders";
import SellerOrderDetails from "../pages/seller/OrderDetails";
import SellerInventory from "../pages/seller/Inventory";
import SellerEarnings from "../pages/seller/Earnings";
import StoreProfile from "../pages/seller/StoreProfile";
import SellerSettings from "../pages/seller/SellerSettings";

// Delivery Partner pages
import DeliveryLogin from "../pages/delivery/DeliveryLogin";
import DeliveryRegister from "../pages/delivery/DeliveryRegister";
import DeliveryForgotPassword from "../pages/delivery/DeliveryForgotPassword";
import DeliveryDashboard from "../pages/delivery/DeliveryDashboard";
import AssignedOrders from "../pages/delivery/AssignedOrders";
import DeliveryOrderDetails from "../pages/delivery/DeliveryOrderDetails";
import UpdateDeliveryStatus from "../pages/delivery/UpdateDeliveryStatus";
import DeliveryHistory from "../pages/delivery/DeliveryHistory";
import DeliveryEarnings from "../pages/delivery/DeliveryEarnings";
import DeliveryProfile from "../pages/delivery/DeliveryProfile";
import DeliverySettings from "../pages/delivery/DeliverySettings";

// Support pages
import SupportLogin from "../pages/support/SupportLogin";
import SupportRegister from "../pages/support/SupportRegister";
import SupportForgotPassword from "../pages/support/SupportForgotPassword";
import SupportDashboard from "../pages/support/SupportDashboard";
import ManageTickets from "../pages/support/ManageTickets";
import TicketDetails from "../pages/support/TicketDetails";
import CustomerQueries from "../pages/support/CustomerQueries";
import ReturnRequests from "../pages/support/ReturnRequests";
import RefundRequests from "../pages/support/RefundRequests";
import ManageComplaints from "../pages/support/ManageComplaints";
import SupportCustomerDetails from "../pages/support/CustomerDetails";
import SupportReports from "../pages/support/SupportReports";
import SupportSettings from "../pages/support/SupportSettings";

// Super Admin pages
import SuperAdminLogin from "../pages/superadmin/SuperAdminLogin";
import SuperAdminDashboard from "../pages/superadmin/SuperAdminDashboard";
import ManageAdmins from "../pages/superadmin/ManageAdmins";
import AddAdmin from "../pages/superadmin/AddAdmin";
import EditAdmin from "../pages/superadmin/EditAdmin";
import ManageRoles from "../pages/superadmin/ManageRoles";
import ManagePermissions from "../pages/superadmin/ManagePermissions";
import PlatformSettings from "../pages/superadmin/PlatformSettings";
import BusinessOverview from "../pages/superadmin/BusinessOverview";
import SystemReports from "../pages/superadmin/SystemReports";
import AuditLogs from "../pages/superadmin/AuditLogs";
import SuperAdminManageUsers from "../pages/superadmin/ManageUsers";
import SuperAdminManageSellers from "../pages/superadmin/ManageSellers";
import ManageDeliveryPartners from "../pages/superadmin/ManageDeliveryPartners";
import ManageSupportAgents from "../pages/superadmin/ManageSupportAgents";
import SuperAdminProfile from "../pages/superadmin/SuperAdminProfile";
import UserManagementForm from "../components/superadmin/UserManagementForm";
import SuperAdminManageProducts from "../pages/admin/ManageProducts";
import SuperAdminManagePayments from "../pages/admin/ManagePayments";
import PaymentFailure from "../pages/checkout/PaymentFailure";

function AppRoutes() {
  return (
    <Routes>
      {/* ================= CUSTOMER SECTION ================= */}

      <Route element={<CustomerLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />

        <Route
          path="/cart"
          element={
            <RequireRole allowedRoles={CUSTOMER_ROLE}>
              <Cart />
            </RequireRole>
          }
        />
        <Route
          path="/wishlist"
          element={
            <RequireRole allowedRoles={CUSTOMER_ROLE}>
              <Wishlist />
            </RequireRole>
          }
        />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route
          path="/account/profile"
          element={
            <RequireRole allowedRoles={CUSTOMER_ROLE}>
              <MyProfile />
            </RequireRole>
          }
        />
        <Route
          path="/account/orders"
          element={
            <RequireRole allowedRoles={CUSTOMER_ROLE}>
              <CustomerOrders />
            </RequireRole>
          }
        />
        <Route
          path="/account/payments"
          element={
            <RequireRole allowedRoles={CUSTOMER_ROLE}>
              <CustomerPayments />
            </RequireRole>
          }
        />

        <Route
          path="/checkout"
          element={
            <RequireRole allowedRoles={CUSTOMER_ROLE}>
              <Checkout />
            </RequireRole>
          }
        />
        <Route
          path="/checkout/address"
          element={
            <RequireRole allowedRoles={CUSTOMER_ROLE}>
              <Address />
            </RequireRole>
          }
        />
        <Route
          path="/checkout/payment"
          element={
            <RequireRole allowedRoles={CUSTOMER_ROLE}>
              <Payment />
            </RequireRole>
          }
        />
        <Route
          path="/checkout/success"
          element={
            <RequireRole allowedRoles={CUSTOMER_ROLE}>
              <OrderSuccess />
            </RequireRole>
          }
        />
        <Route
          path="/checkout/payment-failure"
          element={
            <RequireRole allowedRoles={CUSTOMER_ROLE}>
              <PaymentFailure />
            </RequireRole>
          }
        />

        <Route
          path="/track-order"
          element={
            <RequireRole allowedRoles={CUSTOMER_ROLE}>
              <TrackOrder />
            </RequireRole>
          }
        />
      </Route>

      {/* ================= ADMIN SECTION ================= */}

      <Route path="/admin/login" element={<AdminLogin />} />

      <Route
        path="/admin"
        element={
          <RequireRole allowedRoles={ADMIN_ROLES}>
            <AdminLayout />
          </RequireRole>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />

        <Route path="dashboard" element={<Dashboard />} />
        <Route path="products" element={<ManageProducts />} />
        <Route path="products/add" element={<AdminAddProduct />} />
        <Route path="products/edit/:id" element={<AdminEditProduct />} />
        <Route path="categories" element={<ManageCategories />} />

        <Route path="orders" element={<ManageOrders />} />
        <Route path="orders/:id" element={<AdminOrderDetails />} />

        <Route path="customers" element={<ManageCustomers />} />
        <Route path="customers/:id" element={<CustomerDetails />} />

        <Route path="inventory" element={<ManageInventory />} />
        <Route path="payments" element={<ManagePayments />} />
        <Route path="coupons" element={<ManageCoupons />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* ================= SELLER AUTHENTICATION ================= */}

      <Route path="/seller/login" element={<SellerLogin />} />
      <Route path="/seller/register" element={<SellerRegister />} />
      <Route
        path="/seller/forgot-password"
        element={<SellerForgotPassword />}
      />

      {/* ================= SELLER PANEL ================= */}

      <Route
        path="/seller"
        element={
          <RequireRole allowedRoles={SELLER_ROLE}>
            <SellerLayout />
          </RequireRole>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />

        <Route path="dashboard" element={<SellerDashboard />} />

        <Route path="products" element={<SellerProducts />} />
        <Route path="products/add" element={<SellerAddProduct />} />
        <Route path="products/edit/:id" element={<SellerEditProduct />} />

        <Route path="orders" element={<SellerOrders />} />
        <Route path="orders/:id" element={<SellerOrderDetails />} />

        <Route path="inventory" element={<SellerInventory />} />
        <Route path="earnings" element={<SellerEarnings />} />
        <Route path="store-profile" element={<StoreProfile />} />
        <Route path="settings" element={<SellerSettings />} />
      </Route>

      {/* ================= DELIVERY PARTNER AUTHENTICATION ================= */}

      <Route path="/delivery/login" element={<DeliveryLogin />} />
      <Route path="/delivery/register" element={<DeliveryRegister />} />
      <Route
        path="/delivery/forgot-password"
        element={<DeliveryForgotPassword />}
      />

      {/* ================= DELIVERY PARTNER PANEL ================= */}

      <Route
        path="/delivery"
        element={
          <RequireRole allowedRoles={DELIVERY_ROLE}>
            <DeliveryLayout />
          </RequireRole>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />

        <Route path="dashboard" element={<DeliveryDashboard />} />

        <Route path="orders" element={<AssignedOrders />} />
        <Route path="orders/:id" element={<DeliveryOrderDetails />} />
        <Route
          path="orders/:id/update-status"
          element={<UpdateDeliveryStatus />}
        />

        <Route path="history" element={<DeliveryHistory />} />
        <Route path="earnings" element={<DeliveryEarnings />} />
        <Route path="profile" element={<DeliveryProfile />} />
        <Route path="settings" element={<DeliverySettings />} />
      </Route>

      {/* ================= SUPPORT AUTHENTICATION ================= */}

      <Route path="/support/login" element={<SupportLogin />} />
      <Route path="/support/register" element={<SupportRegister />} />
      <Route
        path="/support/forgot-password"
        element={<SupportForgotPassword />}
      />

      {/* ================= SUPPORT PANEL ================= */}

      <Route
        path="/support"
        element={
          <RequireRole allowedRoles={SUPPORT_ROLE}>
            <SupportLayout />
          </RequireRole>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />

        <Route path="dashboard" element={<SupportDashboard />} />
        <Route path="tickets" element={<ManageTickets />} />
        <Route path="tickets/:id" element={<TicketDetails />} />
        <Route path="queries" element={<CustomerQueries />} />
        <Route path="returns" element={<ReturnRequests />} />
        <Route path="refunds" element={<RefundRequests />} />
        <Route path="complaints" element={<ManageComplaints />} />
        <Route path="customers" element={<SupportCustomerDetails />} />
        <Route path="reports" element={<SupportReports />} />
        <Route path="settings" element={<SupportSettings />} />
      </Route>

      {/* ================= SUPER ADMIN AUTHENTICATION ================= */}

      <Route path="/superadmin/login" element={<SuperAdminLogin />} />

      {/* ================= SUPER ADMIN PANEL ================= */}

      <Route
        path="/superadmin"
        element={
          <RequireRole allowedRoles={SUPER_ADMIN_ROLE}>
            <SuperAdminLayout />
          </RequireRole>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />

        <Route path="dashboard" element={<SuperAdminDashboard />} />
        <Route path="payments" element={<SuperAdminManagePayments />} />
        <Route
          path="products"
          element={<SuperAdminManageProducts basePath="/superadmin" />}
        />
        <Route
          path="products/edit/:id"
          element={<AdminEditProduct basePath="/superadmin" />}
        />

        <Route path="admins" element={<ManageAdmins />} />
        <Route path="admins/add" element={<AddAdmin />} />
        <Route path="admins/edit/:id" element={<EditAdmin />} />

        <Route path="roles" element={<ManageRoles />} />
        <Route path="permissions" element={<ManagePermissions />} />

        <Route path="users" element={<SuperAdminManageUsers />} />
        <Route
          path="users/add"
          element={<UserManagementForm mode="create" />}
        />
        <Route
          path="users/edit/:id"
          element={<UserManagementForm mode="edit" />}
        />
        <Route path="sellers" element={<SuperAdminManageSellers />} />

        <Route
          path="delivery-partners"
          element={<ManageDeliveryPartners />}
        />

        <Route
          path="support-agents"
          element={<ManageSupportAgents />}
        />

        <Route path="business" element={<BusinessOverview />} />
        <Route path="settings" element={<PlatformSettings />} />
        <Route path="reports" element={<SystemReports />} />
        <Route path="audit-logs" element={<AuditLogs />} />
        <Route path="profile" element={<SuperAdminProfile />} />
      </Route>

      {/* ================= UNKNOWN PAGE ================= */}

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
