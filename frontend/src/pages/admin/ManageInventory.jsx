import { useCallback, useEffect, useState } from "react";
import AdminTable from "../../components/admin/AdminTable";
import {
  adjustStock,
  getInventory,
  getStockMovements,
} from "../../services/inventoryApi";

function ManageInventory() {
  const [inventory, setInventory] = useState([]);
  const [movements, setMovements] = useState([]);
  const [form, setForm] = useState({
    product_id: "",
    movement_type: "STOCK_IN",
    quantity: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadInventory = useCallback(async () => {
    const [products, movementPage] = await Promise.all([
      getInventory(),
      getStockMovements(),
    ]);
    setInventory(products.results || []);
    setMovements(movementPage.results || []);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([getInventory(), getStockMovements()])
      .then(([products, movementPage]) => {
        if (!active) return;
        setInventory(products.results || []);
        setMovements(movementPage.results || []);
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load inventory.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await adjustStock({
        ...form,
        product_id: Number(form.product_id),
        quantity: Number(form.quantity),
      });
      setForm((current) => ({ ...current, quantity: "", notes: "" }));
      await loadInventory();
    } catch (requestError) {
      setError(requestError.message || "Unable to update stock.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h1>Inventory Management</h1>
          <p>Monitor product stock and availability.</p>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}

      <section className="admin-card">
        <h3>Record Stock Change</h3>
        <form onSubmit={handleSubmit}>
          <label htmlFor="inventory-product">Product</label>
          <select
            id="inventory-product"
            value={form.product_id}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                product_id: event.target.value,
              }))
            }
            required
          >
            <option value="" disabled>Select product</option>
            {inventory.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} (stock: {product.stock})
              </option>
            ))}
          </select>

          <label htmlFor="movement-type">Movement Type</label>
          <select
            id="movement-type"
            value={form.movement_type}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                movement_type: event.target.value,
              }))
            }
          >
            <option value="STOCK_IN">Stock in (add quantity)</option>
            <option value="STOCK_OUT">Stock out (remove quantity)</option>
            <option value="ADJUSTMENT">Set stock to quantity</option>
          </select>

          <label htmlFor="movement-quantity">
            {form.movement_type === "ADJUSTMENT"
              ? "Target Stock"
              : "Quantity"}
          </label>
          <input
            id="movement-quantity"
            type="number"
            min="0"
            step="1"
            value={form.quantity}
            onChange={(event) =>
              setForm((current) => ({ ...current, quantity: event.target.value }))
            }
            required
          />

          <label htmlFor="movement-notes">Notes</label>
          <textarea
            id="movement-notes"
            value={form.notes}
            onChange={(event) =>
              setForm((current) => ({ ...current, notes: event.target.value }))
            }
            rows="2"
          />

          <button className="admin-btn" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Stock Change"}
          </button>
        </form>
      </section>

      <AdminTable
        title="Stock Overview"
        columns={["Product ID", "Product", "Available Stock", "Status"]}
        data={inventory.map((product) => [
          product.id,
          product.name,
          product.stock,
          product.stock === 0
            ? "Out of Stock"
            : product.stock <= 5
              ? "Low Stock"
              : product.is_active
                ? "In Stock"
                : "Inactive",
        ])}
      />

      <AdminTable
        title="Recent Stock Movements"
        columns={["Product", "Movement", "Quantity", "Reference", "Date"]}
        data={movements.slice(0, 10).map((movement) => [
          movement.product_name,
          movement.movement_type,
          movement.quantity,
          movement.reference || "—",
          new Date(movement.created_at).toLocaleString(),
        ])}
      />
    </div>
  );
}

export default ManageInventory;
