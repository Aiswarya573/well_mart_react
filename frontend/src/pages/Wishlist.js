import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../services/CartContext";
import { useAuth } from "../services/AuthContext";

export default function Wishlist() {
  const { wishlist, refreshWishlist, removeWishlist, addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate("/login");
    else refreshWishlist();
  }, [user, navigate, refreshWishlist]);

  if (!wishlist.length) return (
    <div className="container empty-state">
      <h2>Your wishlist is empty</h2>
      <Link to="/products" className="btn-primary">Discover Products</Link>
    </div>
  );

  return (
    <div className="container">
      <h1 className="page-title">My Wishlist</h1>
      <div className="product-grid">
        {wishlist.map((w) => (
          <div className="product-card" key={w.id}>
            <Link to={`/products/${w.product.id}`} className="product-image-wrap">
              <img src={w.product.image} alt={w.product.name} />
            </Link>
            <div className="product-info">
              <Link to={`/products/${w.product.id}`} className="product-name">{w.product.name}</Link>
              <div className="product-bottom">
                <span className="product-price">${w.product.price.toFixed(2)}</span>
                <div className="product-actions">
                  <button className="icon-btn" onClick={() => removeWishlist(w.id)}>×</button>
                  <button className="btn-primary-sm" onClick={() => addToCart(w.product.id)}>Add to Cart</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
