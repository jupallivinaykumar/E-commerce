import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  getDeliveryAssignment,
  updateDeliveryStatus,
} from "../../services/deliveryApi";

const nextStatuses = {
  ASSIGNED: ["PICKED_UP", "FAILED"],
  PICKED_UP: ["IN_TRANSIT", "FAILED"],
  IN_TRANSIT: ["DELIVERED", "FAILED"],
};

const formatStatus = (status = "") =>
  status.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );

function UpdateDeliveryStatus() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getDeliveryAssignment(id)
      .then((result) => {
        if (!active) return;
        setAssignment(result);
        setStatus(nextStatuses[result.status]?.[0] || "");
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load delivery.");
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function handleUpdate(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await updateDeliveryStatus(id, status);
      navigate(`/delivery/orders/${id}`);
    } catch (requestError) {
      setError(requestError.message || "Unable to update delivery status.");
      setSaving(false);
    }
  }

  const options = nextStatuses[assignment?.status] || [];

  return (
    <div className="delivery-page">
      <div className="delivery-page-heading">
        <div>
          <h2>Update Delivery Status</h2>
          <p>Order ID: {assignment?.order_number || id}</p>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}
      {!assignment ? (
        <p>Loading delivery...</p>
      ) : options.length === 0 ? (
        <p>This delivery has no further status updates available.</p>
      ) : (
        <form className="delivery-form-card" onSubmit={handleUpdate}>
          <label htmlFor="delivery-status">Delivery Status</label>
          <select
            id="delivery-status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            required
          >
            {options.map((item) => (
              <option key={item} value={item}>
                {formatStatus(item)}
              </option>
            ))}
          </select>

          <div className="delivery-form-actions">
            <button type="submit" disabled={saving || !status}>
              {saving ? "Saving..." : "Save Status"}
            </button>
            <Link to={`/delivery/orders/${id}`}>Cancel</Link>
          </div>
        </form>
      )}
    </div>
  );
}

export default UpdateDeliveryStatus;
