import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../services/AuthContext";

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: "", price: "", stock: "", image: "", description: "", category_id: "", featured: false });

  useEffect(() => {
    if (!user) return navigate("/login");
    if (!user.is_admin) return navigate("/");
    load();
  }, [user, navigate]);

  const load = async () => {
    const [s, p, o, c] = await Promise.all([
      API.get("/admin/stats"), API.get("/products"),
      API.get("/admin/orders"), API.get("/categories"),
    ]);
    setStats(s.data); setProducts(p.data); setOrders(o.data); setCategories(c.data);
  };

  const create = async (e) => {
    e.preventDefault();
    await API.post("/products", { ...form, price: parseFloat(form.price), stock: parseInt(form.stock) || 0, category_id: parseInt(form.category_id) || null });
    setForm({ name: "", price: "", stock: "", image: "", description: "", category_id: "", featured: false });
    load();
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    await API.delete(`/products/${id}`);
    load();
  };

  return (
    <div className="container">
      <h1 className="page-title">Admin Dashboard</h1>
      {stats && (
        <div className="stats-grid">
          <div className="stat-card"><span>Users</span><strong>{stats.users}</strong></div>
          <div className="stat-card"><span>Products</span><strong>{stats.products}</strong></div>
          <div className="stat-card"><span>Orders</span><strong>{stats.orders}</strong></div>
          <div className="stat-card"><span>Revenue</span><strong>${stats.revenue.toFixed(2)}</strong></div>
        </div>
      )}

      <h2 className="section-title">Add Product</h2>
      <form className="admin-form" onSubmit={create}>
        <input placeholder="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Price" type="number" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        <input placeholder="Stock" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
        <input placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
        <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
          <option value="">Category</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <label><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured</label>
        <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="btn-primary">Add Product</button>
      </form>

      <h2 className="section-title">Products</h2>
      <table className="admin-table">
        <thead><tr><th>ID</th><th>Name</th><th>Price</th><th>Stock</th><th></th></tr></thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td><td>{p.name}</td><td>${p.price.toFixed(2)}</td><td>{p.stock}</td>
              <td><button className="btn-remove" onClick={() => remove(p.id)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="section-title">Recent Orders</h2>
      <table className="admin-table">
        <thead><tr><th>ID</th><th>User</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>{o.id}</td><td>{o.user_id}</td><td>${o.total.toFixed(2)}</td><td>{o.status}</td>
              <td>{new Date(o.created_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
