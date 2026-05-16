import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <h3 className="footer-logo">🛒 WellMart</h3>
          <p>Your trusted shopping destination. Quality products, unbeatable prices.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/products">All Products</Link>
          <Link to="/products?featured=1">Featured</Link>
          <Link to="/wishlist">Wishlist</Link>
        </div>
        <div>
          <h4>Account</h4>
          <Link to="/login">Login</Link>
          <Link to="/signup">Sign Up</Link>
          <Link to="/cart">Cart</Link>
        </div>
        <div>
          <h4>Contact</h4>
          <p>support@wellmart.com</p>
          <p>+1 (555) 123-4567</p>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} Well Mart. All rights reserved.</div>
    </footer>
  );
}
