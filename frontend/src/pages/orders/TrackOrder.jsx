
import { useState } from "react";

function TrackOrder() {
  const [orderId, setOrderId] = useState("");
  const [searched, setSearched] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setSearched(true);
  }

  return (
    <section className="container section">
      <form className="form-card" onSubmit={handleSubmit}>
        <h1>Track Your Order</h1>
        <label>Order ID</label>
        <input
          value={orderId}
          onChange={(e) => {
            setOrderId(e.target.value);
            setSearched(false);
          }}
          placeholder="Enter your order ID"
          required
        />
        <button type="submit">Track Order</button>

        {searched && (
          <p className="notice">
            Order tracking will be available after backend integration.
          </p>
        )}
      </form>
    </section>
  );
}

export default TrackOrder;
