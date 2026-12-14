import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SellerTable from "../../components/seller/SellerTable";
import { getProducts } from "../../services/productApi";

function MyProducts() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getProducts({ authenticated: true })
      .then((page) => {
        if (active) setProducts(page.results || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load products.");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div className="seller-page-heading">
        <div>
          <h1 className="seller-page-title">My Products</h1>
          <p className="seller-page-description">
            Seller edits are sent for review again. Products appear in the
            storefront only after approval and activation.
          </p>
        </div>
        <Link className="seller-primary-link" to="/seller/products/add">
          + Add Product
        </Link>
      </div>

      {error && <p role="alert">{error}</p>}
      <SellerTable
        title="Product List"
        columns={[
          "Product",
          "Category",
          "Price",
          "Stock",
          "Approval",
          "Availability",
          "Rejection Reason",
          "Action",
        ]}
        data={products}
        renderRow={(product) => (
          <>
            <td>{product.name}</td>
            <td>{product.category_name}</td>
            <td>₹{Number(product.price).toLocaleString("en-IN")}</td>
            <td>{product.stock}</td>
            <td>{product.approval_status}</td>
            <td>
              {product.approval_status !== "APPROVED"
                ? "Not available"
                : !product.is_active
                ? "Inactive"
                : product.stock
                  ? "Active"
                  : "Out of Stock"}
            </td>
            <td>
              {product.approval_status === "REJECTED"
                ? product.rejection_reason || "No reason provided"
                : "-"}
            </td>
            <td>
              <Link to={`/seller/products/edit/${product.id}`}>Edit</Link>
            </td>
          </>
        )}
      />
    </div>
  );
}

export default MyProducts;
