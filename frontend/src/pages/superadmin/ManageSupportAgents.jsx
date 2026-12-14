import { useEffect, useState } from "react";
import SuperAdminTable from "../../components/superadmin/SuperAdminTable";
import { getUsers, updateUser } from "../../services/adminApi";

function ManageSupportAgents() {
  const [agents, setAgents] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getUsers({ role: "SUPPORT" })
      .then((page) => {
        if (active) setAgents(page.results || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load agents.");
      });

    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(agent, isActive) {
    setError("");
    try {
      const updated = await updateUser(agent.id, { is_active: isActive });
      setAgents((current) =>
        current.map((item) => (item.id === agent.id ? updated : item))
      );
    } catch (requestError) {
      setError(requestError.message || "Unable to update account status.");
    }
  }

  return (
    <section>
      <div className="superadmin-page-heading">
        <h2>Manage Support Agents</h2>
        <p>Manage customer support team accounts.</p>
      </div>

      {error && <p role="alert">{error}</p>}
      <SuperAdminTable
        title="Support Agent Accounts"
        columns={["Agent ID", "Name", "Email", "Status", "Update Status"]}
        data={agents}
        renderRow={(agent) => (
          <tr key={agent.id}>
            <td>{agent.id}</td>
            <td>
              {`${agent.first_name} ${agent.last_name}`.trim() ||
                agent.username}
            </td>
            <td>{agent.email}</td>
            <td>{agent.is_active ? "Active" : "Inactive"}</td>
            <td>
              <button onClick={() => updateStatus(agent, !agent.is_active)}>
                {agent.is_active ? "Deactivate" : "Activate"}
              </button>
            </td>
          </tr>
        )}
      />
    </section>
  );
}

export default ManageSupportAgents;
