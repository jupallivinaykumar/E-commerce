import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { mediaUrl } from "../../services/api";
import { getProduct } from "../../services/productApi";

function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      setProduct(null);
      setError("");
      setLoading(true);

      try {
        const data = await getProduct(id);
        if (isMounted) {
          setProduct(data);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.message || "Unable to load this product.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <section className="container section">
        <p>Loading product...</p>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="container section">
        <h2>{error ? "Unable to load product" : "Product not found"}</h2>
        {error && <p>{error}</p>}
        <Link to="/products">Back to Products</Link>
      </section>
    );
  }

  const image = mediaUrl(product.image);
  const category = product.category_name || product.category || "Product";

  return (
    <section className="container section product-details">
      {image ? (
        <img src={image} alt={product.name} />
      ) : (
        <div className="empty-state">No product image available.</div>
      )}

      <div>
        <p className="eyebrow">{category}</p>
        <h1>{product.name}</h1>
        <h2 className="product-price">
          ₹{Number(product.price).toLocaleString("en-IN")}
        </h2>
        <p>{product.description}</p>
        <p>Available stock: {product.stock}</p>

        <Link to="/cart" className="primary-link">
          Go to Cart
        </Link>
      </div>
    </section>
  );
}

export default ProductDetails;
