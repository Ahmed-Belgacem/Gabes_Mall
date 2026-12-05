import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { userlogin } from "../JS/userSlice/userSlice";
import { initCart } from "../JS/cartSlice/cartSlice";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const [login, setlogin] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const dispatch = useDispatch();

  const handleLogin = async () => {
    setError("");
    const result = await dispatch(userlogin(login));
    const user = result.payload?.data?.user;

    if (!user) {
      setError("Invalid email or password.");
      return;
    }

    dispatch(initCart(user._id));

if (user.user_category === "partner") {
  if (user.account_status === "pending") {
    navigate("/pending");
  } else if (user.account_status === "rejected") {
    setError("Your account has been rejected.");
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
  navigate("/");
}
  };

  return (
    <div>
      <div className="wrapper">
        <form onSubmit={(e) => e.preventDefault()} className="form-signin">
          <h2 className="form-signin-heading">Please login</h2>

          {error && <div className="login-error">{error}</div>}

          <input
            type="text"
            className="form-control"
            placeholder="Email Address"
            required
            autoFocus
            onChange={(e) => setlogin({ ...login, email: e.target.value })}
          />
          <input
            type="password"
            className="form-control"
            placeholder="Password"
            required
            onChange={(e) => setlogin({ ...login, password: e.target.value })}
          />
          <label className="checkbox">
            <input type="checkbox" value="remember-me" /> Remember me
          </label>
          <button
            className="btn btn-lg btn-primary btn-block"
            onClick={handleLogin}
          >
            Login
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