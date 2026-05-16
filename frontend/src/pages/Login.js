import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../services/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const u = await login(email, password);
      navigate(u.is_admin ? "/admin" : "/");
    } catch {
      setErr("Invalid email or password");
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h2>Welcome Back</h2>
        <p className="muted">Login to your Well Mart account</p>
        {err && <div className="error">{err}</div>}
        <input type="email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" placeholder="Password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn-primary block">Login</button>
        <p className="muted">Don't have an account? <Link to="/signup">Sign up</Link></p>
      </form>
    </div>
  );
}
