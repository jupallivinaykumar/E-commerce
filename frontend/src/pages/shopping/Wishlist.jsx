
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";

function Wishlist() {
  const { addToCart } = useCart();
  const {
    wishlistItems,
    wishlistLoading,
    wishlistError,
    removeFromWishlist,
    refreshWishlist,
  } = useWishlist();

  async function handleAddToCart(product) {
    try {
      await addToCart(product);
      alert(`${product.name} added to cart!`);
    } catch (error) {
      alert(error.message);
    }
  }

  async function handleRemoveFromWishlist(productId) {
    try {
      await removeFromWishlist(productId);
    } catch (error) {
      alert(error.message);
    }
  }

  if (wishlistLoading) {
    return (
      <section className="container section">
        <h1>My Wishlist</h1>
        <p>Loading your saved products...</p>
      </section>
    );
  }

  if (wishlistError) {
    return (
      <section className="container section">
        <h1>My Wishlist</h1>
        <p className="error-message">{wishlistError}</p>
        <button type="button" onClick={refreshWishlist}>
          Try again
        </button>
      </section>
    );
  }

  if (wishlistItems.length === 0) {
    return (
      <section className="container">
        <h1>My Wishlist</h1>

        <div className="empty-state">
          <h2>
            {localStorage.getItem("access")
              ? "Your wishlist is empty!"
              : "Sign in to view your wishlist"}
          </h2>

          <p>
            {localStorage.getItem("access")
              ? "Save your favourite products here and purchase them later."
              : "Sign in to save products to your account."}
          </p>

          <Link
            to={localStorage.getItem("access") ? "/products" : "/login"}
            className="btn"
          >
            {localStorage.getItem("access") ? "Explore Products" : "Sign in"}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container">
      <h1>My Wishlist</h1>

      <p>
        You have {wishlistItems.length} saved product(s).
      </p>

      <div
        className="product-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "24px",
          marginTop: "24px",
        }}
      >
        {wishlistItems.map((product) => (
          <article
            key={product.id}
            className="product-card"
            style={{
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              padding: "15px",
            }}
          >
            <Link to={`/products/${product.id}`}>
              <img
                src={product.image}
                alt={product.name}
                style={{
                  width: "100%",
                  height: "180px",
                  objectFit: "contain",
                }}
              />

              <div className="product-card-info">
                <h3>{product.name}</h3>

                <p className="product-price">
                  ₹{product.price.toLocaleString("en-IN")}
                </p>
              </div>
            </Link>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                marginTop: "15px",
              }}
            >
              <button onClick={() => handleAddToCart(product)}>
                Add to Cart
              </button>

              <button
                className="secondary-button"
                onClick={() => handleRemoveFromWishlist(product.id)}
                style={{ color: "#dc2626" }}
              >
                Remove from Wishlist
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Wishlist;
