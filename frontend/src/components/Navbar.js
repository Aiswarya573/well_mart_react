import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../services/AuthContext";
import { useCart } from "../services/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart, refreshCart, refreshWishlist } = useCart();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      refreshCart();
      refreshWishlist();
    }
  }, [user, refreshCart, refreshWishlist]);

  const onSearch = (e) => {
    e.preventDefault();
    navigate(`/products?q=${encodeURIComponent(search)}`);
  };

  return (
    <header className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo">
          <span className="logo-icon">🛒</span>
          <span className="logo-text">Well<span>Mart</span></span>
        </Link>

        <form className="search-bar" onSubmit={onSearch}>
          <input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>

        <button className="hamburger" onClick={() => setOpen(!open)}>☰</button>

        <nav className={`nav-links ${open ? "open" : ""}`}>
          <Link to="/">Home</Link>
          <Link to="/products">Shop</Link>
          <Link to="/wishlist">♡ Wishlist</Link>
          <Link to="/cart" className="cart-link">
            🛍 Cart {cart.length > 0 && <span className="badge">{cart.length}</span>}
          </Link>
          {user ? (
            <>
              {user.is_admin && <Link to="/admin">Admin</Link>}
              <span className="user-greet">Hi, {user.name}</span>
              <button className="btn-logout" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup" className="btn-primary-sm">Sign Up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
