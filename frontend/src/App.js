import React, { useState, useEffect, useRef } from "react";

// ── 3D Floating Leaf Component ──────────────────────────────────────────────
function FloatingLeaves() {
  const leaves = ["🌿", "🍃", "🌱", "🍀", "🌾"];
  return (
    <div style={leafStyles.container}>
      {Array.from({ length: 12 }).map((_, i) => (
        <span
          key={i}
          style={{
            ...leafStyles.leaf,
            left: `${(i * 8.5) % 100}%`,
            animationDelay: `${i * 1.3}s`,
            animationDuration: `${8 + (i % 5) * 2}s`,
            fontSize: `${12 + (i % 4) * 6}px`,
            opacity: 0.15 + (i % 3) * 0.1,
          }}
        >
          {leaves[i % leaves.length]}
        </span>
      ))}
    </div>
  );
}

// ── 3D Rotating Globe/Earth ─────────────────────────────────────────────────
function AnimatedEarth() {
  return (
    <div style={earthStyles.wrapper}>
      <div style={earthStyles.orbit}>
        <div style={earthStyles.globe}>
          <div style={earthStyles.continent1} />
          <div style={earthStyles.continent2} />
          <div style={earthStyles.continent3} />
          <div style={earthStyles.shine} />
        </div>
        <div style={earthStyles.ring} />
      </div>
    </div>
  );
}

// ── Crop Icon Map ───────────────────────────────────────────────────────────
const cropIcons = {
  rice: "🌾", wheat: "🌾", maize: "🌽", corn: "🌽",
  cotton: "🌼", jute: "🌿", coffee: "☕", banana: "🍌",
  mango: "🥭", apple: "🍎", orange: "🍊", grapes: "🍇",
  pomegranate: "🍎", papaya: "🍑", coconut: "🥥",
  kidneybeans: "🫘", mungbean: "🫘", mothbeans: "🫘", lentil: "🫘",
  blackgram: "🫘", pigeonpeas: "🫘", chickpea: "🫘",
  watermelon: "🍉", muskmelon: "🍈",
};
const getCropIcon = (name) =>
  cropIcons[name?.toLowerCase()] || "🌱";

// ── Score Ring ──────────────────────────────────────────────────────────────
function ScoreRing({ score }) {
  const pct = Math.round(score * 100);
  const r = 36, circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  const color = pct >= 80 ? "#4caf50" : pct >= 50 ? "#ff9800" : "#f44336";
  return (
    <div style={ringStyles.wrap}>
      <svg width="90" height="90" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="45" cy="45" r={r} fill="none" stroke="#e8f5e9" strokeWidth="7" />
        <circle
          cx="45" cy="45" r={r} fill="none" stroke={color} strokeWidth="7"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1s ease" }}
        />
      </svg>
      <span style={{ ...ringStyles.label, color }}>{pct}%</span>
    </div>
  );
}

// ── Risk Badge ──────────────────────────────────────────────────────────────
function RiskBadge({ risk }) {
  const map = {
    "Low Risk 🟢": { bg: "#e8f5e9", color: "#2e7d32", label: "Low Risk", dot: "#4caf50" },
    "Medium Risk 🟡": { bg: "#fff8e1", color: "#e65100", label: "Medium Risk", dot: "#ff9800" },
    "High Risk 🔴": { bg: "#ffebee", color: "#b71c1c", label: "High Risk", dot: "#f44336" },
  };
  const s = map[risk] || map["Medium Risk 🟡"];
  return (
    <span style={{ background: s.bg, color: s.color, borderRadius: 20, padding: "4px 14px", fontWeight: 600, fontSize: 13, display: "inline-flex", alignItems: "center", gap: 6 }}>
      <span style={{ width: 8, height: 8, borderRadius: "50%", background: s.dot, display: "inline-block" }} />
      {s.label}
    </span>
  );
}

