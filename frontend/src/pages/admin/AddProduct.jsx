import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getCategories } from "../../services/categoryApi";
import { createProduct } from "../../services/productApi";

function AddProduct() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: "",
    sku: "",
    description: "",
    category: "",
    price: "",
    stock: "",
    image: null,
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getCategories({ authenticated: true })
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

  function updateField(event) {
    const { name, value, files } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === "image" ? files[0] || null : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    const payload = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== null && value !== "") payload.append(key, value);
    });

    try {
      await createProduct(payload);
      navigate("/admin/products");
    } catch (requestError) {
      setError(requestError.message || "Unable to save the product.");
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h1>Add Product</h1>
          <p>Add a new product to your store.</p>
        </div>
        <Link to="/admin/products" className="admin-btn admin-btn-secondary">
          Back to Products
        </Link>
      </div>

      {error && <p role="alert">{error}</p>}
      <section className="admin-card">
        <form onSubmit={handleSubmit}>
          <label htmlFor="product-name">Product Name</label>
          <input
            id="product-name"
            name="name"
            value={form.name}
            onChange={updateField}
            placeholder="Enter product name"
            required
          />

          <label htmlFor="product-sku">SKU</label>
          <input
            id="product-sku"
            name="sku"
            value={form.sku}
            onChange={updateField}
            placeholder="Enter a unique SKU"
            required
          />

          <label htmlFor="product-description">Product Description</label>
          <textarea
            id="product-description"
            name="description"
            value={form.description}
            onChange={updateField}
            placeholder="Enter product description"
            rows="4"
          />

          <label htmlFor="product-category">Category</label>
          <select
            id="product-category"
            name="category"
            value={form.category}
            onChange={updateField}
            required
          >
            <option value="" disabled>Select category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <label htmlFor="product-price">Price (₹)</label>
          <input
            id="product-price"
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            value={form.price}
            onChange={updateField}
            required
          />

          <label htmlFor="product-stock">Stock Quantity</label>
          <input
            id="product-stock"
            name="stock"
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={updateField}
            required
          />

          <label htmlFor="product-image">Product Image</label>
          <input
            id="product-image"
            name="image"
            type="file"
            accept="image/*"
            onChange={updateField}
          />

          <button type="submit" className="admin-btn" disabled={saving}>
            {saving ? "Saving..." : "Save Product"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default AddProduct;
