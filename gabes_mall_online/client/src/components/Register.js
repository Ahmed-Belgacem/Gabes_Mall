import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { userRegister } from "../JS/userSlice/userSlice";
import { Link, useNavigate } from "react-router-dom";
import "./Register.css";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone_number: "",
    adresse: "",
    code_postal: "",
    city: "",
  });

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [activeBtn, setActiveBtn] = useState("user");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await dispatch(userRegister(form));
    setLoading(false);

    if (userRegister.fulfilled.match(result)) {
      setDone(true);
    } else {
      setError(
        typeof result.payload === "string" && result.payload.trim()
          ? result.payload
          : "Could not create your account. Please check your details."
      );
    }
  };

  if (done) {
    return (
      <div className="register-success-wrap">
        <div className="register-success-icon">✅</div>
        <h2 className="register-success-title">Account created!</h2>
        <p className="register-success-sub">Welcome! You can now log in and start shopping.</p>
        <button onClick={() => navigate("/login")} className="register-submit-btn">
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="register-page">
      <div className="register-card">
        <h2 className="register-title">Create an Account</h2>

        {/* Role tabs */}
        <div className="register-tab-row">
          <button
            type="button"
            className={`register-tab-btn user${activeBtn !== "user" ? " inactive" : ""}`}
            onClick={() => { setActiveBtn("user"); navigate("/register"); }}
          >
            User
          </button>
          <button
            type="button"
            className={`register-tab-btn partner${activeBtn !== "partner" ? " inactive" : ""}`}
            onClick={() => { setActiveBtn("partner"); navigate("/partner"); }}
          >
            Partner
          </button>
          <button
            type="button"
            className={`register-tab-btn driver${activeBtn !== "driver" ? " inactive" : ""}`}
            onClick={() => { setActiveBtn("driver"); navigate("/register-driver"); }}
          >
            Driver
          </button>
        </div>

        {error && <div className="register-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          <p className="register-section-label">Personal information</p>

          <input className="register-input" placeholder="Full Name" required autoFocus
            onChange={(e) => set("name", e.target.value)} />
          <input className="register-input" placeholder="Email Address" type="email" required
            onChange={(e) => set("email", e.target.value)} />
          <input className="register-input" placeholder="Password" type="password" required
            onChange={(e) => set("password", e.target.value)} />
          <input className="register-input" placeholder="Phone Number" required
            onChange={(e) => set("phone_number", e.target.value)} />

          <p className="register-section-label">Address</p>

          <input className="register-input" placeholder="Street Address" required
            onChange={(e) => set("adresse", e.target.value)} />
          <div className="register-row">
            <input className="register-input" placeholder="Postal Code" type="number" required
              onChange={(e) => set("code_postal", e.target.value)} />
            <input className="register-input" placeholder="City" required
              onChange={(e) => set("city", e.target.value)} />
          </div>

          <button type="submit" className="register-submit-btn" disabled={loading}>
            {loading ? "Creating account…" : "Create Account"}
          </button>

          <p className="register-login-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Register;