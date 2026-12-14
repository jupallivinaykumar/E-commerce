import { useEffect, useState } from "react";
import { getDashboardStats } from "../../services/dashboardApi";

function SupportReports() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getDashboardStats()
      .then((result) => {
        if (active) setStats(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load reports.");
      });

    return () => {
      active = false;
    };
  }, []);

  const total = Number(stats?.total_support_tickets || 0);
  const resolved = Number(stats?.resolved_support_tickets || 0);
  const resolutionRate = total ? ((resolved / total) * 100).toFixed(1) : "0.0";
  const reportData = [
    { title: "Total Tickets", value: stats?.total_support_tickets ?? 0 },
    { title: "Open Tickets", value: stats?.open_support_tickets ?? 0 },
    { title: "In Progress", value: stats?.in_progress_support_tickets ?? 0 },
    { title: "Resolved Tickets", value: resolved },
  ];

  return (
    <div className="support-page">
      <div className="support-page-heading">
        <h2>Support Reports</h2>
        <p>Current ticket statistics calculated from support records.</p>
      </div>

      {error && <p role="alert">{error}</p>}
      {!stats && !error && <p>Loading support reports...</p>}

      <div className="support-stats-grid">
        {reportData.map((item) => (
          <div className="support-stats-card" key={item.title}>
            <h3>{item.title}</h3>
            <h2>{item.value}</h2>
          </div>
        ))}
      </div>

      <div className="support-info-card">
        <h3>Report Summary</h3>
        <p>Total tickets: {total}</p>
        <p>Resolved tickets: {resolved}</p>
        <p>Resolution rate: {resolutionRate}%</p>
        <p>Ticket categories are not currently stored by the backend.</p>
      </div>
    </div>
  );
}

export default SupportReports;
