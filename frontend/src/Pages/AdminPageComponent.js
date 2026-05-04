import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { T, familyColor } from "../tokens";
 
// ─── Icons ─────────────────────────────────────────────────────────────
const ArrowLeft = () => (
  <svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const SearchIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
    <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const TrashIcon = () => (
  <svg width={16} height={16} viewBox="0 0 24 24" fill="none">
    <path d="M4 7h16M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M6 7l1 13a2 2 0 002 2h6a2 2 0 002-2l1-13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const PlusIcon = () => (
  <svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);
const ChevronDown = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none">
    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
 
export default function AdminPageComponent() {
  const [butterflies, setButterflies] = useState([]);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [activeFamily, setActiveFamily] = useState("All");
  const [expandedId, setExpandedId] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const PREVIEW_COUNT = 5;
  const [form, setForm] = useState({
    commonName: "",
    scientificName: "",
    commonFamilyName: "",
    scientificFamilyName: "",
    commonSubfamilyName: "",
    scientificSubfamilyName: "",
    description: "",
    states: "",
  });
 
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = user?.userId;
 
  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user?.admin) fetchButterflies();
  }, []);
 
  const fetchButterflies = async () => {
    try {
      const res = await fetch("/api/butterflies");
      const data = await res.json();
      setButterflies(data);
    } catch (err) {
      console.error(err);
      alert("Failed to load butterflies");
    }
  };
 
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
 
  const addButterfly = async () => {
    try {
      const res = await fetch(`api/butterflies?adminUserId=${userId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          states: form.states.split(",").map((s) => s.trim()).filter(Boolean),
        }),
      });
      if (!res.ok) throw new Error("Not authorized or invalid data");
      alert("Butterfly added!");
      setForm({
        commonName: "",
        scientificName: "",
        commonFamilyName: "",
        scientificFamilyName: "",
        commonSubfamilyName: "",
        scientificSubfamilyName: "",
        description: "",
        states: "",
      });
      setShowAdd(false);
      fetchButterflies();
    } catch (err) {
      console.error(err);
      alert("Error adding butterfly");
    }
  };
 
  const deleteButterfly = async (id) => {
    try {
      const res = await fetch(`api/butterflies/${id}?adminUserId=${userId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      fetchButterflies();
    } catch (err) {
      console.error(err);
      alert("Error deleting butterfly");
    }
  };
 
  if (!user?.admin) {
    return (
      <div className="lep-page">
        <div className="lep-page-inner" style={{ padding: "80px 20px" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: T.fontDisplay, fontSize: 20, fontWeight: 600, color: T.rust }}>Access Denied</div>
            <div style={{ fontFamily: T.font, fontSize: 15, color: T.ink2, marginTop: 8 }}>This area is for admins only.</div>
            <button onClick={() => navigate("/menu")} style={{
              marginTop: 24, height: 48, padding: "0 24px", border: "none",
              background: T.forest, color: "#fff", borderRadius: T.r.md,
              fontFamily: T.font, fontSize: 16, fontWeight: 600, cursor: "pointer",
            }}>Back to menu</button>
          </div>
        </div>
      </div>
    );
  }
 
  // Filtering
  const families = ["All", ...Array.from(new Set(butterflies.map(b => b.commonFamilyName || b.family).filter(Boolean)))];
  const visible = butterflies.filter(b =>
    !search ||
    b.commonName?.toLowerCase().includes(search.toLowerCase()) ||
    b.scientificName?.toLowerCase().includes(search.toLowerCase())
  );
  const filtered = activeFamily === "All" ? visible : visible.filter(b => (b.commonFamilyName || b.family) === activeFamily);
 
  const handleSearch = (val) => { setSearch(val); setShowAll(false); };
  const handleFamily = (fam) => { setActiveFamily(fam); setShowAll(false); };
 
  const inputStyle = {
    width: "100%", height: 54, padding: "0 16px",
    background: T.card, border: `1px solid ${T.line}`, borderRadius: T.r.md,
    fontFamily: T.font, fontSize: 16, color: T.ink, outline: "none",
    letterSpacing: "-0.01em", marginBottom: 10, boxSizing: "border-box",
  };
  const labelStyle = {
    fontFamily: T.font, fontSize: 12, fontWeight: 600, color: T.ink2,
    letterSpacing: "0.04em", textTransform: "uppercase", marginBottom: 4, display: "block",
  };
  const sectionStyle = { marginBottom: 14 };
 
  return (
    <div className="lep-page">
      <div className="lep-page-inner">
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", padding: "54px 16px 12px", gap: 8, background: T.bg, position: "sticky", top: 0, zIndex: 10 }}>
          <button onClick={() => navigate("/menu")} style={{ width: 40, height: 40, border: "none", background: "transparent", borderRadius: T.r.pill, display: "flex", alignItems: "center", justifyContent: "center", color: T.ink, cursor: "pointer" }}>
            <ArrowLeft />
          </button>
          <div style={{ flex: 1, textAlign: "center" }}>
            <div style={{ fontFamily: T.fontDisplay, fontSize: 17, fontWeight: 600, color: T.ink, letterSpacing: "-0.01em" }}>Species library</div>
            <div style={{ fontFamily: T.font, fontSize: 12, color: T.ink2, marginTop: 1 }}>Admin</div>
          </div>
          <button onClick={() => navigate("/analytics")} style={{ height: 40, padding: "0 14px", borderRadius: T.r.md, border: `1px solid ${T.line}`, background: T.forest, color: "#fff", cursor: "pointer", fontFamily: T.font, fontSize: 13, fontWeight: 600, marginRight: 8 }}>
            📊 Analytics
          </button>
          <button onClick={() => setShowAdd(s => !s)} style={{ width: 40, height: 40, border: "none", background: "transparent", borderRadius: T.r.pill, display: "flex", alignItems: "center", justifyContent: "center", color: T.ink, cursor: "pointer" }}>
            <PlusIcon />
          </button>
        </div>
 
        <div style={{ padding: "0 20px", paddingBottom: 48 }}>
          {/* Add form */}
          {showAdd && (
            <div style={{ background: T.card, borderRadius: T.r.lg, border: `1px solid ${T.line}`, padding: 16, marginBottom: 16 }}>
              <div style={{ fontFamily: T.font, fontSize: 14, fontWeight: 600, color: T.ink, marginBottom: 14, letterSpacing: "0.01em" }}>Add species</div>
 
              <div style={sectionStyle}>
                <label style={labelStyle}>Species</label>
                <input style={inputStyle} placeholder="Common name" name="commonName" value={form.commonName} onChange={handleChange} />
                <input style={inputStyle} placeholder="Scientific name" name="scientificName" value={form.scientificName} onChange={handleChange} />
              </div>
 
              <div style={sectionStyle}>
                <label style={labelStyle}>Family</label>
                <input style={inputStyle} placeholder="Common family name" name="commonFamilyName" value={form.commonFamilyName} onChange={handleChange} />
                <input style={inputStyle} placeholder="Scientific family name" name="scientificFamilyName" value={form.scientificFamilyName} onChange={handleChange} />
              </div>
 
              <div style={sectionStyle}>
                <label style={labelStyle}>Subfamily</label>
                <input style={inputStyle} placeholder="Common subfamily name" name="commonSubfamilyName" value={form.commonSubfamilyName} onChange={handleChange} />
                <input style={inputStyle} placeholder="Scientific subfamily name" name="scientificSubfamilyName" value={form.scientificSubfamilyName} onChange={handleChange} />
              </div>
 
              <div style={sectionStyle}>
                <label style={labelStyle}>States</label>
                <input style={inputStyle} placeholder="e.g. IA, IL, TX" name="states" value={form.states} onChange={handleChange} />
              </div>
 
              <div style={sectionStyle}>
                <label style={labelStyle}>Description</label>
                <textarea
                  placeholder="Optional description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  style={{ ...inputStyle, height: "auto", padding: 16, resize: "vertical" }}
                />
              </div>
 
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setShowAdd(false)} style={{
                  flex: 1, height: 48, border: `1px solid ${T.lineStrong}`, background: T.card, color: T.ink,
                  borderRadius: T.r.md, fontFamily: T.font, fontSize: 16, fontWeight: 600, cursor: "pointer",
                }}>Cancel</button>
                <button onClick={addButterfly} style={{
                  flex: 2, height: 48, border: "none", background: T.forest, color: "#fff",
                  borderRadius: T.r.md, fontFamily: T.font, fontSize: 16, fontWeight: 600, cursor: "pointer",
                }}>Add butterfly</button>
              </div>
            </div>
          )}
 
          {/* Search */}
          <div style={{ display: "flex", alignItems: "center", background: T.card, borderRadius: T.r.md, border: `1px solid ${T.line}`, height: 54, paddingLeft: 14, marginBottom: 14 }}>
            <span style={{ color: T.ink3, display: "flex", marginRight: 10 }}><SearchIcon /></span>
            <input
              type="text"
              value={search}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Search species, family…"
              style={{ flex: 1, height: "100%", border: "none", outline: "none", background: "transparent", fontFamily: T.font, fontSize: 17, color: T.ink, padding: "0 16px 0 0", letterSpacing: "-0.01em", minWidth: 0 }}
            />
          </div>
 
          {/* Family chips */}
          <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, marginBottom: 18 }}>
            {families.slice(0, 6).map(fam => (
              <button key={fam} onClick={() => handleFamily(fam)} style={{
                flexShrink: 0, padding: "8px 14px", borderRadius: 9999,
                background: activeFamily === fam ? T.ink : T.card,
                color: activeFamily === fam ? "#fff" : T.ink,
                fontFamily: T.font, fontSize: 13, fontWeight: 500,
                border: `1px solid ${activeFamily === fam ? T.ink : T.line}`,
                cursor: "pointer",
              }}>{fam}</button>
            ))}
          </div>
 
          {/* Species list */}
          <div style={{ background: T.card, borderRadius: T.r.lg, border: `1px solid ${T.line}`, overflow: "hidden" }}>
            {filtered.length === 0 && (
              <div style={{ padding: 24, textAlign: "center", fontFamily: T.font, fontSize: 14, color: T.ink2 }}>
                No species found.
              </div>
            )}
            {(showAll ? filtered : filtered.slice(0, PREVIEW_COUNT)).map((b, i) => (
              <div key={b.id}>
                {/* Row */}
                <div
                  onClick={() => setExpandedId(expandedId === b.id ? null : b.id)}
                  style={{
                    display: "flex", alignItems: "center", padding: "14px 14px",
                    borderTop: i === 0 ? "none" : `1px solid ${T.line}`, gap: 12, cursor: "pointer",
                  }}
                >
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                    background: familyColor(b.commonFamilyName || b.family || ""),
                    opacity: 0.9,
                  }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: T.font, fontSize: 15, fontWeight: 600, color: T.ink, letterSpacing: "-0.01em" }}>{b.commonName}</div>
                    <div style={{ fontFamily: T.fontSerif, fontStyle: "italic", fontSize: 13, color: T.ink2, marginTop: 1 }}>{b.scientificName}</div>
                  </div>
                  <span style={{ color: T.ink3, display: "flex", transform: expandedId === b.id ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>
                    <ChevronDown />
                  </span>
                  <button
                    onClick={e => { e.stopPropagation(); deleteButterfly(b.id); }}
                    style={{
                      width: 36, height: 36, borderRadius: 10, border: `1px solid ${T.line}`,
                      background: "transparent", color: T.rust, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  ><TrashIcon /></button>
                </div>
 
                {/* Expanded detail */}
                {expandedId === b.id && (
                  <div style={{ padding: "0 16px 16px 66px", borderTop: `1px solid ${T.line}`, background: T.bg }}>
                    {(b.commonFamilyName || b.scientificFamilyName) && (
                      <div style={{ marginTop: 10 }}>
                        <span style={{ fontFamily: T.font, fontSize: 12, fontWeight: 600, color: T.ink2, textTransform: "uppercase", letterSpacing: "0.04em" }}>Family</span>
                        <div style={{ fontFamily: T.font, fontSize: 14, color: T.ink, marginTop: 2 }}>
                          {b.commonFamilyName}{b.scientificFamilyName && <span style={{ fontStyle: "italic", color: T.ink2 }}> · {b.scientificFamilyName}</span>}
                        </div>
                      </div>
                    )}
                    {(b.commonSubfamilyName || b.scientificSubfamilyName) && (
                      <div style={{ marginTop: 8 }}>
                        <span style={{ fontFamily: T.font, fontSize: 12, fontWeight: 600, color: T.ink2, textTransform: "uppercase", letterSpacing: "0.04em" }}>Subfamily</span>
                        <div style={{ fontFamily: T.font, fontSize: 14, color: T.ink, marginTop: 2 }}>
                          {b.commonSubfamilyName}{b.scientificSubfamilyName && <span style={{ fontStyle: "italic", color: T.ink2 }}> · {b.scientificSubfamilyName}</span>}
                        </div>
                      </div>
                    )}
                    {b.states?.length > 0 && (
                      <div style={{ marginTop: 8 }}>
                        <span style={{ fontFamily: T.font, fontSize: 12, fontWeight: 600, color: T.ink2, textTransform: "uppercase", letterSpacing: "0.04em" }}>States</span>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                          {b.states.map(s => (
                            <span key={s} style={{
                              padding: "3px 8px", borderRadius: 6, background: T.line,
                              fontFamily: T.font, fontSize: 12, color: T.ink, fontWeight: 500,
                            }}>{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {b.description && (
                      <div style={{ marginTop: 8 }}>
                        <span style={{ fontFamily: T.font, fontSize: 12, fontWeight: 600, color: T.ink2, textTransform: "uppercase", letterSpacing: "0.04em" }}>Description</span>
                        <div style={{ fontFamily: T.font, fontSize: 14, color: T.ink2, marginTop: 2, lineHeight: 1.5 }}>{b.description}</div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
 
          {filtered.length > PREVIEW_COUNT && (
            <button
              onClick={() => setShowAll(s => !s)}
              style={{
                width: "100%", marginTop: 10, height: 48,
                background: T.card, border: `1px solid ${T.line}`,
                borderRadius: T.r.md, cursor: "pointer",
                fontFamily: T.font, fontSize: 14, fontWeight: 600, color: T.ink,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              }}
            >
              <span style={{ display: "flex", transform: showAll ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>
                <ChevronDown />
              </span>
              {showAll ? "Show less" : `Show all ${filtered.length} species`}
            </button>
          )}
 
          <div style={{ marginTop: 12, fontFamily: T.font, fontSize: 12, color: T.ink3, textAlign: "center" }}>
            {butterflies.length} species in library
          </div>
        </div>
      </div>
    </div>
  );
}