
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Address() {
  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: ""
  });

  const navigate = useNavigate();

  function handleChange(event) {
    setAddress({ ...address, [event.target.name]: event.target.value });
  }

  function handleSubmit(event) {
    event.preventDefault();
    sessionStorage.setItem("checkoutAddress", JSON.stringify(address));
    navigate("/checkout/payment");
  }

  return (
    <section className="container section">
      <form className="form-card" onSubmit={handleSubmit}>
        <h1>Delivery Address</h1>

        {Object.entries(address).map(([key, value]) => (
          <div key={key}>
            <label>{key.replace(/([A-Z])/g, " $1")}</label>
            <input
              name={key}
              value={value}
              onChange={handleChange}
              required
            />
          </div>
        ))}

        <button type="submit">Continue to Payment</button>
      </form>
    </section>
  );
}

export default Address;
