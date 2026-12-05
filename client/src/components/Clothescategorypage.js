import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "./Clothescategorypage.css";
import Navbarr from "./Navbarr";

const CATEGORY_NAME = "Clothes";

const TYPE_META = {
  male: {
    label: "Men",
    svg: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 7H4l1 13h14L20 7z" />
        <path d="M16 7V5a4 4 0 0 0-8 0v2" />
        <line x1="12" y1="11" x2="12" y2="15" />
        <line x1="10" y1="13" x2="14" y2="13" />
      </svg>
    ),
  },
  female: {
    label: "Women",
    svg: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a5 5 0 1 1 0 10A5 5 0 0 1 12 2z" />
        <path d="M5.5 14.5S4 17 4 20h16c0-3-1.5-5.5-1.5-5.5" />
        <path d="M9 14.5c0 2 1.5 3.5 3 5.5 1.5-2 3-3.5 3-5.5" />
      </svg>
    ),
  },
  boy: {
    label: "Boys",
    svg: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="7" r="4" />
        <path d="M8 11l-2.5 8h13L16 11" />
      </svg>
    ),
  },
  girl: {
    label: "Girls",
    svg: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="6" r="4" />
        <path d="M8.5 10.5C6.5 13 6.5 18 9 20h6c2.5-2 2.5-7 .5-9.5" />
        <line x1="9" y1="15" x2="15" y2="15" />
      </svg>
    ),
  },
};

const CHILD_TYPES = ["boy", "girl"];
const DEFAULT_FILTERS = ["male"];

const formatType = (type) =>
  TYPE_META[type]?.label ||
  type.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

