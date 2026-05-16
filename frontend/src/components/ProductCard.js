import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../services/CartContext";
import { useAuth } from "../services/AuthContext";
import { useNavigate } from "react-router-dom";

export default function ProductCard({ product }) {
  const { addToCart, addToWishlist } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handle = async (action) => {
    if (!user) return navigate("/login");
    await action();
  };

  return (
    <div className="product-card">
      <Link to={`/products/${product.id}`} className="product-image-wrap">
        <img src={product.image} alt={product.name} />
      </Link>
      <div className="product-info">
        <span className="product-cat">{product.category}</span>
        <Link to={`/products/${product.id}`} className="product-name">{product.name}</Link>
        <div className="product-bottom">
          <span className="product-price">${product.price.toFixed(2)}</span>
          <div className="product-actions">
            <button className="icon-btn" onClick={() => handle(() => addToWishlist(product.id))} title="Add to wishlist">♡</button>
            <button className="btn-primary-sm" onClick={() => handle(() => addToCart(product.id))}>Add</button>
          </div>
        </div>
      </div>
    </div>
  );
}
