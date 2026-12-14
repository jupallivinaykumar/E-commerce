import { useEffect, useState } from "react";
import SuperAdminTable from "../../components/superadmin/SuperAdminTable";
import { getUsers, updateUser } from "../../services/adminApi";

function ManageDeliveryPartners() {
  const [partners, setPartners] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getUsers({ role: "DELIVERY" })
      .then((page) => {
        if (active) setPartners(page.results || []);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load delivery partners.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(partner, isActive) {
    setError("");
    try {
      const updated = await updateUser(partner.id, { is_active: isActive });
      setPartners((current) =>
        current.map((item) => (item.id === partner.id ? updated : item))
      );
    } catch (requestError) {
      setError(requestError.message || "Unable to update account status.");
    }
  }

  return (
    <section>
      <div className="superadmin-page-heading">
        <h2>Manage Delivery Partners</h2>
        <p>Review and manage delivery partner accounts.</p>
      </div>

      {error && <p role="alert">{error}</p>}
      <SuperAdminTable
        title="Delivery Partner Accounts"
        columns={["Partner ID", "Name", "Email", "Phone", "Status", "Update Status"]}
        data={partners}
        renderRow={(partner) => (
          <tr key={partner.id}>
            <td>{partner.id}</td>
            <td>
              {`${partner.first_name} ${partner.last_name}`.trim() ||
                partner.username}
            </td>
            <td>{partner.email}</td>
            <td>{partner.phone || "—"}</td>
            <td>{partner.is_active ? "Active" : "Inactive"}</td>
            <td>
              <button
                onClick={() => updateStatus(partner, !partner.is_active)}
              >
                {partner.is_active ? "Deactivate" : "Activate"}
              </button>
            </td>
          </tr>
        )}
      />
    </section>
  );
}

export default ManageDeliveryPartners;
