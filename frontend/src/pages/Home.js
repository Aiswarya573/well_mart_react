import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import ProductCard from "../components/ProductCard";

const slides = [
  { title: "Shop Smart, Live Well", subtitle: "Discover thousands of products at unbeatable prices.", img: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1600", cta: "Shop Now" },
  { title: "New Arrivals Every Week", subtitle: "Fresh styles, the latest tech, and more.", img: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1600", cta: "Explore" },
  { title: "Up to 50% Off Electronics", subtitle: "Limited-time deals you don't want to miss.", img: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1600", cta: "View Deals" },
];

export default function Home() {
  const [idx, setIdx] = useState(0);
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    API.get("/products?featured=1").then((r) => setFeatured(r.data));
    API.get("/categories").then((r) => setCategories(r.data));
  }, []);

  return (
    <div className="home">
      <section className="hero-slider">
        {slides.map((s, i) => (
          <div key={i} className={`slide ${i === idx ? "active" : ""}`} style={{ backgroundImage: `linear-gradient(135deg, rgba(0,0,0,.55), rgba(0,0,0,.25)), url(${s.img})` }}>
            <div className="slide-content">
              <h1 className="fade-up">{s.title}</h1>
              <p className="fade-up delay-1">{s.subtitle}</p>
              <Link to="/products" className="btn-primary fade-up delay-2">{s.cta}</Link>
            </div>
          </div>
        ))}
        <div className="slide-dots">
          {slides.map((_, i) => (
            <button key={i} className={i === idx ? "active" : ""} onClick={() => setIdx(i)} />
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Shop by Category</h2>
        <div className="category-grid">
          {categories.map((c) => (
            <Link to={`/products?category=${c.id}`} key={c.id} className="category-card">
              <img src={c.image} alt={c.name} />
              <div className="category-overlay"><span>{c.name}</span></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">Featured Products</h2>
        <div className="product-grid">
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="promo-banner">
        <div className="promo-content">
          <h2>Free Shipping on Orders Over $50</h2>
          <p>Fast, reliable delivery to your door.</p>
          <Link to="/products" className="btn-primary">Start Shopping</Link>
        </div>
      </section>
    </div>
  );
}
