import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import { useCart } from "../services/CartContext";
import { useAuth } from "../services/AuthContext";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const { addToCart, addToWishlist } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    API.get(`/products/${id}`).then((r) => setProduct(r.data));
  }, [id]);

  if (!product) return <div className="container"><p>Loading...</p></div>;

  const guard = (fn) => () => user ? fn() : navigate("/login");

  return (
    <div className="container">
      <div className="product-detail">
        <div className="pd-image"><img src={product.image} alt={product.name} /></div>
        <div className="pd-info">
          <span className="product-cat">{product.category}</span>
          <h1>{product.name}</h1>
          <div className="pd-price">${product.price.toFixed(2)}</div>
          <p className="pd-desc">{product.description}</p>
          <p className="pd-stock">{product.stock > 0 ? `In stock (${product.stock})` : "Out of stock"}</p>
          <div className="pd-actions">
            <div className="qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>-</button>
              <span>{qty}</span>
              <button onClick={() => setQty(qty + 1)}>+</button>
            </div>
            <button className="btn-primary" onClick={guard(() => addToCart(product.id, qty))}>Add to Cart</button>
            <button className="btn-secondary" onClick={guard(() => addToWishlist(product.id))}>♡ Wishlist</button>
          </div>
        </div>
      </div>
    </div>
  );
}
