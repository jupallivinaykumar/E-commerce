import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCategories } from "../../services/categoryApi";
import { createProduct } from "../../services/productApi";

function AddProduct() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [product, setProduct] = useState({
    name: "",
    sku: "",
    category: "",
    price: "",
    stock: "",
    description: "",
  });
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getCategories()
      .then((rows) => {
        if (active) setCategories(rows);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load categories.");
      });

    return () => {
      active = false;
    };
  }, []);

  function handleChange(event) {
    setProduct((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = new FormData();
    Object.entries(product).forEach(([key, value]) => payload.append(key, value));
    if (image) payload.append("image", image);

    try {
      await createProduct(payload);
      navigate("/seller/products");
    } catch (requestError) {
      setError(requestError.message || "Unable to save product.");
      setSaving(false);
    }
  }

  return (
    <div>
      <h1 className="seller-page-title">Add Product</h1>
      <p className="seller-page-description">Add a new product to your store.</p>

      {error && <p role="alert">{error}</p>}
      <form className="seller-form-card" onSubmit={handleSubmit}>
        <label htmlFor="seller-product-name">Product Name</label>
        <input
          id="seller-product-name"
          name="name"
          value={product.name}
          onChange={handleChange}
          required
        />

        <label htmlFor="seller-product-sku">SKU</label>
        <input
          id="seller-product-sku"
          name="sku"
          value={product.sku}
          onChange={handleChange}
          required
        />

        <label htmlFor="seller-product-category">Category</label>
        <select
          id="seller-product-category"
          name="category"
          value={product.category}
          onChange={handleChange}
          required
        >
          <option value="">Select Category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <label htmlFor="seller-product-price">Price (₹)</label>
        <input
          id="seller-product-price"
          type="number"
          min="0.01"
          step="0.01"
          name="price"
          value={product.price}
          onChange={handleChange}
          required
        />

        <label htmlFor="seller-product-stock">Available Stock</label>
        <input
          id="seller-product-stock"
          type="number"
          min="0"
          name="stock"
          value={product.stock}
          onChange={handleChange}
          required
        />

        <label htmlFor="seller-product-description">Product Description</label>
        <textarea
          id="seller-product-description"
          name="description"
          value={product.description}
          onChange={handleChange}
          rows="5"
        />

        <label htmlFor="seller-product-image">Product Image</label>
        <input
          id="seller-product-image"
          type="file"
          accept="image/*"
          onChange={(event) => setImage(event.target.files[0] || null)}
        />

        <div className="seller-form-actions">
          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Add Product"}
          </button>
          <button
            type="button"
            className="seller-cancel-btn"
            onClick={() => navigate("/seller/products")}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddProduct;
