
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getProducts } from "../../services/productApi";
import ProductCard from "../../components/customer/ProductCard";
import { mediaUrl } from "../../services/api";

function Products() {
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const search = (searchParams.get("search") || "").toLowerCase();
  const category = (searchParams.get("category") || "").trim().toLowerCase();
  const categoryLabel = category
    ? `${category[0].toUpperCase()}${category.slice(1)}`
    : "";

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await getProducts();
        setProducts(data.results || []);
      } catch (loadError) {
        setError(loadError.message || "Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search);

      const matchesCategory =
        !category ||
        (product.category_name || "").trim().toLowerCase() === category;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  if (loading) return <p>Loading products...</p>;

  if (error) return <p>{error}</p>;

  return (
    <section className="container section">
      <div className="page-heading">
        <h1>{category ? `${categoryLabel} Products` : "All Products"}</h1>
        <p>
          {category
            ? `Browse products in ${categoryLabel}.`
            : "Browse our available products."}
        </p>
      </div>

      <div className="product-grid">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={{
                ...product,
                price: Number(product.price),
                image: mediaUrl(product.image),
              }}
            />
          ))
        ) : (
          <p>No products found.</p>
        )}
      </div>
    </section>
  );
}

export default Products;
