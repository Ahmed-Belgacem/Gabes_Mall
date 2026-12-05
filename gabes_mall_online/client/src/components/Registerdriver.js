import { API_URL } from "../config";
import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { userRegister } from "../JS/userSlice/userSlice";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Registerdriver.css";

function RegisterDriver() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [activeBtn, setActiveBtn] = useState("driver");
  const [done, setDone] = useState(false);
  const [companyId, setCompanyId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone_number: "",
    adresse: "",
    code_postal: "",
    city: "",
    cin: "",
    user_category: "delivery",
    account_status: "pending",
    driver_status: "offline",
    company_type: [],
  });

  useEffect(() => {
    axios
      .get(`${API_URL}/user/delivery-companies`)
      .then((res) => {
        const companies = res.data.companies || [];
        if (companies.length > 0) setCompanyId(companies[0]._id);
      })
      .catch(console.log);
  }, []);

  const set = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await dispatch(
      userRegister({ ...form, company_id: companyId })
    );

    setLoading(false);

    if (userRegister.fulfilled.match(result)) {
      localStorage.removeItem("token");
      setDone(true);
    } else {
      setError(result.payload || "Something went wrong. Please try again.");
    }
  };

  if (done) {
    return (
      <div className="register-success-wrap">
        <div className="register-success-icon">⏳</div>
        <h2 className="register-success-title">Application Submitted!</h2>
        <p className="register-success-sub">
          Your account is <strong>pending approval</strong> by the delivery company.
          You will be able to login once your account is approved.
          Please check back later.
        </p>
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
            onClick={() => setActiveBtn("driver")}
          >
            Driver
          </button>
        </div>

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
          <input className="register-input" placeholder="Street Address" required
            onChange={(e) => set("adresse", e.target.value)} />

          <div className="register-row">
            <input className="register-input" placeholder="Postal Code" type="number" required
              onChange={(e) => set("code_postal", e.target.value)} />
            <input className="register-input" placeholder="City" required
              onChange={(e) => set("city", e.target.value)} />
          </div>

          <p className="register-section-label">Driver details</p>

          <input className="register-input" placeholder="CIN (National ID number)" required
            onChange={(e) => set("cin", e.target.value)} />

          {error && <p className="register-error-msg">❌ {error}</p>}

          <button type="submit" className="register-submit-btn" disabled={loading}>
            {loading ? "Submitting…" : "Submit Application"}
          </button>

          <p className="register-login-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default RegisterDriver;