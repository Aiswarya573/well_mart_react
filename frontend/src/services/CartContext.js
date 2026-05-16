import React, { createContext, useContext, useState, useCallback } from "react";
import API from "./api";
import { useAuth } from "./AuthContext";

const CartContext = createContext();

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  const refreshCart = useCallback(async () => {
    if (!user) return setCart([]);
    const { data } = await API.get("/cart");
    setCart(data);
  }, [user]);

  const refreshWishlist = useCallback(async () => {
    if (!user) return setWishlist([]);
    const { data } = await API.get("/wishlist");
    setWishlist(data);
  }, [user]);

  const addToCart = async (product_id, quantity = 1) => {
    await API.post("/cart", { product_id, quantity });
    await refreshCart();
  };

  const updateCart = async (id, quantity) => {
    await API.put(`/cart/${id}`, { quantity });
    await refreshCart();
  };

  const removeCart = async (id) => {
    await API.delete(`/cart/${id}`);
    await refreshCart();
  };

  const addToWishlist = async (product_id) => {
    await API.post("/wishlist", { product_id });
    await refreshWishlist();
  };

  const removeWishlist = async (id) => {
    await API.delete(`/wishlist/${id}`);
    await refreshWishlist();
  };

  return (
    <CartContext.Provider
      value={{
        cart, wishlist, refreshCart, refreshWishlist,
        addToCart, updateCart, removeCart, addToWishlist, removeWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