// ── Main App ────────────────────────────────────────────────────────────────
function App() {
  const [formData, setFormData] = useState({
    N: "", P: "", K: "", temperature: "", humidity: "", ph: "", rainfall: "", soilType: ""
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [activeTab, setActiveTab] = useState("form");
  const resultRef = useRef(null);

  // Crop requirements / compatibility (unchanged logic)
  const cropRequirements = {
    rice: { temp: [20, 30], rainfall: [150, 300], ph: [5.5, 7] },
    wheat: { temp: [10, 25], rainfall: [50, 100], ph: [6, 7.5] },
    maize: { temp: [18, 27], rainfall: [50, 150], ph: [5.5, 7.5] },
    kidneybeans: { temp: [15, 30], rainfall: [60, 150], ph: [6, 7.5] },
    mothbeans: { temp: [25, 35], rainfall: [30, 60], ph: [6, 7.5] },
    cotton: { temp: [20, 35], rainfall: [50, 100], ph: [5.5, 8] },
    jute: { temp: [24, 35], rainfall: [150, 300], ph: [6, 7.5] },
    coffee: { temp: [18, 30], rainfall: [150, 250], ph: [5.5, 6.5] }
  };
  const cropGroups = {
    cereals: ["rice", "wheat", "maize"],
    pulses: ["kidneybeans", "mothbeans", "mungbean", "lentil"],
    cash: ["cotton", "jute", "coffee"],
    fruits: ["apple", "banana", "mango"]
  };
  const soilCompatibility = {
    rice: ["clay", "loamy"], wheat: ["loamy"], cotton: ["sandy", "loamy"],
    kidneybeans: ["loamy"], mothbeans: ["sandy"], coffee: ["loamy"], jute: ["clay", "loamy"]
  };

  const getExplanation = (data, crop) => {
    const cropData = cropRequirements[crop?.toLowerCase()];
    if (!cropData) return ["General environmental conditions support this crop"];
    const reasons = [];
    if (Number(data.temperature) >= cropData.temp[0] && Number(data.temperature) <= cropData.temp[1])
      reasons.push("Temperature is within optimal range");
    if (Number(data.rainfall) >= cropData.rainfall[0] && Number(data.rainfall) <= cropData.rainfall[1])
      reasons.push("Rainfall level is suitable");
    if (Number(data.ph) >= cropData.ph[0] && Number(data.ph) <= cropData.ph[1])
      reasons.push("Soil pH is optimal");
    if (data.soilType && soilCompatibility[crop?.toLowerCase()]?.includes(data.soilType))
      reasons.push("Soil type is perfectly suited");
    else if (data.soilType) reasons.push("Soil type may need minor adjustment");
    return reasons.length ? reasons : ["Conditions are moderately suitable"];
  };

  const getScore = (data, crop) => {
    const cropData = cropRequirements[crop?.toLowerCase()];
    if (!cropData) return 0;
    let s = 0;
    if (Number(data.temperature) >= cropData.temp[0] && Number(data.temperature) <= cropData.temp[1]) s += 0.3;
    if (Number(data.rainfall) >= cropData.rainfall[0] && Number(data.rainfall) <= cropData.rainfall[1]) s += 0.3;
    if (Number(data.ph) >= cropData.ph[0] && Number(data.ph) <= cropData.ph[1]) s += 0.2;
    if (data.soilType && soilCompatibility[crop?.toLowerCase()]?.includes(data.soilType)) s += 0.2;
    return s;
  };

  const getRiskLevel = (score) => {
    if (score >= 0.8) return "Low Risk 🟢";
    if (score >= 0.5) return "Medium Risk 🟡";
    return "High Risk 🔴";
  };

  const getAlternatives = (crop) => {
    const lc = crop?.toLowerCase();
    for (let g in cropGroups)
      if (cropGroups[g].includes(lc))
        return cropGroups[g].filter(c => c !== lc);
    return [];
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch("http://localhost:5001/history");
      const data = await res.json();
      setHistory(data);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchHistory(); }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setResult(null);
      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          N: Number(formData.N), P: Number(formData.P), K: Number(formData.K),
          temperature: Number(formData.temperature), humidity: Number(formData.humidity),
          ph: Number(formData.ph), rainfall: Number(formData.rainfall)
        })
      });
      const data = await response.json();
      const predictedCrop = data.crop || "Unknown";
      const score = getScore(formData, predictedCrop);

      await fetch("http://localhost:5001/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, crop: predictedCrop })
      }).catch(() => {});

      fetchHistory();
      setResult({
        crop: predictedCrop,
        reasons: getExplanation(formData, predictedCrop),
        alternatives: getAlternatives(predictedCrop),
        risk: getRiskLevel(score),
        score
      });
      setActiveTab("result");
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: "N", label: "Nitrogen (N)", icon: "⚗️", unit: "mg/kg" },
    { name: "P", label: "Phosphorus (P)", icon: "⚗️", unit: "mg/kg" },
    { name: "K", label: "Potassium (K)", icon: "⚗️", unit: "mg/kg" },
    { name: "temperature", label: "Temperature", icon: "🌡️", unit: "°C" },
    { name: "humidity", label: "Humidity", icon: "💧", unit: "%" },
    { name: "ph", label: "Soil pH", icon: "🧪", unit: "pH" },
    { name: "rainfall", label: "Rainfall", icon: "🌧️", unit: "mm" },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="app-bg">
        <FloatingLeaves />

        {/* ── Hero Header ── */}
        <header className="hero">
          <AnimatedEarth />
          <div className="hero-text">
            <div className="hero-badge">AI-Powered AgriTech</div>
            <h1 className="hero-title">CropSense</h1>
            <p className="hero-sub">Smart crop recommendations powered by soil & climate intelligence</p>
          </div>
        </header>

        {/* ── Stats Bar ── */}
        <div className="stats-bar">
          {[
            { label: "Crops Analyzed", val: history.length || "—" },
            { label: "Accuracy", val: "94%" },
            { label: "Parameters", val: "8" },
            { label: "Recommendations", val: history.length > 0 ? history.length : "—" },
          ].map((s, i) => (
            <div key={i} className="stat-chip">
              <span className="stat-val">{s.val}</span>
              <span className="stat-lbl">{s.label}</span>
            </div>
          ))}
        </div>

        {/* ── Main Card ── */}
        <main className="main-card">
          {/* Tab Nav */}
          <div className="tab-nav">
            {[
              { key: "form", label: "🌱 Input Data" },
              { key: "result", label: "📊 Results" },
              { key: "history", label: "🕒 History" },
            ].map(t => (
              <button
                key={t.key}
                className={`tab-btn ${activeTab === t.key ? "tab-active" : ""}`}
                onClick={() => setActiveTab(t.key)}
              >{t.label}</button>
            ))}
          </div>

          {/* ── FORM TAB ── */}
          {activeTab === "form" && (
            <div className="form-section fade-in">
              <div className="section-label">Soil Nutrient Levels</div>
              <div className="input-grid">
                {fields.slice(0, 3).map(f => (
                  <InputCard key={f.name} field={f} value={formData[f.name]} onChange={handleChange} />
                ))}
              </div>

              <div className="section-label" style={{ marginTop: 24 }}>Climate Conditions</div>
              <div className="input-grid">
                {fields.slice(3).map(f => (
                  <InputCard key={f.name} field={f} value={formData[f.name]} onChange={handleChange} />
                ))}
              </div>

              <div className="section-label" style={{ marginTop: 24 }}>Soil Type</div>
              <div className="soil-grid">
                {["sandy", "clay", "loamy"].map(s => (
                  <button
                    key={s}
                    className={`soil-btn ${formData.soilType === s ? "soil-active" : ""}`}
                    onClick={() => setFormData({ ...formData, soilType: s })}
                  >
                    <span style={{ fontSize: 22 }}>
                      {s === "sandy" ? "🏖️" : s === "clay" ? "🧱" : "🌍"}
                    </span>
                    <span style={{ textTransform: "capitalize", fontWeight: 600 }}>{s}</span>
                  </button>
                ))}
              </div>

              <button
                className={`predict-btn ${loading ? "predict-loading" : ""}`}
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? (
                  <span className="spinner-row"><span className="spinner" /> Analyzing...</span>
                ) : (
                  "🔍 Predict Best Crop"
                )}
              </button>
            </div>
          )}

          {/* ── RESULT TAB ── */}
          {activeTab === "result" && (
            <div ref={resultRef} className="fade-in">
              {result ? (
                <div className="result-section">
                  {/* Main Recommendation Card */}
                  <div className="rec-card">
                    <div className="rec-icon-wrap">
                      <span className="rec-icon">{getCropIcon(result.crop)}</span>
                    </div>
                    <div className="rec-info">
                      <p className="rec-label">Recommended Crop</p>
                      <h2 className="rec-crop">{result.crop.charAt(0).toUpperCase() + result.crop.slice(1)}</h2>
                      <RiskBadge risk={result.risk} />
                    </div>
                    <ScoreRing score={result.score} />
                  </div>

                  {/* Soil Info */}
                  {formData.soilType && (
                    <div className="info-chip">
                      <span>🌍</span> Soil: <b style={{ textTransform: "capitalize" }}>{formData.soilType}</b>
                      &nbsp;&nbsp;|&nbsp;&nbsp;
                      <span>🌡️</span> Temp: <b>{formData.temperature}°C</b>
                      &nbsp;&nbsp;|&nbsp;&nbsp;
                      <span>💧</span> Rain: <b>{formData.rainfall} mm</b>
                    </div>
                  )}

                  {/* Why this crop */}
                  <div className="reason-box">
                    <h3 className="box-title">💡 Why this crop?</h3>
                    <div className="reason-list">
                      {result.reasons.map((r, i) => (
                        <div key={i} className="reason-item">
                          <span className="reason-dot" />
                          {r}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Alternatives */}
                  {result.alternatives.length > 0 && (
                    <div className="alt-box">
                      <h3 className="box-title">🔁 Alternative Crops</h3>
                      <div className="alt-chips">
                        {result.alternatives.map((c, i) => (
                          <span key={i} className="alt-chip">
                            {getCropIcon(c)} {c.charAt(0).toUpperCase() + c.slice(1)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <button className="back-btn" onClick={() => setActiveTab("form")}>
                    ← Try Another Prediction
                  </button>
                </div>
              ) : (
                <div className="empty-state">
                  <span style={{ fontSize: 56 }}>🌱</span>
                  <p>No prediction yet. Fill in the form to get started!</p>
                  <button className="back-btn" onClick={() => setActiveTab("form")}>Go to Form →</button>
                </div>
              )}
            </div>
          )}

          {/* ── HISTORY TAB ── */}
          {activeTab === "history" && (
            <div className="fade-in">
              {history.length === 0 ? (
                <div className="empty-state">
                  <span style={{ fontSize: 56 }}>📋</span>
                  <p>No prediction history yet.</p>
                </div>
              ) : (
                <div className="history-list">
                  {history.slice().reverse().map((item, i) => (
                    <div key={i} className="history-row">
                      <span className="hist-icon">{getCropIcon(item.crop)}</span>
                      <div className="hist-info">
                        <span className="hist-crop">{item.crop?.charAt(0).toUpperCase() + item.crop?.slice(1)}</span>
                        {item.soilType && (
                          <span className="hist-meta">Soil: {item.soilType} · Temp: {item.temperature}°C</span>
                        )}
                      </div>
                      <span className="hist-num">#{history.length - i}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

        <footer className="footer">
          <span>🌿 CropSense · AI-Powered AgriTech Decision Support</span>
        </footer>
      </div>
    </>
  );
}

// ── Input Card ──────────────────────────────────────────────────────────────
function InputCard({ field, value, onChange }) {
  return (
    <div className="input-card">
      <label className="input-label">
        <span>{field.icon}</span> {field.label}
        <span className="input-unit">{field.unit}</span>
      </label>
      <input
        type="number"
        name={field.name}
        value={value}
        onChange={onChange}
        placeholder="0"
        className="input-field"
      />
    </div>
  );
}

// ── Styles ──────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: 'Plus Jakarta Sans', sans-serif;
    background: #0d1a0e;
    color: #1a2e1b;
  }

  .app-bg {
    min-height: 100vh;
    background: linear-gradient(160deg, #0d1a0e 0%, #1a3620 30%, #2d5a27 60%, #4a7c3f 100%);
    position: relative;
    overflow-x: hidden;
  }

  /* ── Leaves ── */
  .leaves-container { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; }
  .leaf {
    position: absolute;
    top: -40px;
    animation: leafFall linear infinite;
    filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
    will-change: transform;
  }
  @keyframes leafFall {
    0%   { transform: translateY(-50px) rotate(0deg) translateX(0); opacity: 0; }
    10%  { opacity: 1; }
    90%  { opacity: 0.8; }
    100% { transform: translateY(110vh) rotate(720deg) translateX(60px); opacity: 0; }
  }

  /* ── Hero ── */
  .hero {
    display: flex; align-items: center; gap: 28px;
    padding: 40px 32px 24px;
    position: relative; z-index: 2;
  }
  .hero-badge {
    display: inline-block;
    background: rgba(255,255,255,0.1);
    color: #a8d5a2; border-radius: 20px;
    padding: 4px 14px; font-size: 12px; font-weight: 600;
    letter-spacing: 0.8px; text-transform: uppercase;
    border: 1px solid rgba(168,213,162,0.3);
    margin-bottom: 8px;
  }
  .hero-title {
    font-size: 44px; font-weight: 800; color: #fff;
    line-height: 1.1; letter-spacing: -1px;
    text-shadow: 0 4px 24px rgba(0,0,0,0.4);
  }
  .hero-sub {
    color: rgba(255,255,255,0.65); font-size: 15px;
    max-width: 380px; line-height: 1.5; margin-top: 6px;
  }

  /* ── 3D Earth ── */
  .earth-wrapper {
    flex-shrink: 0;
    perspective: 600px;
  }
  .earth-orbit {
    width: 90px; height: 90px;
    position: relative;
    animation: orbitSpin 20s linear infinite;
    transform-style: preserve-3d;
  }
  .earth-globe {
    width: 80px; height: 80px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #4db36a, #1a7a3c 50%, #0d4a22 100%);
    position: relative; overflow: hidden;
    animation: globeSpin 8s linear infinite;
    box-shadow: inset -8px -4px 20px rgba(0,0,0,0.5), 0 0 30px rgba(77,179,106,0.4);
  }
  .earth-continent1 {
    position: absolute; width: 32px; height: 22px;
    background: rgba(255,255,255,0.15); border-radius: 60% 40% 70% 30%;
    top: 18px; left: 12px;
  }
  .earth-continent2 {
    position: absolute; width: 22px; height: 28px;
    background: rgba(255,255,255,0.12); border-radius: 40% 60% 30% 70%;
    top: 38px; left: 44px;
  }
  .earth-continent3 {
    position: absolute; width: 18px; height: 14px;
    background: rgba(255,255,255,0.1); border-radius: 50%;
    top: 10px; left: 50px;
  }
  .earth-shine {
    position: absolute; width: 28px; height: 28px;
    background: radial-gradient(circle, rgba(255,255,255,0.25), transparent 70%);
    top: 8px; left: 14px; border-radius: 50%;
  }
  .earth-ring {
    position: absolute; bottom: -6px; left: 50%;
    transform: translateX(-50%) rotateX(70deg);
    width: 100px; height: 20px;
    border-radius: 50%;
    border: 2px solid rgba(168,213,162,0.4);
    animation: ringPulse 3s ease-in-out infinite;
  }
  @keyframes globeSpin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes orbitSpin {
    0%,100% { transform: rotateX(20deg) rotateY(0deg); }
    50%     { transform: rotateX(20deg) rotateY(180deg); }
  }
  @keyframes ringPulse {
    0%,100% { opacity: 0.4; transform: translateX(-50%) rotateX(70deg) scale(1); }
    50%     { opacity: 0.8; transform: translateX(-50%) rotateX(70deg) scale(1.1); }
  }

  /* ── Stats Bar ── */
  .stats-bar {
    display: flex; gap: 12px; padding: 0 32px 20px;
    overflow-x: auto; position: relative; z-index: 2;
  }
  .stat-chip {
    display: flex; flex-direction: column; align-items: center;
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 14px; padding: 12px 20px; min-width: 90px;
    backdrop-filter: blur(8px);
    transition: transform 0.2s, background 0.2s;
  }
  .stat-chip:hover { transform: translateY(-2px); background: rgba(255,255,255,0.13); }
  .stat-val { font-size: 22px; font-weight: 800; color: #a8d5a2; }
  .stat-lbl { font-size: 11px; color: rgba(255,255,255,0.5); margin-top: 2px; text-align: center; }

  /* ── Main Card ── */
  .main-card {
    background: #f7f5f0;
    border-radius: 28px 28px 0 0;
    padding: 0 0 40px;
    position: relative; z-index: 2;
    min-height: 60vh;
    box-shadow: 0 -8px 40px rgba(0,0,0,0.3);
  }

  /* ── Tabs ── */
  .tab-nav {
    display: flex; border-bottom: 1px solid #e4e0d8;
    padding: 0 24px;
  }
  .tab-btn {
    padding: 18px 20px;
    background: none; border: none; border-bottom: 3px solid transparent;
    font-family: inherit; font-size: 14px; font-weight: 600;
    color: #8a9a8b; cursor: pointer; transition: all 0.2s;
    white-space: nowrap;
  }
  .tab-btn:hover { color: #3a6b35; }
  .tab-active { color: #3a6b35 !important; border-bottom-color: #3a6b35 !important; }

  /* ── Form ── */
  .form-section { padding: 28px 24px; }
  .section-label {
    font-size: 11px; font-weight: 700; letter-spacing: 1px;
    text-transform: uppercase; color: #8a9a8b; margin-bottom: 12px;
  }
  .input-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 12px;
  }
  .input-card {
    background: #fff; border-radius: 14px;
    border: 1.5px solid #e4e0d8; padding: 14px;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .input-card:focus-within {
    border-color: #5a9a50;
    box-shadow: 0 0 0 3px rgba(90,154,80,0.12);
  }
  .input-label {
    display: flex; align-items: center; gap: 6px;
    font-size: 12px; font-weight: 600; color: #5a6b5b; margin-bottom: 8px;
  }
  .input-unit { margin-left: auto; color: #aaa; font-weight: 400; font-size: 11px; }
  .input-field {
    width: 100%; border: none; outline: none;
    font-size: 20px; font-weight: 700; color: #1a2e1b;
    font-family: inherit; background: transparent;
  }
  .input-field::placeholder { color: #ccc; font-weight: 400; font-size: 16px; }

  /* ── Soil Buttons ── */
  .soil-grid { display: flex; gap: 12px; flex-wrap: wrap; }
  .soil-btn {
    flex: 1; min-width: 100px;
    display: flex; flex-direction: column; align-items: center; gap: 6px;
    padding: 16px; border-radius: 14px;
    border: 2px solid #e4e0d8; background: #fff;
    cursor: pointer; font-family: inherit; font-size: 13px;
    color: #5a6b5b; transition: all 0.2s;
  }
  .soil-btn:hover { border-color: #a0c896; transform: translateY(-2px); }
  .soil-active { border-color: #3a6b35 !important; background: #f0f8ee !important; color: #3a6b35 !important; }

  /* ── Predict Button ── */
  .predict-btn {
    display: block; width: 100%; margin-top: 28px;
    padding: 18px; border-radius: 16px;
    background: linear-gradient(135deg, #3a6b35, #5a9a50);
    color: #fff; border: none;
    font-family: inherit; font-size: 16px; font-weight: 700;
    cursor: pointer; letter-spacing: 0.3px;
    box-shadow: 0 4px 20px rgba(58,107,53,0.4);
    transition: transform 0.15s, box-shadow 0.15s, opacity 0.2s;
    position: relative; overflow: hidden;
  }
  .predict-btn::after {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.15), transparent);
    border-radius: 16px;
  }
  .predict-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 28px rgba(58,107,53,0.5);
  }
  .predict-btn:active:not(:disabled) { transform: translateY(0); }
  .predict-btn:disabled { opacity: 0.7; cursor: not-allowed; }
  .spinner-row { display: flex; align-items: center; justify-content: center; gap: 10px; }
  .spinner {
    width: 18px; height: 18px; border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.3);
    border-top-color: #fff;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* ── Result Section ── */
  .result-section { padding: 24px; }
  .rec-card {
    display: flex; align-items: center; gap: 20px;
    background: linear-gradient(135deg, #f0f8ee, #e8f5e4);
    border-radius: 20px; padding: 24px;
    border: 1.5px solid #c8e6c2;
    margin-bottom: 16px;
    animation: popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }
  @keyframes popIn {
    from { transform: scale(0.9); opacity: 0; }
    to   { transform: scale(1); opacity: 1; }
  }
  .rec-icon-wrap {
    width: 72px; height: 72px; border-radius: 20px;
    background: #fff; display: flex; align-items: center; justify-content: center;
    font-size: 40px; flex-shrink: 0;
    box-shadow: 0 4px 16px rgba(58,107,53,0.15);
    animation: floatBob 3s ease-in-out infinite;
  }
  @keyframes floatBob {
    0%,100% { transform: translateY(0); }
    50%     { transform: translateY(-6px); }
  }
  .rec-info { flex: 1; }
  .rec-label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #7a9a7b; font-weight: 700; }
  .rec-crop  { font-size: 28px; font-weight: 800; color: #1a3d1b; margin: 4px 0 8px; }
  .info-chip {
    background: #fff; border-radius: 12px; padding: 12px 16px;
    font-size: 13px; color: #5a6b5b; border: 1px solid #e4e0d8;
    margin-bottom: 16px;
  }
  .reason-box {
    background: #fff; border-radius: 16px; padding: 20px;
    border: 1px solid #e4e0d8; margin-bottom: 14px;
  }
  .alt-box {
    background: #fff; border-radius: 16px; padding: 20px;
    border: 1px solid #e4e0d8; margin-bottom: 20px;
  }
  .box-title { font-size: 14px; font-weight: 700; color: #3a6b35; margin-bottom: 14px; }
  .reason-list { display: flex; flex-direction: column; gap: 10px; }
  .reason-item {
    display: flex; align-items: center; gap: 10px;
    font-size: 14px; color: #4a5a4b;
    animation: slideIn 0.3s ease forwards;
  }
  @keyframes slideIn {
    from { transform: translateX(-10px); opacity: 0; }
    to   { transform: translateX(0); opacity: 1; }
  }
  .reason-dot {
    width: 8px; height: 8px; border-radius: 50%;
    background: #5a9a50; flex-shrink: 0;
  }
  .alt-chips { display: flex; gap: 10px; flex-wrap: wrap; }
  .alt-chip {
    background: #f0f8ee; color: #3a6b35;
    border-radius: 20px; padding: 8px 16px;
    font-size: 13px; font-weight: 600;
    border: 1.5px solid #c8e6c2;
    transition: transform 0.15s, background 0.15s;
  }
  .alt-chip:hover { transform: scale(1.05); background: #e0f0dc; }

  /* ── Score Ring ── */
  .ring-wrap { position: relative; width: 90px; height: 90px; flex-shrink: 0; }
  .ring-label {
    position: absolute; inset: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 16px; font-weight: 800;
  }

  /* ── Back Button ── */
  .back-btn {
    display: block; width: 100%; padding: 14px;
    border-radius: 12px; border: 2px solid #c8e6c2;
    background: transparent; font-family: inherit;
    font-size: 14px; font-weight: 600; color: #3a6b35;
    cursor: pointer; transition: background 0.2s;
  }
  .back-btn:hover { background: #f0f8ee; }

  /* ── History ── */
  .history-list { padding: 16px 24px; display: flex; flex-direction: column; gap: 10px; }
  .history-row {
    display: flex; align-items: center; gap: 14px;
    background: #fff; border-radius: 14px; padding: 14px 18px;
    border: 1px solid #e4e0d8;
    animation: slideIn 0.3s ease;
  }
  .hist-icon { font-size: 28px; }
  .hist-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .hist-crop { font-size: 15px; font-weight: 700; color: #1a3d1b; }
  .hist-meta { font-size: 12px; color: #8a9a8b; }
  .hist-num  { font-size: 12px; color: #bbb; font-weight: 600; }

  /* ── Empty ── */
  .empty-state {
    padding: 60px 24px; text-align: center;
    display: flex; flex-direction: column; align-items: center; gap: 16px;
  }
  .empty-state p { color: #8a9a8b; font-size: 15px; }

  /* ── Footer ── */
  .footer {
    text-align: center; padding: 20px;
    font-size: 12px; color: rgba(255,255,255,0.3);
    position: relative; z-index: 2;
  }

  /* ── Animation ── */
  .fade-in { animation: fadeIn 0.4s ease; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }

  /* ── Responsive ── */
  @media (max-width: 480px) {
    .hero { flex-direction: column; text-align: center; padding: 28px 20px 20px; }
    .hero-sub { max-width: none; }
    .stats-bar { padding: 0 16px 16px; }
    .form-section, .result-section { padding: 20px 16px; }
    .history-list { padding: 12px 16px; }
    .hero-title { font-size: 34px; }
  }
`;

// ── Leaf CSS styles (used in FloatingLeaves component) ─────────────────────
const leafStyles = {
  container: {
    position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden"
  },
  leaf: {
    position: "absolute", top: "-40px",
    animation: "leafFall linear infinite",
    filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))",
    willChange: "transform",
  }
};

const earthStyles = {
  wrapper: { flexShrink: 0, perspective: "600px" },
  orbit: {
    width: "90px", height: "90px", position: "relative",
    animation: "orbitSpin 20s linear infinite",
    transformStyle: "preserve-3d",
    display: "flex", alignItems: "center", justifyContent: "center"
  },
  globe: {
    width: "80px", height: "80px", borderRadius: "50%",
    background: "radial-gradient(circle at 35% 35%, #4db36a, #1a7a3c 50%, #0d4a22 100%)",
    position: "relative", overflow: "hidden",
    animation: "globeSpin 8s linear infinite",
    boxShadow: "inset -8px -4px 20px rgba(0,0,0,0.5), 0 0 30px rgba(77,179,106,0.4)"
  },
  continent1: {
    position: "absolute", width: "32px", height: "22px",
    background: "rgba(255,255,255,0.15)", borderRadius: "60% 40% 70% 30%",
    top: "18px", left: "12px"
  },
  continent2: {
    position: "absolute", width: "22px", height: "28px",
    background: "rgba(255,255,255,0.12)", borderRadius: "40% 60% 30% 70%",
    top: "38px", left: "44px"
  },
  continent3: {
    position: "absolute", width: "18px", height: "14px",
    background: "rgba(255,255,255,0.1)", borderRadius: "50%",
    top: "10px", left: "50px"
  },
  shine: {
    position: "absolute", width: "28px", height: "28px",
    background: "radial-gradient(circle, rgba(255,255,255,0.25), transparent 70%)",
    top: "8px", left: "14px", borderRadius: "50%"
  },
  ring: {
    position: "absolute", bottom: "-6px", left: "50%",
    transform: "translateX(-50%) rotateX(70deg)",
    width: "100px", height: "20px", borderRadius: "50%",
    border: "2px solid rgba(168,213,162,0.4)",
    animation: "ringPulse 3s ease-in-out infinite"
  }
};

const ringStyles = {
  wrap: { position: "relative", width: "90px", height: "90px", flexShrink: 0 },
  label: {
    position: "absolute", inset: 0,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "16px", fontWeight: "800"
  }
};

export default App;
