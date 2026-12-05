import { API_URL } from "../config";
import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "./Electonicscategorypage.css";
import { useSelector } from "react-redux";
import Navbarr from "./Navbarr"; // adjust path if needed







const CATEGORY_NAME = "Electronics";

const TYPE_META = {
  mobile: {
    label: "Mobile & Phones",
    svg: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/>
        <line x1="12" y1="18" x2="12.01" y2="18"/>
      </svg>
    ),
  },
  laptop: {
    label: "Laptops & PCs",
    svg: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2"/>
        <line x1="2" y1="20" x2="22" y2="20"/>
      </svg>
    ),
  },
  tv: {
    label: "TV & Displays",
    svg: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2"/>
        <path d="M7 7V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v2"/>
        <line x1="12" y1="21" x2="12" y2="21.01"/>
      </svg>
    ),
  },
  audio: {
    label: "Audio",
    svg: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18V5l12-2v13"/>
        <circle cx="6" cy="18" r="3"/>
        <circle cx="18" cy="16" r="3"/>
      </svg>
    ),
  },
  appliances: {
    label: "Appliances",
    svg: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="18" rx="2"/>
        <line x1="2" y1="9" x2="22" y2="9"/>
        <line x1="9" y1="3" x2="9" y2="9"/>
      </svg>
    ),
  },
  gaming: {
    label: "Gaming",
    svg: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="6" y1="12" x2="10" y2="12"/>
        <line x1="8" y1="10" x2="8" y2="14"/>
        <circle cx="15" cy="11" r="1" fill="currentColor"/>
        <circle cx="17" cy="13" r="1" fill="currentColor"/>
        <path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.99 7A4 4 0 0 0 5.68 20h12.64a4 4 0 0 0 3.968-4.41l-.99-7A4 4 0 0 0 17.32 5z"/>
      </svg>
    ),
  },
};

const DEFAULT_FILTERS = ["mobile"];

const formatType = (type) =>
  TYPE_META[type]?.label ||
  type.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

