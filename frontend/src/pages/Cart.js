import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../services/CartContext";
import { useAuth } from "../services/AuthContext";

export default function Cart() {
  const { cart, refreshCart, updateCart, removeCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate("/login");
    else refreshCart();
  }, [user, navigate, refreshCart]);

  const total = cart.reduce((s, i) => s + i.product.price * i.quantity, 0);

  if (!cart.length) return (
    <div className="container empty-state">
      <h2>Your cart is empty</h2>
      <Link to="/products" className="btn-primary">Browse Products</Link>
    </div>
  );

  return (
    <div className="container">
      <h1 className="page-title">Shopping Cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {cart.map((item) => (
            <div className="cart-item" key={item.id}>
              <img src={item.product.image} alt={item.product.name} />
              <div className="ci-info">
                <h3>{item.product.name}</h3>
                <p>${item.product.price.toFixed(2)}</p>
              </div>
              <div className="qty">
                <button onClick={() => updateCart(item.id, Math.max(1, item.quantity - 1))}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateCart(item.id, item.quantity + 1)}>+</button>
              </div>
              <div className="ci-total">${(item.product.price * item.quantity).toFixed(2)}</div>
              <button className="btn-remove" onClick={() => removeCart(item.id)}>×</button>
            </div>
          ))}
        </div>
        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="row"><span>Subtotal</span><span>${total.toFixed(2)}</span></div>
          <div className="row"><span>Shipping</span><span>{total > 50 ? "FREE" : "$5.00"}</span></div>
          <div className="row total"><span>Total</span><span>${(total + (total > 50 ? 0 : 5)).toFixed(2)}</span></div>
          <Link to="/checkout" className="btn-primary block">Checkout</Link>
        </div>
      </div>
    </div>
  );
}
