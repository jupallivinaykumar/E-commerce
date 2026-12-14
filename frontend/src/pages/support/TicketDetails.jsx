import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getSupportTicket,
  getTicketMessages,
  sendTicketMessage,
  updateSupportTicket,
} from "../../services/supportApi";

const ticketStatuses = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];

const formatLabel = (value = "") =>
  value.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );

function TicketDetails() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([getSupportTicket(id), getTicketMessages(id)])
      .then(([ticketData, messageData]) => {
        if (!active) return;
        setTicket(ticketData);
        setMessages(messageData);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load ticket details.");
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function sendReply(event) {
    event.preventDefault();
    if (!reply.trim()) return;

    setError("");
    setSending(true);
    try {
      const sent = await sendTicketMessage(id, reply.trim());
      setMessages((current) => [...current, sent]);
      setReply("");
    } catch (requestError) {
      setError(requestError.message || "Unable to send reply.");
    } finally {
      setSending(false);
    }
  }

  async function changeStatus(status) {
    setError("");
    try {
      const updated = await updateSupportTicket(id, { status });
      setTicket(updated);
    } catch (requestError) {
      setError(requestError.message || "Unable to update ticket.");
    }
  }

  return (
    <div className="support-page">
      <div className="support-page-heading">
        <h2>Ticket Details</h2>
        <p>Ticket ID: {ticket?.ticket_number || id}</p>
      </div>

      {error && <p role="alert">{error}</p>}
      {!ticket ? (
        <p>Loading ticket...</p>
      ) : (
        <>
          <div className="support-info-card">
            <h3>{ticket.subject}</h3>
            <p><strong>Customer:</strong> {ticket.customer_name}</p>
            <p><strong>Email:</strong> {ticket.customer_email || "—"}</p>
            <p><strong>Priority:</strong> {formatLabel(ticket.priority)}</p>
            <p>
              <strong>Status:</strong>{" "}
              <select
                value={ticket.status}
                onChange={(event) => changeStatus(event.target.value)}
              >
                {ticketStatuses.map((status) => (
                  <option key={status} value={status}>
                    {formatLabel(status)}
                  </option>
                ))}
              </select>
            </p>
            <div>
              <strong>Customer Message:</strong>
              <p>{ticket.description}</p>
            </div>
          </div>

          <section className="support-info-card">
            <h3>Conversation</h3>
            {messages.length ? (
              messages.map((message) => (
                <article key={message.id}>
                  <p>
                    <strong>{message.username}</strong>{" "}
                    <small>{new Date(message.created_at).toLocaleString()}</small>
                  </p>
                  <p>{message.message}</p>
                </article>
              ))
            ) : (
              <p>No replies yet.</p>
            )}
          </section>

          <form className="support-form-card" onSubmit={sendReply}>
            <h3>Reply to Customer</h3>
            <textarea
              rows="5"
              placeholder="Type your response..."
              value={reply}
              onChange={(event) => setReply(event.target.value)}
              disabled={ticket.status === "CLOSED"}
              required
            />
            <button type="submit" disabled={sending || ticket.status === "CLOSED"}>
              {sending ? "Sending..." : "Send Reply"}
            </button>
          </form>

          <Link to="/support/tickets">Back to Tickets</Link>
        </>
      )}
    </div>
  );
}

export default TicketDetails;
