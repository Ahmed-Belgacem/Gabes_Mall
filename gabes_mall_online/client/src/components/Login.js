import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { userlogin } from "../JS/userSlice/userSlice";
import { initCart } from "../JS/cartSlice/cartSlice";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const rememberedEmail = localStorage.getItem("remembered_email") || "";
  const [login, setlogin] = useState({ email: rememberedEmail, password: "" });
  const [remember, setRemember] = useState(Boolean(rememberedEmail));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const from = location.state?.from;

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setError("");
    setLoading(true);

    const result = await dispatch(userlogin(login));
    const user = result.payload?.data?.user;

    if (!user) {
      setError(
        typeof result.payload === "string" && result.payload.trim()
          ? result.payload
          : "Invalid email or password."
      );
      setLoading(false);
      return;
    }

    if (remember) localStorage.setItem("remembered_email", login.email);
    else localStorage.removeItem("remembered_email");

    dispatch(initCart(user._id));

    if (user.user_category === "partner") {
      if (user.account_status === "pending") {
        navigate("/pending");
      } else if (user.account_status === "rejected") {
        setError("Your account has been rejected. Please contact support.");
        setLoading(false);
      } else {
        navigate(`/company/${user._id}`);
      }
    } else if (user.user_category === "admin") {
      navigate("/admin");
    } else if (user.user_category === "delivery") {
      navigate("/dashbordDelivery");
    } else if (user.user_category === "delivery_company") {
      navigate("/dashbordDeliveryCompany");
    } else {
      navigate(from && from !== "/login" ? from : "/");
    }
  };

  return (
    <div>
      <div className="wrapper">
        <form onSubmit={handleLogin} className="form-signin">
          <h2 className="form-signin-heading">Please login</h2>

          {error && <div className="login-error">{error}</div>}

          <input
            type="text"
            className="form-control"
            placeholder="Email Address"
            required
            autoFocus
            value={login.email}
            onChange={(e) => setlogin({ ...login, email: e.target.value })}
          />
          <input
            type="password"
            className="form-control"
            placeholder="Password"
            required
            value={login.password}
            onChange={(e) => setlogin({ ...login, password: e.target.value })}
          />
          <label className="checkbox">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            /> Remember me
          </label>
          <button
            type="submit"
            className="btn btn-lg btn-primary btn-block"
            disabled={loading}
          >
            {loading ? "Logging in…" : "Login"}
          </button>
          <h5 className="login-register-link">
            Don't have an account? <Link to="/register">Register now</Link>
          </h5>
        </form>
      </div>
    </div>
  );
}

export default Login;
