
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";

function Checkout() {
  const { cartItems, cartLoading, cartError, totalPrice } = useCart();

  if (cartLoading) {
    return (
      <section className="container section">
        <h1>Checkout</h1>
        <p>Loading your cart...</p>
      </section>
    );
  }

  return (
    <section className="container section">
      <h1>Checkout</h1>
      {cartError && <p className="error-message">{cartError}</p>}
      {cartItems.length === 0 ? (
        <div className="empty-state">
          <h2>Your cart is empty</h2>
          <p>Add products before starting checkout.</p>
          <Link to="/products" className="primary-link">
            Browse products
          </Link>
        </div>
      ) : (
        <>
          <p>Review your shopping details before placing an order.</p>
          <ul>
            {cartItems.map((item) => (
              <li key={item.id}>
                {item.name} × {item.quantity}
              </li>
            ))}
          </ul>
          <p>
            Order subtotal: ₹{totalPrice.toLocaleString("en-IN")}
          </p>
      <div className="checkout-steps">
        <span>1. Address</span>
        <span>2. Payment</span>
        <span>3. Confirmation</span>
      </div>
      <Link to="/checkout/address" className="primary-link">
        Continue to Address
      </Link>
        </>
      )}
    </section>
  );
}

export default Checkout;
