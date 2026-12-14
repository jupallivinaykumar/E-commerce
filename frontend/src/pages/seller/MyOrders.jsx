import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SellerTable from "../../components/seller/SellerTable";
import { getOrders } from "../../services/ordersApi";

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

function MyOrders() {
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
      <h1 className="seller-page-title">My Orders</h1>
      <p className="seller-page-description">View customer orders containing your products.</p>

      {error && <p role="alert">{error}</p>}
      <SellerTable
        title="Order List"
        columns={["Order ID", "Customer", "Date", "Amount", "Status", "Action"]}
        data={orders}
        renderRow={(order) => (
          <>
            <td>{order.order_number}</td>
            <td>{order.user_email || "Customer"}</td>
            <td>{new Date(order.created_at).toLocaleDateString()}</td>
            <td>{formatCurrency(order.total_amount)}</td>
            <td>{order.status}</td>
            <td>
              <Link to={`/seller/orders/${order.id}`}>View Details</Link>
            </td>
          </>
        )}
      />
    </div>
  );
}

export default MyOrders;
