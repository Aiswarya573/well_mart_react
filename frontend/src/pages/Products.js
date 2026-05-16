import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import API from "../services/api";
import ProductCard from "../components/ProductCard";

export default function Products() {
  const [params] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/categories").then((r) => setCategories(r.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const q = new URLSearchParams();
    if (params.get("q")) q.set("q", params.get("q"));
    if (params.get("category")) q.set("category", params.get("category"));
    if (params.get("featured")) q.set("featured", "1");
    API.get(`/products?${q.toString()}`).then((r) => {
      setProducts(r.data);
      setLoading(false);
    });
  }, [params]);

  return (
    <div className="container">
      <div className="page-header">
        <h1>Shop All Products</h1>
        <p>{products.length} items</p>
      </div>
      <div className="filter-chips">
        <a href="/products" className={!params.get("category") ? "chip active" : "chip"}>All</a>
        {categories.map((c) => (
          <a key={c.id} href={`/products?category=${c.id}`} className={String(params.get("category")) === String(c.id) ? "chip active" : "chip"}>{c.name}</a>
        ))}
      </div>
      {loading ? <p>Loading...</p> : (
        <div className="product-grid">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
