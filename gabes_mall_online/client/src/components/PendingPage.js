import React from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../JS/userSlice/userSlice";
import "./PendingPage.css";

function PendingPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const signOut = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="pending-page">
      <div className="pending-icon">⏳</div>
      <h2 className="pending-title">Account Pending Approval</h2>
      <p className="pending-description">
        Your partner or courier account is currently under review. You’ll have access to your dashboard once an admin approves your account.
        You can still browse the marketplace in the meantime.
      </p>
      <div className="pending-actions">
        <button className="pending-btn" onClick={() => navigate("/")}>
          Back to Home
        </button>
        <button className="pending-btn pending-btn--ghost" onClick={signOut}>
          Sign out
        </button>
      </div>
    </div>
  );
}

export default PendingPage;
