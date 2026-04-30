import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminPageComponent() {
  const [butterflies, setButterflies] = useState([]);
  const [filteredButterflies, setFilteredButterflies] = useState([]);
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false);

  const [form, setForm] = useState({
    commonName: "",
    scientificName: "",
    description: "",
    commonFamilyName: "",
    scientificFamilyName: "",
    commonSubfamilyName: "",
    scientificSubfamilyName: "",
    states: "",
  });

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
  const userId = user?.userId;

  useEffect(() => {
    console.log("AdminPageComponent mounted, user:", user);
    if (!user) {
      navigate("/login");
      return;
    }
    if (user?.admin) {
      fetchButterflies();
    }
  }, []);

  const fetchButterflies = async () => {
    try {
      const res = await fetch(
        "/api/butterflies"
      );
      const data = await res.json();
      setButterflies(data);
      setFilteredButterflies(data);
    } catch (err) {
      console.error(err);
      alert("Failed to load butterflies");
    }
  };

  useEffect(() => {
    const filtered = butterflies.filter((b) =>
  `${b.commonName} ${b.scientificName}`
    .toLowerCase()
    .includes(search.toLowerCase())
);
    setFilteredButterflies(filtered);
  }, [search, butterflies]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addButterfly = async () => {
    try {
      const res = await fetch(
        `api/butterflies?adminUserId=${userId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...form,
            states: form.states.split(",").map((s) => s.trim()),
          }),
        }
      );

      if (!res.ok) throw new Error("Error");

      alert("Butterfly added!");
      fetchButterflies();

      setForm({
        commonName: "",
        scientificName: "",
        description: "",
        commonFamilyName: "",
        scientificFamilyName: "",
        commonSubfamilyName: "",
        scientificSubfamilyName: "",
        states: "",
      });

    } catch (err) {
      console.error(err);
      alert("Error adding butterfly");
    }
  };

  const deleteButterfly = async (id) => {
    try {
      const res = await fetch(
        `api/butterflies/${id}?adminUserId=${userId}`,
        { method: "DELETE" }
      );

      if (!res.ok) throw new Error("Delete failed");

      fetchButterflies();
    } catch (err) {
      console.error(err);
      alert("Error deleting butterfly");
    }
  };

  const ButterflyItem = ({ b, deleteButterfly }) => (
  <div className="border p-2 mb-2">
    <strong>{b.commonName}</strong> ({b.scientificName})

    <div><b>Family:</b> {b.commonFamilyName} ({b.scientificFamilyName})</div>
    <div><b>Subfamily:</b> {b.commonSubfamilyName} ({b.scientificSubfamilyName})</div>
    <div><b>Description:</b> {b.description}</div>
    <div><b>States:</b> {b.states?.join(", ")}</div>

    <button
      className="btn btn-danger btn-sm mt-2"
      onClick={() => deleteButterfly(b.id)}
    >
      Delete
    </button>
  </div>
);

if (!user?.admin) {
    return (
      <div className="container mt-5">
        <h3 className="text-danger">Access Denied (Admin Only)</h3>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Admin Butterfly Manager</h2>
        <button className="btn btn-info" onClick={() => navigate("/analytics")}>
          📊 View Analytics
        </button>
      </div>
        
      <div className="card p-3 mb-4">
        <h5>Add Butterfly</h5>

        <input className="form-control mb-2" placeholder="Common Name" name="commonName" value={form.commonName} onChange={handleChange} />
        <input className="form-control mb-2" placeholder="Scientific Name" name="scientificName" value={form.scientificName} onChange={handleChange} />

        <input className="form-control mb-2" placeholder="Common Family Name" name="commonFamilyName" value={form.commonFamilyName} onChange={handleChange} />
        <input className="form-control mb-2" placeholder="Scientific Family Name" name="scientificFamilyName" value={form.scientificFamilyName} onChange={handleChange} />

        <input className="form-control mb-2" placeholder="Common Subfamily Name" name="commonSubfamilyName" value={form.commonSubfamilyName} onChange={handleChange} />
        <input className="form-control mb-2" placeholder="Scientific Subfamily Name" name="scientificSubfamilyName" value={form.scientificSubfamilyName} onChange={handleChange} />

        <textarea className="form-control mb-2" placeholder="Description" name="description" value={form.description} onChange={handleChange} />

        <input className="form-control mb-2" placeholder="States (comma separated, e.g. IA, IL, TX)" name="states" value={form.states} onChange={handleChange} />

        <button className="btn btn-success" onClick={addButterfly}>
          Add Butterfly
        </button>
      </div>

      <div className="card p-3">
  <h5>Butterfly Search</h5>

  {/* 🔍 SEARCH */}
  <input
    className="form-control mb-3"
    placeholder="Search by common or scientific name..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
  />

  {/* 📂 TOGGLE BUTTON */}
  <button
    className="btn btn-secondary mb-3"
    onClick={() => setShowAll(!showAll)}
  >
    {showAll ? "Hide All Butterflies" : "Show All Butterflies"}
  </button>

  {/* 🔍 SEARCH RESULTS */}
  {search && (
    <>
      <h6>Search Results ({filteredButterflies.length})</h6>

      {filteredButterflies.length === 0 && <p>No matches found.</p>}

      {filteredButterflies.map((b) => (
        <ButterflyItem key={b.id} b={b} deleteButterfly={deleteButterfly} />
      ))}
    </>
  )}

  {showAll && !search && (
    <>
      <h6>All Butterflies ({butterflies.length})</h6>

      {butterflies.map((b) => (
        <ButterflyItem key={b.id} b={b} deleteButterfly={deleteButterfly} />
      ))}
    </>
  )}
</div>
    </div>
  );
}