
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import SearchBar from "../customer/SearchBar";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { apiFetch, clearAuthTokens } from "../../services/api";

function Header() {
  const { totalItems } = useCart();
  const { wishlistItems } = useWishlist();
  const navigate = useNavigate();
  const [accountName, setAccountName] = useState(() =>
    localStorage.getItem("access") ? "My Account" : ""
  );

  function handleLogout() {
    clearAuthTokens();
    navigate("/", { replace: true });
  }

  useEffect(() => {
    let isMounted = true;

    async function loadAccount() {
      const accessToken = localStorage.getItem("access");

      if (!accessToken) {
        if (isMounted) {
          setAccountName("");
        }
        return;
      }

      if (isMounted) {
        setAccountName("My Account");
      }

      try {
        const data = await apiFetch("/api/accounts/me/");
        const name = `${data.first_name || ""} ${data.last_name || ""}`.trim();

        if (isMounted) {
          setAccountName(name || data.username || data.email || "My Account");
        }
      } catch (error) {
        console.error("Unable to load the account name for the header.", error);
      }
    }

    loadAccount();
    window.addEventListener("auth-changed", loadAccount);

    return () => {
      isMounted = false;
      window.removeEventListener("auth-changed", loadAccount);
    };
  }, []);

  return (
    <header className="site-header">
      <div className="container header-content">
        <Link to="/" className="logo">
          ShopZone
        </Link>

        <div className="header-search">
          <SearchBar />
        </div>

        <div className="header-actions">
          <Link to={accountName ? "/account/profile" : "/login"}>
            {accountName || "Account"}
          </Link>
          {accountName && (
            <button
              type="button"
              className="header-logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          )}

          <Link to="/wishlist">
            Wishlist ({wishlistItems.length})
          </Link>

          <Link to="/cart">
            Cart ({totalItems})
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Header;
