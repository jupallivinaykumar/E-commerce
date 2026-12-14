import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SuperAdminTable from "../../components/superadmin/SuperAdminTable";
import { getUsers } from "../../services/adminApi";

function ManageAdmins() {
  const [admins, setAdmins] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getUsers({ role: "ADMIN" })
      .then((page) => {
        if (active) setAdmins(page.results || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load admins.");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      <div className="superadmin-page-heading">
        <h2>Manage Administrators</h2>
        <p>Create and manage platform administrator accounts.</p>
      </div>

      <div className="superadmin-action-bar">
        <Link className="superadmin-primary-btn" to="/superadmin/admins/add">
          + Add Administrator
        </Link>
      </div>

      {error && <p role="alert">{error}</p>}
      <SuperAdminTable
        title="Administrator Accounts"
        columns={["ID", "Name", "Email", "Role", "Status", "Action"]}
        data={admins}
        renderRow={(admin) => (
          <tr key={admin.id}>
            <td>{admin.id}</td>
            <td>
              {`${admin.first_name} ${admin.last_name}`.trim() ||
                admin.username}
            </td>
            <td>{admin.email}</td>
            <td>{admin.role}</td>
            <td>{admin.is_active ? "Active" : "Inactive"}</td>
            <td>
              <Link to={`/superadmin/admins/edit/${admin.id}`}>Edit</Link>
            </td>
          </tr>
        )}
      />
    </section>
  );
}

export default ManageAdmins;
