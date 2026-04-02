import { useNavigate } from "react-router-dom";

export default function MainMenu() {
  const navigate = useNavigate();

  return (
    <div className="d-flex align-items-center justify-content-center vh-100 bg-light">
      <div className="card shadow" style={{ width: "420px" }}>
        <div className="card-body text-center p-4">
          <h2 className="mb-4">Main Menu</h2>

          <button
            className="btn btn-primary btn-lg w-100"
            onClick={() => navigate("/survey")}
          >
            Go to Survey
          </button>

          <button
            className="btn btn-primary btn-lg w-100"
            onClick={() => navigate("/settings")}
          >
            Settings
          </button>

          <button
            className="btn btn-primary btn-lg w-100"
            onClick={() => navigate("/admin")}
          >
            Admin Page
          </button>
        </div>
      </div>
    </div>
  );
}
