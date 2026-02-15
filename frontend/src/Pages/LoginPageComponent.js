import { useState } from "react";

export default function LoginPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (mode === "login") {
      console.log("LOGIN", {
        username: form.username,
        password: form.password,
      });
      // TODO: call backend login endpoint
    } else {
      console.log("SIGNUP", form);
      // TODO: call backend signup endpoint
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
      </div>
    </div>
  </div>
);
}