import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

/**
 * Protects a route.
 *
 * Usage:
 *   <PrivateRoute><Profil /></PrivateRoute>
 *   <PrivateRoute roles={["admin"]}><AdminDashboard /></PrivateRoute>
 *
 * It waits for `userCurrent` to finish on a hard refresh so a logged-in user
 * is not bounced to /login before their profile is loaded.
 */
function PrivateRoute({ children, roles }) {
  const { user, status } = useSelector((state) => state.user);
  const location = useLocation();
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!user) {
    if (status === null || status === "pending") {
      return (
        <div className="route-loader">
          <div className="route-loader-spinner" />
          <p>Checking your account…</p>
        </div>
      );
    }
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles && !roles.includes(user.user_category)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default PrivateRoute;
