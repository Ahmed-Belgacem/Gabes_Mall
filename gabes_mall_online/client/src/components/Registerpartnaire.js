import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { userRegister } from "../JS/userSlice/userSlice";
import { getCategories } from "../JS/categorySlice/categorySlice";
import { Link, useNavigate } from "react-router-dom";
import "./Registerpartnaire.css";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function RegisterPartnaire() {
  const [activeBtn, setActiveBtn] = useState("partner");
  const [companyTypes, setCompanyTypes] = useState([]);
  const [showAvailability, setShowAvailability] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [register, setRegister] = useState({
    name: "",
    email: "",
    password: "",
    phone_number: "",
    adresse: "",
    code_postal: "",
    city: "",
    user_category: "partner",
    category: "",
    company_type: [],
    availability: DAYS.map((day) => ({
      day,
      open: "09:00",
      close: "18:00",
      isOpen: false,
    })),
    social_contact: [],
    account_status: "pending",
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const categories = useSelector((state) => state.category.categories);

  useEffect(() => {
    dispatch(getCategories());
  }, []);

  const set = (key, val) => setRegister((prev) => ({ ...prev, [key]: val }));

  const handleAvailability = (index, field, value) => {
    const updated = [...register.availability];
    updated[index] = { ...updated[index], [field]: value };
    setRegister({ ...register, availability: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await dispatch(userRegister({ ...register, user_category: "partner" }));
    setLoading(false);

    if (userRegister.fulfilled.match(result)) {
      setDone(true);
    } else {
      setError(
        typeof result.payload === "string" && result.payload.trim()
          ? result.payload
          : "Could not submit your application. Please check your details."
      );
    }
  };

  if (done) {
    return (
      <div className="rp-success-wrap">
        <div className="rp-success-icon">✅</div>
        <h2 className="rp-success-title">Application submitted!</h2>
        <p className="rp-success-sub">
          Your request is pending approval. You will receive a notification once it's approved.
        </p>
        <button onClick={() => navigate("/login")} className="rp-success-btn">
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="rp-page">
      <div className="rp-card">
        <h2 className="rp-title">Create an Account</h2>

        {/* Role tabs */}
        <div className="rp-tab-row">
          <button
            type="button"
            className={`rp-tab-btn rp-tab-btn--user${activeBtn === "user" ? " active" : ""}`}
            onClick={() => { setActiveBtn("user"); navigate("/register"); }}
          >
            User
          </button>
          <button
            type="button"
            className={`rp-tab-btn rp-tab-btn--partner${activeBtn === "partner" ? " active" : ""}`}
            onClick={() => setActiveBtn("partner")}
          >
            Partner
          </button>
          <button
            type="button"
            className={`rp-tab-btn rp-tab-btn--driver${activeBtn === "driver" ? " active" : ""}`}
            onClick={() => { setActiveBtn("driver"); navigate("/register-driver"); }}
          >
            Driver
          </button>
        </div>

        {error && <div className="rp-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit}>

          {/* ── COMPANY INFO ─────────────────────────────────────── */}
          <p className="rp-section-label">Company information</p>

          <input className="rp-input" placeholder="Company Name" required autoFocus
            onChange={(e) => set("name", e.target.value)} />
          <input className="rp-input" placeholder="Company Email" type="email" required
            onChange={(e) => set("email", e.target.value)} />
          <input className="rp-input" placeholder="Password" type="password" required
            onChange={(e) => set("password", e.target.value)} />
          <input className="rp-input" placeholder="Phone Number" required
            onChange={(e) => set("phone_number", e.target.value)} />
          <input className="rp-input" placeholder="Company Address" required
            onChange={(e) => set("adresse", e.target.value)} />

          <div className="rp-row">
            <input className="rp-input" placeholder="Postal Code" type="number" required
              onChange={(e) => set("code_postal", e.target.value)} />
            <input className="rp-input" placeholder="City" required
              onChange={(e) => set("city", e.target.value)} />
          </div>

          {/* ── CATEGORY ─────────────────────────────────────────── */}
          <p className="rp-section-label">Business category</p>

          <select
            className="rp-input"
            required
            defaultValue=""
            onChange={(e) => {
              const selectedCat = categories.find((cat) => cat.name === e.target.value);
              setCompanyTypes(selectedCat?.company_types || []);
              setRegister({ ...register, category: e.target.value, company_type: [] });
            }}
          >
            <option value="" disabled>-- Select Category --</option>
            {categories && categories.map((cat) => (
              <option key={cat._id} value={cat.name}>{cat.name}</option>
            ))}
          </select>

          {/* ── COMPANY TYPES ─────────────────────────────────────── */}
          {companyTypes.length > 0 && (
            <>
              <p className="rp-section-label">Company type(s)</p>
              <div className="rp-checkbox-group">
                {companyTypes.map((type) => (
                  <label key={type} className="rp-checkbox-label">
                    <input
                      type="checkbox"
                      value={type}
                      checked={register.company_type.includes(type)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          set("company_type", [...register.company_type, type]);
                        } else {
                          set("company_type", register.company_type.filter((t) => t !== type));
                        }
                      }}
                    />
                    {type}
                  </label>
                ))}
              </div>
            </>
          )}

          {/* ── AVAILABILITY ──────────────────────────────────────── */}
          <p className="rp-section-label">Availability</p>

          <button
            type="button"
            onClick={() => setShowAvailability(!showAvailability)}
            className="rp-toggle-btn"
          >
            {showAvailability ? "Hide Schedule ▲" : "Set Opening Hours ▼"}
          </button>

          {showAvailability && (
            <div className="rp-availability-box">
              {register.availability.map((item, index) => (
                <div key={item.day} className="rp-avail-row">
                  <label className="rp-avail-checkbox">
                    <input
                      type="checkbox"
                      checked={item.isOpen}
                      onChange={(e) => handleAvailability(index, "isOpen", e.target.checked)}
                    />
                    <span className="rp-avail-day">{item.day}</span>
                  </label>
                  {item.isOpen ? (
                    <div className="rp-avail-times">
                      <input type="time" value={item.open} className="rp-time-input"
                        onChange={(e) => handleAvailability(index, "open", e.target.value)} />
                      <span className="rp-avail-sep">to</span>
                      <input type="time" value={item.close} className="rp-time-input"
                        onChange={(e) => handleAvailability(index, "close", e.target.value)} />
                    </div>
                  ) : (
                    <span className="rp-avail-closed">Closed</span>
                  )}
                </div>
              ))}
            </div>
          )}

          <button type="submit" className="rp-submit-btn" disabled={loading}>
            {loading ? "Submitting…" : "Submit Application"}
          </button>

          <p className="rp-login-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default RegisterPartnaire;