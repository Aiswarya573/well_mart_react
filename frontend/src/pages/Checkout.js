import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { useCart } from "../services/CartContext";
import { useAuth } from "../services/AuthContext";

export default function Checkout() {
  const { cart, refreshCart } = useCart();
  const { user } = useAuth();
  const [address, setAddress] = useState("");
  const [placing, setPlacing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate("/login");
    else refreshCart();
  }, [user, navigate, refreshCart]);

  const total = cart.reduce((s, i) => s + i.product.price * i.quantity, 0);

  const placeOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    try {
      await API.post("/orders", { address });
      await refreshCart();
      alert("Order placed successfully!");
      navigate("/");
    } catch (err) {
      alert("Failed to place order");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="container">
      <h1 className="page-title">Checkout</h1>
      <div className="cart-layout">
        <form className="checkout-form" onSubmit={placeOrder}>
          <h3>Shipping Address</h3>
          <textarea required rows="4" placeholder="Street, City, ZIP, Country"
            value={address} onChange={(e) => setAddress(e.target.value)} />
          <h3>Payment</h3>
          <input placeholder="Card number" required />
          <div className="row-2">
            <input placeholder="MM/YY" required />
            <input placeholder="CVV" required />
          </div>
          <button className="btn-primary block" disabled={placing}>
            {placing ? "Placing..." : `Place Order - $${total.toFixed(2)}`}
          </button>
        </form>
        <div className="cart-summary">
          <h3>Items</h3>
          {cart.map((i) => (
            <div className="row" key={i.id}>
              <span>{i.product.name} × {i.quantity}</span>
              <span>${(i.product.price * i.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="row total"><span>Total</span><span>${total.toFixed(2)}</span></div>
        </div>
      </div>
    </div>
  );
}
