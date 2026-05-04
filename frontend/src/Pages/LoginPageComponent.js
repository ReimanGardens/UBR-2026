import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { T } from "../tokens";

function ButterflyMark({ size = 40, color = '#F5F1E8' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <path
        d="M20 8c-3-4-9-5-12-2s-2 9 1 11c2 1 5 1 7 0 0 3 1 6 4 8 3-2 4-5 4-8 2 1 5 1 7 0 3-2 4-8 1-11s-9-2-12 2z"
        fill={color} opacity="0.95"
      />
      <path d="M20 8v22" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
    </svg>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "", firstName: "", lastName: "" });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (mode === "login") {
        const res = await fetch("api/users/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: form.username, password: form.password }),
        });
        const data = await res.json();
        if (!res.ok) { alert(data.message || "Login failed"); return; }
        alert("Welcome " + data.firstName);
        localStorage.setItem("user", JSON.stringify(data));
        navigate("/menu");
      } else {
        const res = await fetch("api/users/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: form.username, password: form.password, email: form.email, firstName: form.firstName, lastName: form.lastName }),
        });
        const data = await res.json();
        if (!res.ok) { alert(data.message || "Signup failed"); return; }
        alert("Signup successful! You can login now.");
        setMode("login");
      }
    } catch (err) {
      console.error(err);
      alert("Server error");
    }
  };

  const field = (label, name, type = "text", placeholder = "") => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontFamily: T.font, fontSize: 14, fontWeight: 600, color: T.ink, marginBottom: 8, letterSpacing: '0.01em' }}>
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={form[name]}
        onChange={handleChange}
        placeholder={placeholder}
        style={{
          width: '100%', height: 54, padding: '0 16px',
          background: T.card, border: `1px solid ${T.line}`, borderRadius: T.r.md,
          fontFamily: T.font, fontSize: 17, color: T.ink, outline: 'none',
          letterSpacing: '-0.01em',
        }}
      />
    </div>
  );

  return (
    <div className="lep-page">
      <div className="lep-page-inner" style={{ padding: '0 24px 48px' }}>
        {/* Logo */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, marginTop: 80, marginBottom: 48 }}>
          <div style={{
            width: 72, height: 72, borderRadius: 22, background: T.forest,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(45,80,22,0.25)',
          }}>
            <ButterflyMark size={40} color="#F5F1E8" />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: T.fontSerif, fontSize: 32, fontWeight: 500, color: T.ink, letterSpacing: '-0.02em' }}>Lepidoptera</div>
            <div style={{ fontFamily: T.font, fontSize: 13, color: T.ink2, marginTop: 2, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Field Survey</div>
          </div>
        </div>

        {/* Mode toggle */}
        <div style={{ display: 'flex', background: T.bgDeep, borderRadius: 9999, padding: 4, gap: 4, marginBottom: 32 }}>
          {[['login', 'Sign in'], ['signup', 'Create account']].map(([v, l]) => (
            <button key={v} onClick={() => setMode(v)} style={{
              flex: 1, height: 40, border: 'none',
              background: mode === v ? T.card : 'transparent',
              color: mode === v ? T.ink : T.ink2,
              fontFamily: T.font, fontSize: 14, fontWeight: 600,
              borderRadius: 9999, cursor: 'pointer',
              boxShadow: mode === v ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
            }}>{l}</button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {field('First name', 'firstName', 'text', 'Jane')}
              {field('Last name', 'lastName', 'text', 'Doe')}
            </div>
          )}
          {mode === 'signup' && field('Email', 'email', 'email', 'jane@example.com')}
          {field('Username', 'username')}
          {field('Password', 'password', 'password')}

          <button type="submit" style={{
            width: '100%', height: 56, marginTop: 8,
            background: T.forest, color: '#fff', border: 'none',
            borderRadius: T.r.md, fontFamily: T.font, fontSize: 17, fontWeight: 600,
            letterSpacing: '-0.01em', cursor: 'pointer',
            boxShadow: '0 1px 0 rgba(0,0,0,0.04), 0 4px 14px rgba(45,80,22,0.18)',
          }}>
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <button onClick={() => navigate("/menu")} style={{
            background: 'none', border: 'none', color: T.ink2,
            fontFamily: T.font, fontSize: 14, cursor: 'pointer', padding: 12,
          }}>
            Continue as guest →
          </button>
        </div>
      </div>
    </div>
  );
}
