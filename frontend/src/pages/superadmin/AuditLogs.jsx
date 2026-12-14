import { useEffect, useState } from "react";
import SuperAdminTable from "../../components/superadmin/SuperAdminTable";
import { getAuditLogs } from "../../services/adminApi";

function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAuditLogs()
      .then((page) => {
        if (active) setLogs(page.results || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load audit logs.");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      <div className="superadmin-page-heading">
        <h2>Audit Logs</h2>
        <p>Review recorded actions from the Django administration site.</p>
      </div>

      {error && <p role="alert">{error}</p>}
      <SuperAdminTable
        title="Recorded Activity"
        columns={["ID", "User", "Action", "Content Type", "Object", "Date"]}
        data={logs}
        renderRow={(entry) => (
          <tr key={entry.id}>
            <td>{entry.id}</td>
            <td>{entry.user}</td>
            <td>{entry.action}</td>
            <td>{entry.content_type}</td>
            <td>{entry.object}</td>
            <td>{new Date(entry.date).toLocaleString()}</td>
          </tr>
        )}
      />
      <p className="superadmin-note">
        Actions performed through application APIs are not yet written to this audit log.
      </p>
    </section>
  );
}

export default AuditLogs;
