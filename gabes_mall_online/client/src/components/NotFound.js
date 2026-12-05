import React from "react";
import { Link } from "react-router-dom";
import Navbarr from "./Navbarr";
import SiteFooter from "./SiteFooter";
import "./NotFound.css";

export default function NotFound() {
  return (
    <div className="notfound-root">
      <Navbarr showScrollSearch />
      <main className="notfound-page">
        <div className="notfound-code">404</div>
        <h1>This page went off the map</h1>
        <p>The link may be old, or the page may have moved. Let’s get you back to something useful.</p>
        <div className="notfound-actions">
          <Link to="/" className="notfound-btn notfound-btn--primary">Back to home</Link>
          <Link to="/search" className="notfound-btn">Browse products</Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
