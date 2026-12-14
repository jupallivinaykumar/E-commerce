import { useEffect, useState } from "react";
import { getSupportCustomers } from "../../services/supportApi";

function CustomerDetails() {
  const [search, setSearch] = useState("");
  const [customers, setCustomers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getSupportCustomers(search.trim())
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
  }, [search]);

  return (
    <div className="support-page">
      <div className="support-page-heading">
        <h2>Customer Details</h2>
        <p>View customer information for support purposes.</p>
      </div>

      <input
        className="support-search-input"
        type="search"
        placeholder="Search by customer name, ID or email..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {error && <p role="alert">{error}</p>}
      <div className="support-table-container">
        <table className="support-table">
          <thead>
            <tr>
              <th>Customer ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Total Orders</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td>{customer.id}</td>
                <td>
                  {`${customer.first_name} ${customer.last_name}`.trim() ||
                    customer.username}
                </td>
                <td>{customer.email}</td>
                <td>{customer.phone || "—"}</td>
                <td>{customer.total_orders}</td>
                <td>{customer.is_active ? "Active" : "Inactive"}</td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan="6">No customers found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CustomerDetails;
