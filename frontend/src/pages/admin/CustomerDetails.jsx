import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getUser } from "../../services/adminApi";

function CustomerDetails() {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getUser(id)
      .then((result) => {
        if (active) setCustomer(result);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load customer details.");
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h1>Customer Details</h1>
          <p>Customer ID: {id}</p>
        </div>
        <Link to="/admin/customers" className="admin-btn admin-btn-secondary">
          Back to Customers
        </Link>
      </div>

      {error && <p role="alert">{error}</p>}
      {!customer ? (
        <p>Loading customer...</p>
      ) : (
        <>
          <section className="admin-card">
            <h3>Personal Information</h3>
            <p>
              <strong>Name:</strong>{" "}
              {`${customer.first_name} ${customer.last_name}`.trim() ||
                customer.username}
            </p>
            <p><strong>Email:</strong> {customer.email || "—"}</p>
            <p><strong>Phone:</strong> {customer.phone || "—"}</p>
            <p>
              <strong>Joined:</strong>{" "}
              {new Date(customer.date_joined).toLocaleDateString()}
            </p>
          </section>

          <section className="admin-card">
            <h3>Customer Activity</h3>
            <p>Total Orders: {customer.total_orders ?? 0}</p>
            <p>
              Total Order Value: ₹
              {Number(customer.total_order_value || 0).toLocaleString("en-IN")}
            </p>
            <p>
              Account Status: {customer.is_active ? "Active" : "Inactive"}
            </p>
          </section>
        </>
      )}
    </div>
  );
}

export default CustomerDetails;
