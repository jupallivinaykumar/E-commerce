import { useEffect, useState } from "react";
import SupportStatsCard from "../../components/support/SupportStatsCard";
import SupportTable from "../../components/support/SupportTable";
import { getDashboardStats } from "../../services/dashboardApi";
import { getSupportTickets } from "../../services/supportApi";

const formatLabel = (value = "") =>
  value.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );

function SupportDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([getDashboardStats(), getSupportTickets()])
      .then(([stats, ticketPage]) => {
        if (!active) return;
        setDashboard(stats);
        setTickets(ticketPage.results || []);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load support data.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = [
    {
      title: "Total Tickets",
      value: dashboard?.total_support_tickets ?? 0,
      icon: "🎫",
      description: "All support tickets",
    },
    {
      title: "Open Tickets",
      value: dashboard?.open_support_tickets ?? 0,
      icon: "📩",
      description: "Open or awaiting response",
    },
    {
      title: "Resolved Tickets",
      value: dashboard?.resolved_support_tickets ?? 0,
      icon: "✅",
      description: "Successfully resolved",
    },
    {
      title: "In Progress",
      value: dashboard?.in_progress_support_tickets ?? 0,
      icon: "⏳",
      description: "Currently being handled",
    },
  ];

  return (
    <div className="support-page">
      <div className="support-page-heading">
        <h2>Support Dashboard</h2>
        <p>Monitor customer support tickets and their status.</p>
      </div>

      {error && <p role="alert">{error}</p>}
      {!dashboard && !error && <p>Loading dashboard data...</p>}

      <div className="support-stats-grid">
        {stats.map((item) => (
          <SupportStatsCard key={item.title} {...item} />
        ))}
      </div>

      <SupportTable
        title="Recent Support Tickets"
        columns={["Ticket ID", "Customer", "Issue", "Priority", "Status"]}
        data={tickets}
        renderRow={(ticket) => (
          <>
            <td>{ticket.ticket_number}</td>
            <td>{ticket.customer_name}</td>
            <td>{ticket.subject}</td>
            <td>{formatLabel(ticket.priority)}</td>
            <td>
              <span className="support-status">
                {formatLabel(ticket.status)}
              </span>
            </td>
          </>
        )}
      />
    </div>
  );
}

export default SupportDashboard;
