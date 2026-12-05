  import React, { useEffect, useState } from "react";
  import { useNavigate, Link } from "react-router-dom";
  import axios from "axios";
  import "./Foodcategorypage.css";
  import Navbarr from "./Navbarr";

  const CATEGORY_NAME = "Food";

  const ShopIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  );

  const TYPE_META = {
    fast_food: {
      label: "Fast Food",
      svg: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 11l19-9-9 19-2-8-8-2z"/>
        </svg>
      ),
    },
    restaurant: {
      label: "Restaurant",
      svg: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/>
          <path d="M7 2v20"/>
          <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>
        </svg>
      ),
    },
    patisserie: {
      label: "Patisserie",
      svg: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/>
          <path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2 1 2 1"/>
          <path d="M2 21h20"/>
          <path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/>
          <path d="M7 4h.01"/><path d="M12 4h.01"/><path d="M17 4h.01"/>
        </svg>
      ),
    },
    creperie: {
      label: "Crêperie",
      svg: (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="12" rx="10" ry="4"/>
          <path d="M2 12c0 4.4 4.5 8 10 8s10-3.6 10-8"/>
          <path d="M2 12c0-4.4 4.5-8 10-8s10 3.6 10 8"/>
        </svg>
      ),
    },
  };

  const formatType = (type) =>
    TYPE_META[type]?.label ||
    type.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

  function FoodCategoryPage() {
    const navigate = useNavigate();
    const [partners, setPartners]               = useState([]);
    const [filteredPartners, setFilteredPartners] = useState([]);
    const [companyTypes, setCompanyTypes]       = useState([]);
    const [selectedFilters, setSelectedFilters] = useState([]);
    const [loading, setLoading]                 = useState(true);
    const [mounted, setMounted]                 = useState(false);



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

    useEffect(() => {
      if (selectedFilters.length === 0) {
        setFilteredPartners(partners);
      } else {
        setFilteredPartners(
          partners.filter((p) => p.company_type?.some((t) => selectedFilters.includes(t)))
        );
      }
    }, [partners, selectedFilters]);

    const handleFilter = (type) => {
      if (selectedFilters.includes(type)) {
        setSelectedFilters(selectedFilters.filter((f) => f !== type));
      } else {
        setSelectedFilters([...selectedFilters, type]);
      }
    };

    if (loading) {
      return (
        <div className="fc-loading">
          <div className="fc-loading-spinner" />
          <p>Finding great spots…</p>
        </div>
      );
    }

    return (

<div className={`fc-root ${mounted ? "fc-root--in" : ""}`}>
  <Navbarr
    searchQuery={searchQuery}
    onSearchChange={(e) => setSearchQuery(e.target.value)}
    onSearchSubmit={handleSearchSubmit}
    showScrollSearch={showScrollSearch}
  />



        {/* ══ HERO ══════════════════════════════════════════════ */}
        <section className="fc-hero">
          <div className="fc-hero-dots" aria-hidden="true" />

          <div className="fc-hero-inner">
            <div className="fc-hero-left">
              <span className="fc-eyebrow">Explore · Discover · Taste</span>
              <h1 className="fc-hero-title">
                Food &amp;<br />
                <em>Restaurants</em>
              </h1>
              <p className="fc-hero-sub">
                From cozy neighbourhood spots to quick bites — every flavour, one place.
              </p>
              <div className="fc-hero-stat-row">
                <div className="fc-hero-stat">
                  <span className="fc-hero-stat-num">{partners.length}</span>
                  <span className="fc-hero-stat-lbl">Partners</span>
                </div>
                <div className="fc-hero-stat-divider" />
                <div className="fc-hero-stat">
                  <span className="fc-hero-stat-num">{companyTypes.length}</span>
                  <span className="fc-hero-stat-lbl">Categories</span>
                </div>
              </div>
            </div>

        <div className="fc-hero-right" aria-hidden="true">
    <div className="fc-food-grid-art">
      {[
        // Utensils / dining
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/>
          <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>
        </svg>,
        // Chef hat
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/>
          <line x1="6" y1="17" x2="18" y2="17"/>
        </svg>,
        // Leaf / fresh
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/>
          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
        </svg>,
        // Coffee / warm drink
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8h1a4 4 0 0 1 0 8h-1"/>
          <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>
          <line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>
        </svg>,
        // Award / quality
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8" r="6"/>
          <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/>
        </svg>,
        // Map pin / local
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>,
      ].map((icon, i) => (
        <div key={i} className={`fc-art-cell fc-art-cell--${String.fromCharCode(97 + i)}`}>
          {icon}
        </div>
      ))}
    </div>
  </div>
          </div>

          <div className="fc-hero-wave" aria-hidden="true">
            <svg viewBox="0 0 1440 56" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
              <path d="M0 56 C360 0 1080 0 1440 56 L1440 56 L0 56Z" fill="var(--fc-bg)" />
            </svg>
          </div>
        </section>

        {/* ══ FILTER BAR ════════════════════════════════════════ */}
        {companyTypes.length > 0 && (
          <div className="fc-filter-section">
            <div className="fc-filter-inner">
              <span className="fc-filter-label">Filter by type</span>
              <div className="fc-chips">
                <button
                  className={`fc-chip ${selectedFilters.length === 0 ? "fc-chip--active" : ""}`}
                  onClick={() => setSelectedFilters([])}
                >
                  <span className="fc-chip-icon">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
                      <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
                    </svg>
                  </span>
                  <span>All</span>
                </button>
                {companyTypes.map((type) => {
                  const active = selectedFilters.includes(type);
                  return (
                    <button
                      key={type}
                      className={`fc-chip ${active ? "fc-chip--active" : ""}`}
                      onClick={() => handleFilter(type)}
                    >
                      <span className="fc-chip-icon">
                        {TYPE_META[type]?.svg || <ShopIcon />}
                      </span>
                      <span>{TYPE_META[type]?.label || formatType(type)}</span>
                    </button>
                  );
                })}
              </div>
              <span className="fc-result-count">
                {filteredPartners.length} place{filteredPartners.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        )}

        {/* ══ GRID ══════════════════════════════════════════════ */}
        <main className="fc-main">
          {filteredPartners.length > 0 ? (
            <div className="fc-grid">
              {filteredPartners.map((partner, i) => (
                <article
                  key={partner._id}
                  className="fc-card"
                  style={{ animationDelay: `${Math.min(i * 60, 480)}ms` }}
                  onClick={() => navigate(`/company/${partner._id}`)}
                >
                  <div className="fc-card-img-wrap">
                    <img
                      src={partner.img_company || "https://via.placeholder.com/400x220?text=No+Image"}
                      alt={partner.name}
                      className="fc-card-img"
                      loading="lazy"
                    />
                    <div className="fc-card-overlay" />
                    {partner.company_type?.[0] && (
                      <span className="fc-card-type-badge">
                        <span className="fc-card-type-badge-icon">
                          {TYPE_META[partner.company_type[0]]?.svg || <ShopIcon />}
                        </span>
                        {formatType(partner.company_type[0])}
                      </span>
                    )}
                  </div>

                  <div className="fc-card-body">
                    <div className="fc-card-top">
                      <h3 className="fc-card-name">{partner.name}</h3>
                      {partner.city && (
                        <p className="fc-card-city">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                          </svg>
                          {partner.city}
                        </p>
                      )}
                    </div>
                    {partner.company_type?.length > 1 && (
                      <div className="fc-card-tags">
                        {partner.company_type.slice(1).map((t) => (
                          <span key={t} className="fc-tag">{formatType(t)}</span>
                        ))}
                      </div>
                    )}
                    <div className="fc-card-cta">
                      View menu
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14M12 5l7 7-7 7"/>
                      </svg>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="fc-empty">
              <span className="fc-empty-icon">
                <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.35">
                  <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/>
                  <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>
                </svg>
              </span>
              <p>No places found for the selected filters.</p>
              <button className="fc-empty-reset" onClick={() => setSelectedFilters([])}>
                Clear filters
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

  export default FoodCategoryPage;