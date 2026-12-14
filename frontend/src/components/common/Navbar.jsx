
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <div className="container navbar-content">

        <Link to="/">Home</Link>
        <Link to="/products">All Products</Link>
        <Link to="/products?category=electronics">Electronics</Link>
        <Link to="/products?category=fashion">Fashion</Link>
        <Link to="/products?category=home">Home & Living</Link>

      </div>
    </nav>
  );
}

export default Navbar;
