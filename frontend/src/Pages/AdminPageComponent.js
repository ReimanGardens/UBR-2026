import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminPageComponent() {
  const [butterflies, setButterflies] = useState([]);
  const [form, setForm] = useState({
    commonName: "",
    scientificName: "",
    family: "",
    description: "",
  });

  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user?.userId;

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.isAdmin) {
      fetchButterflies();
    }
  }, []);

  const fetchButterflies = async () => {
    try {
      const res = await fetch(
        "http://coms-4020-037.class.las.iastate.edu:8080/api/butterflies"
      );
      const data = await res.json();
      setButterflies(data);
    } catch (err) {
      console.error(err);
      alert("Failed to load butterflies");
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addButterfly = async () => {
    try {
      const res = await fetch(
        `http://coms-4020-037.class.las.iastate.edu:8080/api/butterflies?adminUserId=${userId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      if (!res.ok) {
        throw new Error("Not authorized or invalid data");
      }

      alert("Butterfly added!");

      setForm({
        commonName: "",
        scientificName: "",
        family: "",
        description: "",
      });

      fetchButterflies();
    } catch (err) {
      console.error(err);
      alert("Error adding butterfly");
    }
  };


  const deleteButterfly = async (id) => {
    try {
      const res = await fetch(
        `http://coms-4020-037.class.las.iastate.edu:8080/api/butterflies/${id}?adminUserId=${userId}`,
        {
          method: "DELETE",
        }
      );

      if (!res.ok) {
        throw new Error("Delete failed");
      }

      fetchButterflies();
    } catch (err) {
      console.error(err);
      alert("Error deleting butterfly");
    }
  };

  if (!user.isAdmin == 0) {
    return (
      <div className="container mt-5">
        <h3 className="text-danger">Access Denied (Admin Only)</h3>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Admin Butterfly Manager</h2>

      <div className="card p-3 mb-4">
        <h5>Add Butterfly</h5>

        <input
          className="form-control mb-2"
          placeholder="Common Name"
          name="commonName"
          value={form.commonName}
          onChange={handleChange}
        />

        <input
          className="form-control mb-2"
          placeholder="Scientific Name"
          name="scientificName"
          value={form.scientificName}
          onChange={handleChange}
        />

        <input
          className="form-control mb-2"
          placeholder="Family"
          name="family"
          value={form.family}
          onChange={handleChange}
        />

        <textarea
          className="form-control mb-2"
          placeholder="Description"
          name="description"
          value={form.description}
          onChange={handleChange}
        />

        <button className="btn btn-success" onClick={addButterfly}>
          Add Butterfly
        </button>
      </div>

      <div className="card p-3">
        <h5>All Butterflies</h5>

        {butterflies.length === 0 && <p>No butterflies found.</p>}

        {butterflies.map((b) => (
          <div
            key={b.id}
            className="d-flex justify-content-between align-items-center border p-2 mb-2"
          >
            <div>
              <strong>{b.commonName}</strong> ({b.scientificName})
              <div>{b.family}</div>
            </div>

            <button
              className="btn btn-danger btn-sm"
              onClick={() => deleteButterfly(b.id)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}