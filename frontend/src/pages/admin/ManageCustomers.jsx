import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminTable from "../../components/admin/AdminTable";
import { getUsers } from "../../services/adminApi";

function ManageCustomers() {
  const [customers, setCustomers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getUsers({ role: "CUSTOMER" })
      .then((page) => {
        if (active) setCustomers(page.results || []);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load customers.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h1>Manage Customers</h1>
          <p>View registered customers and their activity.</p>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}
      <AdminTable
        title="Customer List"
        columns={["Customer ID", "Name", "Email", "Total Orders"]}
        data={customers.map((customer) => [
          <Link to={`/admin/customers/${customer.id}`} key={customer.id}>
            {customer.id}
          </Link>,
          `${customer.first_name} ${customer.last_name}`.trim() ||
            customer.username,
          customer.email,
          customer.total_orders ?? 0,
        ])}
      />
    </div>
  );
}

export default ManageCustomers;
