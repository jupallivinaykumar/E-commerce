import { useCallback, useEffect, useState } from "react";
import AdminTable from "../../components/admin/AdminTable";
import {
  createCategory,
  getCategories,
} from "../../services/categoryApi";

function ManageCategories() {
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadCategories = useCallback(async () => {
    const rows = await getCategories({ authenticated: true });
    setCategories(rows);
  }, []);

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

  async function addCategory(event) {
    event.preventDefault();
    if (!category.trim()) return;

    setError("");
    setSaving(true);
    try {
      await createCategory({ name: category.trim() });
      setCategory("");
      await loadCategories();
    } catch (requestError) {
      setError(requestError.message || "Unable to create the category.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h1>Manage Categories</h1>
          <p>Create and organize product categories.</p>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}
      <section className="admin-card">
        <h3>Add New Category</h3>
        <form onSubmit={addCategory}>
          <label htmlFor="category-name">Category Name</label>
          <input
            id="category-name"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            placeholder="Enter category name"
            required
          />
          <button className="admin-btn" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Add Category"}
          </button>
        </form>
      </section>

      <AdminTable
        title="All Categories"
        columns={["Category ID", "Category Name", "Products", "Status"]}
        data={categories.map((item) => [
          item.id,
          item.name,
          item.product_count ?? 0,
          item.is_active ? "Active" : "Inactive",
        ])}
      />
    </div>
  );
}

export default ManageCategories;
