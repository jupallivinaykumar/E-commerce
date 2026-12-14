import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminTable from "../../components/admin/AdminTable";
import {
  approveProduct,
  getProducts,
  rejectProduct,
  setProductAvailability,
} from "../../services/productApi";

const approvalStatuses = [
  { label: "All Products", value: "" },
  { label: "Pending", value: "PENDING" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
];

function ManageProducts({ basePath = "/admin" }) {
  const [products, setProducts] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageInfo, setPageInfo] = useState({
    count: 0,
    next: null,
    previous: null,
  });
  const [loadedRequest, setLoadedRequest] = useState("");
  const [pendingAction, setPendingAction] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);
  const requestKey = `${search}|${statusFilter}|${page}|${reload}`;
  const loading = loadedRequest !== requestKey;

  useEffect(() => {
    let active = true;
    getProducts({
      authenticated: true,
      search,
      approvalStatus: statusFilter,
      page,
    })
      .then((response) => {
        if (!active) return;
        setProducts(response.results || []);
        setPageInfo({
          count: response.count || 0,
          next: response.next,
          previous: response.previous,
        });
        setError("");
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load products.");
        }
      })
      .finally(() => {
        if (active) setLoadedRequest(requestKey);
      });

    return () => {
      active = false;
    };
  }, [search, statusFilter, page, reload, requestKey]);

  async function runAction(product, action, callback, confirmation) {
    if (!window.confirm(confirmation)) return;
    setError("");
    setMessage("");
    setPendingAction(`${action}-${product.id}`);
    try {
      await callback(product.id);
      const completedAction = {
        approve: "approved",
        reject: "rejected",
        activate: "activated",
        deactivate: "deactivated",
      }[action];
      setMessage(`Product "${product.name}" was ${completedAction} successfully.`);
      setReload((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message || `Unable to ${action} product.`);
    } finally {
      setPendingAction("");
    }
  }

  async function handleReject(product) {
    const reason = window.prompt(
      `Enter a rejection reason for "${product.name}":`
    );
    if (reason === null) return;
    if (!reason.trim()) {
      setError("A rejection reason is required.");
      return;
    }
    await runAction(
      product,
      "reject",
      (id) => rejectProduct(id, reason.trim()),
      `Reject "${product.name}" from ${product.seller_name || "the catalog"}?`
    );
  }

  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h1>Manage Products</h1>
          <p>Review seller submissions and manage product availability.</p>
        </div>
        {basePath === "/admin" && (
          <Link to={`${basePath}/products/add`} className="admin-btn">
            + Add Product
          </Link>
        )}
      </div>

      <div className="product-review-filters">
        <label>
          Search products or sellers
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Product, SKU, category, seller"
          />
        </label>
        <label>
          Approval status
          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
          >
            {approvalStatuses.map((status) => (
              <option key={status.value || "all"} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <AdminTable
          title={`Products (${pageInfo.count})`}
          columns={[
            "ID",
            "Product",
            "Seller",
            "Category",
            "Price",
            "Stock",
            "Approval",
            "Availability",
            "Rejection Reason",
            "Actions",
          ]}
          data={products.map((product) => {
            const busy = pendingAction.endsWith(`-${product.id}`);
            const actions = [
              <Link
                to={`${basePath}/products/edit/${product.id}`}
                key="edit"
              >
                View / Edit
              </Link>,
            ];
            if (product.approval_status !== "APPROVED") {
              actions.push(
                <button
                  type="button"
                  className="admin-btn admin-btn-small"
                  key="approve"
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      product,
                      "approve",
                      approveProduct,
                      `Approve "${product.name}" for sale?`
                    )
                  }
                >
                  Approve
                </button>
              );
            }
            if (product.approval_status !== "REJECTED") {
              actions.push(
                <button
                  type="button"
                  className="admin-btn admin-btn-small admin-btn-secondary"
                  key="reject"
                  disabled={busy}
                  onClick={() => handleReject(product)}
                >
                  Reject
                </button>
              );
            }
            if (product.approval_status === "APPROVED") {
              actions.push(
                <button
                  type="button"
                  className="admin-btn admin-btn-small"
                  key="availability"
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      product,
                      product.is_active ? "deactivate" : "activate",
                      (id) => setProductAvailability(id, !product.is_active),
                      `${product.is_active ? "Deactivate" : "Activate"} "${product.name}"?`
                    )
                  }
                >
                  {product.is_active ? "Deactivate" : "Activate"}
                </button>
              );
            }

            return [
              product.id,
              product.name,
              product.seller_name ? (
                <div key={`seller-${product.id}`}>
                  <strong>{product.seller_full_name || product.seller_name}</strong>
                  <div>{product.seller_email}</div>
                </div>
              ) : (
                "Platform"
              ),
              product.category_name,
              `₹${Number(product.price).toLocaleString("en-IN")}`,
              product.stock,
              product.approval_status,
              product.is_active ? "Active" : "Inactive",
              product.rejection_reason || "-",
              <div className="product-review-actions" key={`actions-${product.id}`}>
                {actions}
              </div>,
            ];
          })}
        />
      )}

      <div className="product-review-pagination">
        <button
          type="button"
          className="admin-btn admin-btn-secondary"
          disabled={!pageInfo.previous || loading}
          onClick={() => setPage((current) => Math.max(1, current - 1))}
        >
          Previous
        </button>
        <span>Page {page}</span>
        <button
          type="button"
          className="admin-btn admin-btn-secondary"
          disabled={!pageInfo.next || loading}
          onClick={() => setPage((current) => current + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default ManageProducts;