function ClothesCategoryPage() {
  const navigate = useNavigate();
  const [partners, setPartners] = useState([]);
  const [companyTypes, setCompanyTypes] = useState([]);
  const [selectedFilters, setSelectedFilters] = useState(DEFAULT_FILTERS);
  const [childMenuOpen, setChildMenuOpen] = useState(false);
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
      .get(`http://localhost:5000/user/category/${CATEGORY_NAME}`)
      .then((res) => { setPartners(res.data.users); setLoading(false); })
      .catch((err) => { console.log(err); setLoading(false); });
  }, []);

  useEffect(() => {
    axios
      .get("http://localhost:5000/category")
      .then((res) => {
        const found = res.data.categories.find((c) => c.name === CATEGORY_NAME);
        if (found) setCompanyTypes(found.company_types || []);
      })
      .catch(console.log);
  }, []);

  const isChildActive = CHILD_TYPES.some((t) => selectedFilters.includes(t));
  const isMaleOrFemaleSelected =
    selectedFilters.includes("male") || selectedFilters.includes("female");

  const handleFilter = (type) => {
    if (selectedFilters.includes(type)) {
      if (selectedFilters.length === 1) return;
      setSelectedFilters(selectedFilters.filter((f) => f !== type));
    } else {
      setSelectedFilters([...selectedFilters, type]);
    }
  };

  const handleChildToggle = () => {
    if (childMenuOpen) { setChildMenuOpen(false); return; }
    const hasChild = CHILD_TYPES.some((t) => selectedFilters.includes(t));
    if (!hasChild) setSelectedFilters((prev) => [...prev, "boy"]);
    setChildMenuOpen(true);
  };

  const handleChildFilter = (type) => {
    const isSelected = selectedFilters.includes(type);
    if (isSelected) {
      if (!isMaleOrFemaleSelected) {
        const other = CHILD_TYPES.find((t) => t !== type);
        if (!selectedFilters.includes(other)) return;
      }
      setSelectedFilters((prev) => prev.filter((f) => f !== type));
    } else {
      setSelectedFilters((prev) => [...prev, type]);
    }
  };

  const isChildDisabled = (type) => {
    if (!selectedFilters.includes(type)) return false;
    if (isMaleOrFemaleSelected) return false;
    const other = CHILD_TYPES.find((t) => t !== type);
    return !selectedFilters.includes(other);
  };

  const filteredPartners = useMemo(() => {
    return partners.filter((p) =>
      p.company_type?.some((t) => selectedFilters.includes(t))
    );
  }, [partners, selectedFilters]);

  const mainTypes = companyTypes.filter((t) => !CHILD_TYPES.includes(t));
  const hasChildTypes = companyTypes.some((t) => CHILD_TYPES.includes(t));

  if (loading) {
    return (
      <div className="cl-loading">
        <div className="cl-loading-spinner" />
        <p>Curating collections…</p>
      </div>
    );
  }

  return (


<div className={`cl-root ${mounted ? "cl-root--in" : ""}`}>
  <Navbarr
    searchQuery={searchQuery}
    onSearchChange={(e) => setSearchQuery(e.target.value)}
    onSearchSubmit={handleSearchSubmit}
    showScrollSearch={showScrollSearch}
  />



      {/* ══ HERO ══════════════════════════════════════════════ */}
      <section className="cl-hero">
        <div className="cl-hero-lines" aria-hidden="true" />

        <div className="cl-hero-inner">
          <div className="cl-hero-left">
            <span className="cl-eyebrow">New Season · Style · Fashion</span>
            <h1 className="cl-hero-title">
              Fashion &amp;<br />
              <em>Style</em>
            </h1>
            <p className="cl-hero-sub">
              From everyday essentials to curated collections — every style, one destination.
            </p>
            <div className="cl-hero-stat-row">
              <div className="cl-hero-stat">
                <span className="cl-hero-stat-num">{partners.length}</span>
                <span className="cl-hero-stat-lbl">Boutiques</span>
              </div>
              <div className="cl-hero-stat-divider" />
              <div className="cl-hero-stat">
                <span className="cl-hero-stat-num">{companyTypes.length}</span>
                <span className="cl-hero-stat-lbl">Collections</span>
              </div>
            </div>
          </div>

          <div className="cl-hero-right" aria-hidden="true">
            <div className="cl-fashion-grid-art">
              {[
                // Hanger
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.38 18H3.62a1 1 0 0 1-.74-1.67L12 7"/>
                  <path d="M12 7V3"/>
                  <circle cx="12" cy="2.5" r="0.5" fill="rgba(255,255,255,0.85)"/>
                  <path d="M12 3a2 2 0 0 1 2 2"/>
                </svg>,
                // Shirt / top
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.57a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.57a2 2 0 0 0-1.34-2.23z"/>
                </svg>,
                // Scissors / tailoring
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/>
                  <line x1="20" y1="4" x2="8.12" y2="15.88"/>
                  <line x1="14.47" y1="14.48" x2="20" y2="20"/>
                  <line x1="8.12" y1="8.12" x2="12" y2="12"/>
                </svg>,
                // Tag / label
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/>
                  <line x1="7" y1="7" x2="7.01" y2="7"/>
                </svg>,
                // Gem / luxury
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="6 3 18 3 22 9 12 22 2 9"/>
                  <polyline points="2 9 12 9 18 3"/>
                  <line x1="12" y1="9" x2="12" y2="22"/>
                  <line x1="2" y1="9" x2="6" y2="3"/>
                  <line x1="22" y1="9" x2="18" y2="3"/>
                </svg>,
                // Shopping bag
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 0 1-8 0"/>
                </svg>,
              ].map((icon, i) => (
                <div key={i} className={`cl-art-cell cl-art-cell--${String.fromCharCode(97 + i)}`}>
                  {icon}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="cl-hero-wave" aria-hidden="true">
          <svg viewBox="0 0 1440 56" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
            <path d="M0 56 C360 0 1080 0 1440 56 L1440 56 L0 56Z" fill="var(--cl-bg)" />
          </svg>
        </div>
      </section>

      {/* ══ FILTER BAR ════════════════════════════════════════ */}
      {companyTypes.length > 0 && (
        <div className="cl-filter-section">
          <div className="cl-filter-inner">
            <span className="cl-filter-label">Filter by</span>
            <div className="cl-chips">
              {mainTypes.map((type) => {
                const active = selectedFilters.includes(type);
                const disabled = active && selectedFilters.length === 1 && !isChildActive;
                return (
                  <button
                    key={type}
                    className={`cl-chip ${active ? "cl-chip--active" : ""} ${disabled ? "cl-chip--disabled" : ""}`}
                    onClick={() => !disabled && handleFilter(type)}
                  >
                    <span className="cl-chip-icon">
                      {TYPE_META[type]?.svg}
                    </span>
                    <span>{formatType(type)}</span>
                  </button>
                );
              })}

              {hasChildTypes && (
                <div className="cl-children-group">
                  <button
                    className={`cl-chip ${isChildActive ? "cl-chip--active" : ""}`}
                    onClick={handleChildToggle}
                  >
                    <span className="cl-chip-icon">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                        <circle cx="9" cy="7" r="4"/>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                      </svg>
                    </span>
                    <span>Children</span>
                    <span className={`cl-chevron ${childMenuOpen ? "cl-chevron--up" : ""}`}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="11" height="11">
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </span>
                  </button>

                  <div className={`cl-child-submenu ${childMenuOpen ? "cl-child-submenu--open" : ""}`}>
                    {CHILD_TYPES.map((type) => {
                      const selected = selectedFilters.includes(type);
                      const disabled = isChildDisabled(type);
                      return (
                        <button
                          key={type}
                          className={`cl-chip cl-chip--child ${selected ? "cl-chip--child-active" : ""} ${disabled ? "cl-chip--disabled" : ""}`}
                          onClick={() => !disabled && handleChildFilter(type)}
                        >
                          <span className="cl-chip-icon">{TYPE_META[type]?.svg}</span>
                          <span>{formatType(type)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            <span className="cl-result-count">
              {filteredPartners.length} boutique{filteredPartners.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
      )}

      {/* ══ GRID ══════════════════════════════════════════════ */}
      <main className="cl-main">
        {filteredPartners.length > 0 ? (
          <div className="cl-grid">
            {filteredPartners.map((partner, i) => (
              <article
                key={partner._id}
                className="cl-card"
                style={{ animationDelay: `${Math.min(i * 60, 480)}ms` }}
                onClick={() => navigate(`/company/${partner._id}`)}
              >
                <div className="cl-card-img-wrap">
                  <img
                    src={partner.img_company || "https://via.placeholder.com/400x220?text=No+Image"}
                    alt={partner.name}
                    className="cl-card-img"
                    loading="lazy"
                  />
                  <div className="cl-card-overlay" />
                  {partner.company_type?.[0] && (
                    <span className="cl-card-type-badge">
                      <span className="cl-card-type-badge-icon">
                        {TYPE_META[partner.company_type[0]]?.svg}
                      </span>
                      {formatType(partner.company_type[0])}
                    </span>
                  )}
                </div>

                <div className="cl-card-body">
                  <div className="cl-card-top">
                    <h3 className="cl-card-name">{partner.name}</h3>
                    {partner.city && (
                      <p className="cl-card-city">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                        </svg>
                        {partner.city}
                      </p>
                    )}
                  </div>
                  {partner.company_type?.length > 1 && (
                    <div className="cl-card-tags">
                      {partner.company_type.slice(1).map((t) => (
                        <span key={t} className="cl-tag">{formatType(t)}</span>
                      ))}
                    </div>
                  )}
                  <div className="cl-card-cta">
                    View Boutique
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="cl-empty">
            <span className="cl-empty-icon">
              <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.3">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
            </span>
            <p>No boutiques found for the selected filters.</p>
            <button className="cl-empty-reset" onClick={() => setSelectedFilters(DEFAULT_FILTERS)}>
              Reset filters
            </button>
          </div>
        )}
      </main>

      {/* ══ FOOTER ═══════════════════════════════════════════ */}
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
              <a href="#" className="footer-social-btn" aria-label="Instagram">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                </svg>
              </a>
              <a href="#" className="footer-social-btn" aria-label="Facebook">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                </svg>
              </a>
              <a href="#" className="footer-social-btn" aria-label="Twitter">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              <a href="#" className="footer-social-btn" aria-label="LinkedIn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                  <rect x="2" y="9" width="4" height="12"/>
                  <circle cx="4" cy="4" r="2"/>
                </svg>
              </a>
            </div>
          </div>

          <div className="footer-col">
            <div className="footer-col-title">Explore</div>
            <ul className="footer-col-links">
              <li><a href="/category/Food">Food &amp; Beverages</a></li>
              <li><a href="/category/Electronics">Electronics</a></li>
              <li><a href="/category/Clothes">Fashion &amp; Clothes</a></li>
              <li><a href="/search">All Products</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <div className="footer-col-title">Company</div>
            <ul className="footer-col-links">
              <li><a href="#">About Us</a></li>
              <li><a href="/partner">Become a Partner</a></li>
              <li><a href="/register-driver">Become a Driver</a></li>
              <li><a href="#">Careers</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <div className="footer-col-title">Support</div>
            <ul className="footer-col-links">
              <li><a href="#">Help Center</a></li>
              <li><a href="#">Track an Order</a></li>
              <li><a href="#">Contact Us</a></li>
              <li><a href="#">Report an Issue</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-legal">© {new Date().getFullYear()} MyApp. All rights reserved.</p>
          <div className="footer-legal-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Cookie Policy</a>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default ClothesCategoryPage;