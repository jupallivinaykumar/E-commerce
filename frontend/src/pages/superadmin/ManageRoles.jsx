import { useEffect, useState } from "react";
import SuperAdminTable from "../../components/superadmin/SuperAdminTable";
import { getUsers } from "../../services/adminApi";

const roleDefinitions = [
  { role: "SUPER_ADMIN", description: "Platform-wide administration" },
  { role: "ADMIN", description: "Store and user administration" },
  { role: "SELLER", description: "Own products, orders, and inventory" },
  { role: "CUSTOMER", description: "Shopping and personal account" },
  { role: "DELIVERY", description: "Assigned delivery operations" },
  { role: "SUPPORT", description: "Customer support tickets" },
];

function ManageRoles() {
  const [roles, setRoles] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all(
      roleDefinitions.map(async (definition) => {
        const page = await getUsers({ role: definition.role });
        return { ...definition, users: page.count };
      })
    )
      .then((rows) => {
        if (active) setRoles(rows);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load role counts.");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      <div className="superadmin-page-heading">
        <h2>Manage Roles</h2>
        <p>Role types are enforced by the application and cannot be created here.</p>
      </div>

      {error && <p role="alert">{error}</p>}
      <SuperAdminTable
        title="Application Roles"
        columns={["Role", "Access Scope", "Assigned Users"]}
        data={roles}
      />
    </section>
  );
}

export default ManageRoles;
