import React from "react";
import { Link } from "react-router-dom";
import "./SiteFooter.css";

const SOCIALS = [
  { name: "Instagram", url: "https://www.instagram.com" },
  { name: "Facebook", url: "https://www.facebook.com" },
  { name: "Twitter", url: "https://x.com" },
  { name: "LinkedIn", url: "https://www.linkedin.com" },
];

function SocialIcon({ name }) {
  if (name === "Instagram") {
    return (
      <>
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </>
    );
  }
  if (name === "Facebook") {
    return <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />;
  }
  if (name === "Twitter") {
    return (
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    );
  }
  return (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </>
  );
}

/**
 * Shared footer used across the storefront pages.
 * The surrounding page CSS supplies the colour variables, so the footer
 * inherits each vertical's palette while keeping one source of truth.
 */
export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <span className="footer-logo-dot" />
            MyApp
          </Link>
          <p className="footer-brand-desc">
            Your all-in-one delivery platform. Food, electronics, and fashion — delivered fast, reliably, every time.
          </p>
          <div className="footer-socials">
            {SOCIALS.map(({ name, url }) => (
              <a
                key={name}
                href={url}
                className="footer-social-btn"
                aria-label={name}
                target="_blank"
                rel="noreferrer"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <SocialIcon name={name} />
                </svg>
              </a>
            ))}
          </div>
        </div>

        <div className="footer-col">
          <div className="footer-col-title">Explore</div>
          <ul className="footer-col-links">
            <li><Link to="/category/Food">Food &amp; Beverages</Link></li>
            <li><Link to="/category/Electronics">Electronics</Link></li>
            <li><Link to="/category/Clothes">Fashion &amp; Clothes</Link></li>
            <li><Link to="/search">All Products</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <div className="footer-col-title">Company</div>
          <ul className="footer-col-links">
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/partner">Become a Partner</Link></li>
            <li><Link to="/register-driver">Become a Driver</Link></li>
            <li><Link to="/careers">Careers</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <div className="footer-col-title">Support</div>
          <ul className="footer-col-links">
            <li><Link to="/help">Help Center</Link></li>
            <li><Link to="/track">Track an Order</Link></li>
            <li><Link to="/contact">Contact Us</Link></li>
            <li><Link to="/report">Report an Issue</Link></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p className="footer-legal">© {new Date().getFullYear()} MyApp. All rights reserved.</p>
        <div className="footer-legal-links">
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
          <Link to="/cookies">Cookie Policy</Link>
        </div>
      </div>
    </footer>
  );
}
