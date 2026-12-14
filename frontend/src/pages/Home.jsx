
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/customer/ProductCard";
import CategoryCard from "../components/customer/CategoryCard";
import { getCategories } from "../services/categoryApi";
import { getProducts } from "../services/productApi";
import { mediaUrl } from "../services/api";

function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStoreData() {
      try {
        const [productData, categoryData] = await Promise.all([
          getProducts(),
          getCategories(),
        ]);
        setProducts(productData.results || []);
        setCategories(categoryData);
      } catch (loadError) {
        setError(loadError.message || "Unable to load the store.");
      } finally {
        setLoading(false);
      }
    }

    loadStoreData();
  }, []);

  const featuredProducts = products.slice(0, 4);

  return (
    <div>
      <section className="hero-section">
        <div className="container hero-content">
          <div>
            <p className="eyebrow">WELCOME TO SHOPZONE</p>
            <h1>Find Everything You Need in One Place</h1>
            <p>
              Discover quality products at prices you'll love.
              Shop electronics, fashion and home essentials.
            </p>
            <Link to="/products" className="primary-link">
              Shop Now
            </Link>
          </div>
          {featuredProducts[0]?.image && (
            <img
              src={mediaUrl(featuredProducts[0].image)}
              alt={featuredProducts[0].name}
            />
          )}
        </div>
      </section>

      <section className="container section">
        <div className="section-heading">
          <div>
            <h2>Shop by Category</h2>
            <p>Explore our product categories</p>
          </div>
          <Link to="/products">View All</Link>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <CategoryCard key={category.name} {...category} />
          ))}
          {!loading && !error && categories.length === 0 && (
            <p className="notice">No categories are available yet.</p>
          )}
        </div>
      </section>

      <section className="container section">
        <div className="section-heading">
          <div>
            <h2>Featured Products</h2>
            <p>Popular products selected for you</p>
          </div>
          <Link to="/products">View All</Link>
        </div>

        {loading && <p>Loading products...</p>}
        {error && <p className="error-message">{error}</p>}

        <div className="product-grid">
          {!loading && !error && featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={{ ...product, image: mediaUrl(product.image) }}
            />
          ))}
          {!loading && !error && featuredProducts.length === 0 && (
            <p className="notice">No products are available yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export default Home;
