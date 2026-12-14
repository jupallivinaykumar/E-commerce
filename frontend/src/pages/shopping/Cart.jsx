
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";

function Cart() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalItems,
    totalPrice,
    cartLoading,
    cartError,
  } = useCart();

  async function handleRemove(itemId) {
    try {
      await removeFromCart(itemId);
    } catch (error) {
      alert(error.message);
    }
  }

  async function handleQuantity(itemId, quantity) {
    try {
      await updateQuantity(itemId, quantity);
    } catch (error) {
      alert(error.message);
    }
  }

  async function handleClearCart() {
    if (!window.confirm("Are you sure you want to clear your cart?")) {
      return;
    }

    try {
      await clearCart();
    } catch (error) {
      alert(error.message);
    }
  }

  if (cartLoading) {
    return (
      <section className="container section">
        <h1>My Shopping Cart</h1>
        <p>Loading your cart...</p>
      </section>
    );
  }

  if (cartItems.length === 0) {
    return (
      <section className="container section">
        <h1>My Shopping Cart</h1>

        {cartError && (
          <p className="error-message">{cartError}</p>
        )}

        <div className="empty-state">
          <h2>Your cart is empty!</h2>
          <p>Add some products to your cart.</p>

          <Link to="/products" className="btn">
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container section">
      <h1>My Shopping Cart</h1>

      {cartError && (
        <p className="error-message">{cartError}</p>
      )}

      <p>Total Items: {totalItems}</p>

      {cartItems.map((item) => (
        <div
          key={item.id}
          className="cart-item"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            padding: "20px",
            margin: "15px 0",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
          }}
        >
          <img
            src={item.image}
            alt={item.name}
            style={{
              width: "100px",
              height: "100px",
              objectFit: "contain",
            }}
          />

          <div style={{ flex: 1 }}>
            <h3>{item.name}</h3>

            <p>
              Price: ₹{item.price.toLocaleString("en-IN")}
            </p>

            <p>
              Subtotal: ₹
              {(item.price * item.quantity).toLocaleString("en-IN")}
            </p>
          </div>

          <div>
            <button
              onClick={() =>
                handleQuantity(item.id, item.quantity - 1)
              }
              disabled={item.quantity <= 1}
            >
              -
            </button>

            <span style={{ margin: "0 12px" }}>
              {item.quantity}
            </span>

            <button
              onClick={() =>
                handleQuantity(item.id, item.quantity + 1)
              }
              disabled={item.quantity >= item.stock}
            >
              +
            </button>

            <button
              onClick={() => handleRemove(item.id)}
              style={{
                display: "block",
                marginTop: "12px",
                color: "red",
              }}
            >
              Remove
            </button>
          </div>
        </div>
      ))}

      <div style={{ marginTop: "25px" }}>
        <h2>
          Total Price: ₹{totalPrice.toLocaleString("en-IN")}
        </h2>

        <button
          onClick={handleClearCart}
          style={{ marginTop: "15px" }}
        >
          Clear Cart
        </button>

        <Link
          to="/checkout"
          className="btn"
          style={{ marginLeft: "15px" }}
        >
          Proceed to Checkout
        </Link>
      </div>
    </section>
  );
}

export default Cart;
