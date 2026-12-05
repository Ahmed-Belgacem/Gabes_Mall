import React from "react";
import { useNavigate } from "react-router-dom";
import "./PendingPage.css";

function PendingPage() {
  const navigate = useNavigate();

  return (
    <div className="pending-page">
      <div className="pending-icon">⏳</div>
      <h2 className="pending-title">Account Pending Approval</h2>
      <p className="pending-description">
        Your partner account is currently under review. You'll have access to your dashboard once an admin approves your account.
      </p>
      <button className="pending-btn" onClick={() => navigate("/")}>
        Back to Home
      </button>
    </div>
  );
}

export default PendingPage;