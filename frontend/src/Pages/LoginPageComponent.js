import { lazy, useState } from "react";
import {useNavigate} from "react-router-dom";

export default function LoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    firstName: "",
    lastName: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    if (mode === "login") {
      const res = await fetch("http://coms-4020-037.class.las.iastate.edu:8080/api/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: form.username,
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Login failed");
        return;
      }

      alert("Welcome " + data.firstName);

      
      localStorage.setItem("user", JSON.stringify(data));

      navigate("/menu");

    } else {
      const res = await fetch("http://coms-4020-037.class.las.iastate.edu:8080/api/users/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: form.username,
          password: form.password,
          email: form.email,
          firstName: form.username,
          lastName: "",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Signup failed");
        return;
      }

      alert("Signup successful! You can login now.");
      setMode("login");
    }
  } catch (err) {
    console.error(err);
    alert("Server error");
  }
};

  return (
  <div className="d-flex align-items-center justify-content-center vh-100 bg-light">
    <div className="card shadow" style={{ width: "400px" }}>
      <div className="card-body">
        <h3 className="text-center mb-3">
          {mode === "login" ? "Login" : "Sign Up"}
        </h3>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Username</label>
            <input
              type="text"
              name="username"
              className="form-control"
              value={form.username}
              onChange={handleChange}
            />
          </div>

            {mode === "signup" && (
          <>
            <div className="mb-3">
              <label className="form-label">First Name</label>
              <input
                type="text"
                name="firstName"
                className="form-control"
                value={form.firstName}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Last Name</label>
              <input
                type="text"
                name="lastName"
                className="form-control"
                value={form.lastName}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                name="email"
                className="form-control"
                value={form.email}
                onChange={handleChange}
              />
            </div>
          </>
        )}

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              value={form.password}
              onChange={handleChange}
            />
          </div>

          <button className="btn btn-primary w-100">
            {mode === "login" ? "Login" : "Create Account"}
          </button>
        </form>

        <div className="text-center mt-3">
          {mode === "login" ? (
            <span>
              Don't have an account?{" "}
              <button
                type="button"
                className="btn btn-link p-0"
                onClick={() => setMode("signup")}
              >
                Sign up
              </button>
            </span>
          ) : (
            <span>
              Already have an account?{" "}
              <button
                type="button"
                className="btn btn-link p-0"
                onClick={() => setMode("login")}
              >
                Login
              </button>
            </span>
          )}
        </div>
        // Dev shortcut to skip login
        <div className="text-center mt-2">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => navigate("/menu")}
            >
              Skip Login (Dev)
            </button>
        </div>
        // Remove later --- IGNORE ---
      </div>
    </div>
  </div>
);
}