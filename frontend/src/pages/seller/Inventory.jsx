import { useCallback, useEffect, useState } from "react";
import SellerTable from "../../components/seller/SellerTable";
import {
  adjustStock,
  getInventory,
  getStockMovements,
} from "../../services/inventoryApi";

function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [movements, setMovements] = useState([]);
  const [productId, setProductId] = useState("");
  const [movementType, setMovementType] = useState("STOCK_IN");
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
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
        if (active) setError(requestError.message || "Unable to load inventory.");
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
        product_id: Number(productId),
        movement_type: movementType,
        quantity: Number(quantity),
        notes,
      });
      setQuantity("");
      setNotes("");
      await loadData();
    } catch (requestError) {
      setError(requestError.message || "Unable to update stock.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h1 className="seller-page-title">Inventory Management</h1>
      <p className="seller-page-description">Monitor your product stock levels.</p>

      {error && <p role="alert">{error}</p>}

      <form className="seller-form-card" onSubmit={handleSubmit}>
        <h3>Record Stock Change</h3>
        <label htmlFor="seller-stock-product">Product</label>
        <select
          id="seller-stock-product"
          value={productId}
          onChange={(event) => setProductId(event.target.value)}
          required
        >
          <option value="">Select product</option>
          {inventory.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} (stock: {product.stock})
            </option>
          ))}
        </select>

        <label htmlFor="seller-stock-type">Movement Type</label>
        <select
          id="seller-stock-type"
          value={movementType}
          onChange={(event) => setMovementType(event.target.value)}
        >
          <option value="STOCK_IN">Stock in (add)</option>
          <option value="STOCK_OUT">Stock out (remove)</option>
          <option value="ADJUSTMENT">Set stock to quantity</option>
        </select>

        <label htmlFor="seller-stock-quantity">
          {movementType === "ADJUSTMENT" ? "Target Stock" : "Quantity"}
        </label>
        <input
          id="seller-stock-quantity"
          type="number"
          min="0"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          required
        />

        <label htmlFor="seller-stock-notes">Notes</label>
        <textarea
          id="seller-stock-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows="2"
        />
        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Stock Change"}
        </button>
      </form>

      <SellerTable
        title="Stock Overview"
        columns={["Product", "SKU", "Available Stock", "Status"]}
        data={inventory}
        renderRow={(item) => (
          <>
            <td>{item.name}</td>
            <td>{item.sku}</td>
            <td>{item.stock}</td>
            <td>
              {item.stock === 0
                ? "Out of Stock"
                : item.stock <= 5
                  ? "Low Stock"
                  : item.is_active
                    ? "Available"
                    : "Inactive"}
            </td>
          </>
        )}
      />

      <SellerTable
        title="Recent Stock Movements"
        columns={["Product", "Movement", "Quantity", "Reference"]}
        data={movements.slice(0, 10)}
        renderRow={(movement) => (
          <>
            <td>{movement.product_name}</td>
            <td>{movement.movement_type}</td>
            <td>{movement.quantity}</td>
            <td>{movement.reference || "—"}</td>
          </>
        )}
      />
    </div>
  );
}

export default Inventory;
