
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

function Footer() {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(localStorage.getItem("access"))
  );

  useEffect(() => {
    function updateAuthentication() {
      setIsAuthenticated(Boolean(localStorage.getItem("access")));
    }

    window.addEventListener("auth-changed", updateAuthentication);

    return () => {
      window.removeEventListener("auth-changed", updateAuthentication);
    };
  }, []);

  return (
    <footer className="footer">
      <div className="container footer-content">

        <div>
          <h2>ShopZone</h2>
          <p>Your one-stop online shopping destination.</p>
        </div>

        <div>
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/products">Products</Link>
          {isAuthenticated ? (
            <Link to="/account/profile">My Account</Link>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>

        <div>
          <h3>Customer Support</h3>
          <p>Contact Us</p>
          <p>Shipping Information</p>
          <p>Return Policy</p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© 2026 ShopZone. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;