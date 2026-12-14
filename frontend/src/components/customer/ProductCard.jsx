
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";

function ProductCard({ product }) {
  const { addToCart } = useCart();

  const {
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useWishlist();

  const wishlisted = isInWishlist(product.id);

  async function handleAddToCart() {
    try {
      await addToCart(product);
      alert(`${product.name} added to cart!`);
    } catch (error) {
      alert(error.message);
    }
  }

  async function handleWishlist() {
    try {
      if (wishlisted) {
        await removeFromWishlist(product.id);
        alert(`${product.name} removed from wishlist!`);
      } else {
        await addToWishlist(product);
        alert(`${product.name} added to wishlist!`);
      }
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`}>
        <img src={product.image} alt={product.name} />

        <div className="product-card-info">
          <h3>{product.name}</h3>

          <p className="product-price">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </p>
        </div>
      </Link>

      <div className="product-card-actions">
        <button onClick={handleAddToCart}>
          Add to Cart
        </button>

        <button
          type="button"
          className="secondary-button"
          onClick={handleWishlist}
          aria-label={
            wishlisted ? "Remove from wishlist" : "Add to wishlist"
          }
          title={
            wishlisted ? "Remove from wishlist" : "Add to wishlist"
          }
          style={{
            color: wishlisted ? "#dc2626" : "inherit",
            fontSize: "22px",
          }}
        >
          {wishlisted ? "♥" : "♡"}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
