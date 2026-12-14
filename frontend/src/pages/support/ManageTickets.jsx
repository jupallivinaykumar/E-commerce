import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSupportTickets, updateSupportTicket } from "../../services/supportApi";

const formatLabel = (value = "") =>
  value.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );

function ManageTickets() {
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getSupportTickets()
      .then((page) => {
        if (active) setTickets(page.results || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load tickets.");
      });

    return () => {
      active = false;
    };
  }, []);

  async function changeStatus(ticketId, status) {
    setError("");
    try {
      const updated = await updateSupportTicket(ticketId, { status });
      setTickets((current) =>
        current.map((ticket) => (ticket.id === ticketId ? updated : ticket))
      );
    } catch (requestError) {
      setError(requestError.message || "Unable to update ticket status.");
    }
  }

  return (
    <div className="support-page">
      <div className="support-page-heading">
        <h2>Manage Tickets</h2>
        <p>View and update customer support tickets.</p>
      </div>

      {error && <p role="alert">{error}</p>}
      <div className="support-table-container">
        <table className="support-table">
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Customer</th>
              <th>Subject</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.id}>
                <td>{ticket.ticket_number}</td>
                <td>{ticket.customer_name}</td>
                <td>{ticket.subject}</td>
                <td>{formatLabel(ticket.priority)}</td>
                <td>
                  <select
                    value={ticket.status}
                    onChange={(event) =>
                      changeStatus(ticket.id, event.target.value)
                    }
                  >
                    {["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].map((item) => (
                      <option key={item} value={item}>
                        {formatLabel(item)}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <Link to={`/support/tickets/${ticket.id}`}>View Details</Link>
                </td>
              </tr>
            ))}
            {tickets.length === 0 && (
              <tr>
                <td colSpan="6">No tickets found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ManageTickets;