function ElectronicsCategoryPage() {
  const navigate = useNavigate();
  const [partners, setPartners] = useState([]);
  const [companyTypes, setCompanyTypes] = useState([]);
  const [selectedFilters, setSelectedFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);



  const [searchQuery, setSearchQuery] = useState("");
const [showScrollSearch, setShowScrollSearch] = useState(false);

const handleSearchSubmit = (e) => {
  e.preventDefault();
  if (searchQuery.trim()) {
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  }
};
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    axios
      .get(`${API_URL}/user/category/${CATEGORY_NAME}`)
      .then((res) => { setPartners(res.data.users); setLoading(false); })
      .catch((err) => { console.log(err); setLoading(false); });
  }, []);

  useEffect(() => {
    axios
      .get(`${API_URL}/category`)
      .then((res) => {
        const found = res.data.categories.find((c) => c.name === CATEGORY_NAME);
        if (found) setCompanyTypes(found.company_types || []);
      })
      .catch(console.log);
  }, []);

  const handleFilter = (type) => {
    if (selectedFilters.includes(type)) {
      if (selectedFilters.length === 1) return;
      setSelectedFilters(selectedFilters.filter((f) => f !== type));
    } else {
      setSelectedFilters([...selectedFilters, type]);
    }
  };

  const filteredPartners = useMemo(() => {
    return partners.filter((p) =>
      p.company_type?.some((t) => selectedFilters.includes(t))
    );
  }, [partners, selectedFilters]);

  if (loading) {
    return (
      <div className="el-loading">
        <div className="el-loading-ring">
          <div /><div /><div /><div />
        </div>
        <p>Loading stores…</p>
      </div>
    );
  }

  return (
<div className={`el-root ${mounted ? "el-root--in" : ""}`}>
  <Navbarr
    searchQuery={searchQuery}
    onSearchChange={(e) => setSearchQuery(e.target.value)}
    onSearchSubmit={handleSearchSubmit}
    showScrollSearch={showScrollSearch}
  />
      {/* ══ HERO ══════════════════════════════════════════════ */}
      <section className="el-hero">
        <div className="el-hero-grid-bg" aria-hidden="true" />
        <div className="el-hero-circuit" aria-hidden="true">
          {/* Circuit line decoration */}
          <svg width="100%" height="100%" viewBox="0 0 800 320" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMaxYMid slice">
            <path d="M600 40 L680 40 L680 120 L720 120" stroke="rgba(0,210,255,0.30)" strokeWidth="1.5" fill="none"/>
            <circle cx="600" cy="40" r="3" fill="rgba(0,210,255,0.55)"/>
            <circle cx="720" cy="120" r="4" fill="rgba(0,210,255,0.40)" />
            <path d="M650 80 L700 80 L700 160 L750 160 L750 200" stroke="rgba(0,210,255,0.18)" strokeWidth="1" fill="none"/>
            <path d="M560 160 L560 200 L620 200 L620 240 L680 240" stroke="rgba(0,210,255,0.22)" strokeWidth="1.5" fill="none"/>
            <circle cx="680" cy="240" r="3" fill="rgba(0,210,255,0.38)"/>
            <path d="M720 60 L760 60 L760 140" stroke="rgba(0,210,255,0.14)" strokeWidth="1" fill="none"/>
            <rect x="756" y="136" width="8" height="8" rx="1" stroke="rgba(0,210,255,0.35)" strokeWidth="1" fill="rgba(0,210,255,0.06)"/>
            <circle cx="600" cy="40" r="7" fill="none" stroke="rgba(0,210,255,0.15)" strokeWidth="1"/>
            <circle cx="680" cy="240" r="7" fill="none" stroke="rgba(0,210,255,0.12)" strokeWidth="1"/>
            <path d="M500 100 L540 100 L540 60 L580 60" stroke="rgba(0,150,255,0.16)" strokeWidth="1" fill="none"/>
            <circle cx="580" cy="60" r="2.5" fill="rgba(0,150,255,0.40)"/>
          </svg>
        </div>

        <div className="el-hero-inner">
          <div className="el-hero-left">
            <span className="el-eyebrow">New Arrivals · Tech · Innovation</span>
            <h1 className="el-hero-title">
              Electronics &amp;<br />
              <em>Technology</em>
            </h1>
            <p className="el-hero-sub">
              Cutting-edge gadgets and appliances — the latest tech, all in one place.
            </p>
            <div className="el-hero-stat-row">
              <div className="el-hero-stat">
                <span className="el-hero-stat-num">{partners.length}</span>
                <span className="el-hero-stat-lbl">Stores</span>
              </div>
              <div className="el-hero-stat-divider" />
              <div className="el-hero-stat">
                <span className="el-hero-stat-num">{companyTypes.length}</span>
                <span className="el-hero-stat-lbl">Categories</span>
              </div>
            </div>
          </div>

          <div className="el-hero-right" aria-hidden="true">
            <div className="el-tech-grid-art">
              {[
                // CPU chip
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(0,210,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="7" y="7" width="10" height="10" rx="1"/>
                  <line x1="9" y1="7" x2="9" y2="4"/><line x1="12" y1="7" x2="12" y2="4"/><line x1="15" y1="7" x2="15" y2="4"/>
                  <line x1="9" y1="20" x2="9" y2="17"/><line x1="12" y1="20" x2="12" y2="17"/><line x1="15" y1="20" x2="15" y2="17"/>
                  <line x1="7" y1="9" x2="4" y2="9"/><line x1="7" y1="12" x2="4" y2="12"/><line x1="7" y1="15" x2="4" y2="15"/>
                  <line x1="20" y1="9" x2="17" y2="9"/><line x1="20" y1="12" x2="17" y2="12"/><line x1="20" y1="15" x2="17" y2="15"/>
                </svg>,
                // WiFi / signal
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(0,210,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M5 12.55a11 11 0 0 1 14.08 0"/>
                  <path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1" fill="rgba(0,210,255,0.85)"/>
                </svg>,
                // Battery
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(0,210,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="1" y="6" width="18" height="12" rx="2"/><line x1="23" y1="10" x2="23" y2="14"/>
                  <line x1="6" y1="12" x2="12" y2="12" strokeWidth="2"/>
                </svg>,
                // Smartphone
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(0,210,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="5" y="2" width="14" height="20" rx="2"/>
                  <line x1="12" y1="18" x2="12.01" y2="18" strokeWidth="2"/>
                </svg>,
                // Monitor
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(0,210,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="3" width="20" height="14" rx="2"/>
                  <line x1="8" y1="21" x2="16" y2="21"/>
                  <line x1="12" y1="17" x2="12" y2="21"/>
                </svg>,
                // Zap / power
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(0,210,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                </svg>,
              ].map((icon, i) => (
                <div key={i} className={`el-art-cell el-art-cell--${String.fromCharCode(97 + i)}`}>
                  {icon}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="el-hero-wave" aria-hidden="true">
          <svg viewBox="0 0 1440 56" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
            <path d="M0 56 C360 0 1080 0 1440 56 L1440 56 L0 56Z" fill="var(--el-bg)" />
          </svg>
        </div>
      </section>

      {/* ══ FILTER BAR ════════════════════════════════════════ */}
      {companyTypes.length > 0 && (
        <div className="el-filter-section">
          <div className="el-filter-inner">
            <span className="el-filter-label">Filter by</span>
            <div className="el-chips">
              {companyTypes.map((type) => {
                const active = selectedFilters.includes(type);
                const disabled = active && selectedFilters.length === 1;
                return (
                  <button
                    key={type}
                    className={`el-chip ${active ? "el-chip--active" : ""} ${disabled ? "el-chip--disabled" : ""}`}
                    onClick={() => !disabled && handleFilter(type)}
                  >
                    <span className="el-chip-icon">{TYPE_META[type]?.svg}</span>
                    <span>{formatType(type)}</span>
                  </button>
                );
              })}
            </div>
            <span className="el-result-count">
              {filteredPartners.length} store{filteredPartners.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
      )}

      {/* ══ GRID ══════════════════════════════════════════════ */}
      <main className="el-main">
        {filteredPartners.length > 0 ? (
          <div className="el-grid">
            {filteredPartners.map((partner, i) => (
              <article
                key={partner._id}
                className="el-card"
                style={{ animationDelay: `${Math.min(i * 60, 480)}ms` }}
                onClick={() => navigate(`/company/${partner._id}`)}
              >
                <div className="el-card-img-wrap">
                  <img
                    src={partner.img_company || "https://via.placeholder.com/400x220?text=No+Image"}
                    alt={partner.name}
                    className="el-card-img"
                    loading="lazy"
                  />
                  <div className="el-card-overlay" />
                  {partner.company_type?.[0] && (
                    <span className="el-card-type-badge">
                      <span className="el-card-type-badge-icon">
                        {TYPE_META[partner.company_type[0]]?.svg}
                      </span>
                      {formatType(partner.company_type[0])}
                    </span>
                  )}
                  <div className="el-card-scan-line" />
                </div>

                <div className="el-card-body">
                  <div className="el-card-top">
                    <h3 className="el-card-name">{partner.name}</h3>
                    {partner.city && (
                      <p className="el-card-city">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                        </svg>
                        {partner.city}
                      </p>
                    )}
                  </div>
                  {partner.company_type?.length > 1 && (
                    <div className="el-card-tags">
                      {partner.company_type.slice(1).map((t) => (
                        <span key={t} className="el-tag">{formatType(t)}</span>
                      ))}
                    </div>
                  )}
                  <div className="el-card-cta">
                    View Store
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="el-empty">
            <span className="el-empty-icon">
              <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.3">
                <rect x="5" y="2" width="14" height="20" rx="2"/>
                <line x1="12" y1="18" x2="12.01" y2="18"/>
              </svg>
            </span>
            <p>No stores found for the selected filters.</p>
            <button className="el-empty-reset" onClick={() => setSelectedFilters(DEFAULT_FILTERS)}>
              Reset filters
            </button>
          </div>
        )}
      </main>

      {/* ══ FOOTER ═══════════════════════════════════════════ */}
      <footer className="site-footer-el">
        <div className="footer-el-top">
          <div className="footer-el-brand">
            <Link to="/" className="footer-el-logo">
              <span className="footer-el-logo-dot" />
              MyApp
            </Link>
            <p className="footer-el-brand-desc">
              Your all-in-one delivery platform. Food, electronics, and fashion — delivered fast, reliably, every time.
            </p>
            <div className="footer-el-socials">
              <a href="https://www.instagram.com" className="footer-el-social-btn" aria-label="Instagram" target="_blank" rel="noreferrer">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                </svg>
              </a>
              <a href="https://www.facebook.com" className="footer-el-social-btn" aria-label="Facebook" target="_blank" rel="noreferrer">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                </svg>
              </a>
              <a href="https://x.com" className="footer-el-social-btn" aria-label="Twitter" target="_blank" rel="noreferrer">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              <a href="https://www.linkedin.com" className="footer-el-social-btn" aria-label="LinkedIn" target="_blank" rel="noreferrer">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                  <rect x="2" y="9" width="4" height="12"/>
                  <circle cx="4" cy="4" r="2"/>
                </svg>
              </a>
            </div>
          </div>

          <div className="footer-el-col">
            <div className="footer-el-col-title">Explore</div>
            <ul className="footer-el-col-links">
              <li><a href="/category/Food">Food &amp; Beverages</a></li>
              <li><a href="/category/Electronics">Electronics</a></li>
              <li><a href="/category/Clothes">Fashion &amp; Clothes</a></li>
              <li><a href="/search">All Products</a></li>
            </ul>
          </div>

          <div className="footer-el-col">
            <div className="footer-el-col-title">Company</div>
            <ul className="footer-el-col-links">
              <li><a href="/about">About Us</a></li>
              <li><a href="/partner">Become a Partner</a></li>
              <li><a href="/register-driver">Become a Driver</a></li>
              <li><a href="/careers">Careers</a></li>
            </ul>
          </div>

          <div className="footer-el-col">
            <div className="footer-el-col-title">Support</div>
            <ul className="footer-el-col-links">
              <li><a href="/help">Help Center</a></li>
              <li><a href="/track">Track an Order</a></li>
              <li><a href="/contact">Contact Us</a></li>
              <li><a href="/report">Report an Issue</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-el-bottom">
          <p className="footer-el-legal">© {new Date().getFullYear()} MyApp. All rights reserved.</p>
          <div className="footer-el-legal-links">
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms of Service</a>
            <a href="/cookies">Cookie Policy</a>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default ElectronicsCategoryPage;