import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminTable from "../../components/admin/AdminTable";
import { getOrders } from "../../services/ordersApi";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getOrders()
      .then((page) => {
        if (active) setOrders(page.results || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load orders.");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h1>Manage Orders</h1>
          <p>View and monitor customer orders.</p>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}
      <AdminTable
        title="All Orders"
        columns={["Order ID", "Customer", "Amount", "Status"]}
        data={orders.map((order) => [
          <Link to={`/admin/orders/${order.id}`} key={order.id}>
            {order.order_number}
          </Link>,
          order.user_email || "Customer",
          formatCurrency(order.total_amount),
          order.status,
        ])}
      />
    </div>
  );
}

export default ManageOrders;
