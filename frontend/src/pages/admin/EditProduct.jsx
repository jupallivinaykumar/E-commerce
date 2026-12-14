import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getCategories } from "../../services/categoryApi";
import { getProduct, updateProduct } from "../../services/productApi";

function EditProduct({ basePath = "/admin" }) {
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
      getCategories({ authenticated: true }),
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

  function updateField(event) {
    const { name, value } = event.target;
    setProduct((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    const payload = new FormData();
    ["name", "sku", "description", "category", "price", "stock"].forEach(
      (field) => payload.append(field, product[field] ?? "")
    );
    if (image) payload.append("image", image);

    try {
      await updateProduct(id, payload);
      navigate(`${basePath}/products`);
    } catch (requestError) {
      setError(requestError.message || "Unable to update the product.");
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h1>Edit Product</h1>
          <p>Product ID: {id}</p>
        </div>
        <Link to={`${basePath}/products`} className="admin-btn admin-btn-secondary">
          Back
        </Link>
      </div>

      {error && <p role="alert">{error}</p>}
      {!product ? (
        <p>Loading product...</p>
      ) : (
        <>
        <section className="admin-card product-review-details">
          <h2>Product review details</h2>
          <p>
            <strong>Seller:</strong>{" "}
            {product.seller_full_name || product.seller_name || "Platform"}
          </p>
          {product.seller_email && (
            <p><strong>Seller email:</strong> {product.seller_email}</p>
          )}
          {product.seller_phone && (
            <p><strong>Seller phone:</strong> {product.seller_phone}</p>
          )}
          <p><strong>Approval:</strong> {product.approval_status}</p>
          <p><strong>Availability:</strong> {product.is_active ? "Active" : "Inactive"}</p>
          {product.rejection_reason && (
            <p><strong>Rejection reason:</strong> {product.rejection_reason}</p>
          )}
        </section>
        <section className="admin-card">
          <form onSubmit={handleSubmit}>
            <label htmlFor="edit-product-name">Product Name</label>
            <input
              id="edit-product-name"
              name="name"
              value={product.name}
              onChange={updateField}
              required
            />

            <label htmlFor="edit-product-sku">SKU</label>
            <input
              id="edit-product-sku"
              name="sku"
              value={product.sku}
              onChange={updateField}
              required
            />

            <label htmlFor="edit-product-description">Description</label>
            <textarea
              id="edit-product-description"
              name="description"
              value={product.description || ""}
              onChange={updateField}
              rows="4"
            />

            <label htmlFor="edit-product-category">Category</label>
            <select
              id="edit-product-category"
              name="category"
              value={product.category}
              onChange={updateField}
              required
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <label htmlFor="edit-product-price">Price (₹)</label>
            <input
              id="edit-product-price"
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              value={product.price}
              onChange={updateField}
              required
            />

            <label htmlFor="edit-product-stock">Stock Quantity</label>
            <input
              id="edit-product-stock"
              name="stock"
              type="number"
              min="0"
              step="1"
              value={product.stock}
              onChange={updateField}
              required
            />

            <label htmlFor="edit-product-image">Replace Image</label>
            <input
              id="edit-product-image"
              type="file"
              accept="image/*"
              onChange={(event) => setImage(event.target.files[0] || null)}
            />

            <button type="submit" className="admin-btn" disabled={saving}>
              {saving ? "Saving..." : "Update Product"}
            </button>
          </form>
        </section>
        </>
      )}
    </div>
  );
}

export default EditProduct;
