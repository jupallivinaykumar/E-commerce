import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getCategories } from "../../services/categoryApi";
import { getProduct, updateProduct } from "../../services/productApi";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [product, setProduct] = useState(null);
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      getProduct(id, { authenticated: true }),
      getCategories(),
    ])
      .then(([productData, categoryData]) => {
        if (!active) return;
        setProduct(productData);
        setCategories(categoryData);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load product details.");
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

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
    ["name", "sku", "category", "price", "stock", "description"].forEach(
      (field) => payload.append(field, product[field] ?? "")
    );
    if (image) payload.append("image", image);

    try {
      await updateProduct(id, payload);
      navigate("/seller/products");
    } catch (requestError) {
      setError(requestError.message || "Unable to update product.");
      setSaving(false);
    }
  }

  return (
    <div>
      <h1 className="seller-page-title">Edit Product</h1>
      <p className="seller-page-description">Update your product information.</p>

      {error && <p role="alert">{error}</p>}
      {!product ? (
        <p>Loading product...</p>
      ) : (
        <form className="seller-form-card" onSubmit={handleSubmit}>
          <label htmlFor="edit-seller-product-name">Product Name</label>
          <input
            id="edit-seller-product-name"
            name="name"
            value={product.name}
            onChange={handleChange}
            required
          />

          <label htmlFor="edit-seller-product-sku">SKU</label>
          <input
            id="edit-seller-product-sku"
            name="sku"
            value={product.sku}
            onChange={handleChange}
            required
          />

          <label htmlFor="edit-seller-product-category">Category</label>
          <select
            id="edit-seller-product-category"
            name="category"
            value={product.category}
            onChange={handleChange}
            required
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <label htmlFor="edit-seller-product-price">Price (₹)</label>
          <input
            id="edit-seller-product-price"
            type="number"
            min="0.01"
            step="0.01"
            name="price"
            value={product.price}
            onChange={handleChange}
            required
          />

          <label htmlFor="edit-seller-product-stock">Available Stock</label>
          <input
            id="edit-seller-product-stock"
            type="number"
            min="0"
            name="stock"
            value={product.stock}
            onChange={handleChange}
            required
          />

          <label htmlFor="edit-seller-product-description">Description</label>
          <textarea
            id="edit-seller-product-description"
            name="description"
            value={product.description || ""}
            onChange={handleChange}
            rows="5"
          />

          <label htmlFor="edit-seller-product-image">Replace Image</label>
          <input
            id="edit-seller-product-image"
            type="file"
            accept="image/*"
            onChange={(event) => setImage(event.target.files[0] || null)}
          />

          <div className="seller-form-actions">
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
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
      )}
    </div>
  );
}

export default EditProduct;
