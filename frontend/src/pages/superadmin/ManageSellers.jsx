import { useEffect, useState } from "react";
import SuperAdminTable from "../../components/superadmin/SuperAdminTable";
import {
  getSellerApplications,
  updateSellerApplication,
} from "../../services/sellerApi";

const sellerStatuses = ["PENDING", "APPROVED", "REJECTED", "SUSPENDED"];

function ManageSellers() {
  const [sellers, setSellers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getSellerApplications()
      .then((page) => {
        if (active) setSellers(page.results || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load sellers.");
      });

    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(sellerId, status) {
    setError("");
    try {
      const updated = await updateSellerApplication(sellerId, status);
      setSellers((current) =>
        current.map((seller) => (seller.id === sellerId ? updated : seller))
      );
    } catch (requestError) {
      setError(requestError.message || "Unable to update seller status.");
    }
  }

  return (
    <section>
      <div className="superadmin-page-heading">
        <h2>Manage Sellers</h2>
        <p>Review seller applications and approval status.</p>
      </div>

      {error && <p role="alert">{error}</p>}
      <SuperAdminTable
        title="Seller Applications"
        columns={["Seller ID", "Store Name", "Owner", "Status", "Update Status"]}
        data={sellers}
        renderRow={(seller) => (
          <tr key={seller.id}>
            <td>{seller.id}</td>
            <td>{seller.store_name}</td>
            <td>{seller.username}</td>
            <td>{seller.status}</td>
            <td>
              <select
                value={seller.status}
                onChange={(event) =>
                  updateStatus(seller.id, event.target.value)
                }
              >
                {sellerStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </td>
          </tr>
        )}
      />
    </section>
  );
}

export default ManageSellers;
