import React, { useEffect, useState, useRef, useCallback } from "react";
import { useDispatch } from "react-redux";
import { getCategories } from "../JS/categorySlice/categorySlice";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "./Home.css";
import Navbarr from "./Navbarr";

const SLIDES = [
  { img: "/burger.png",      route: "/category/Food",        label: "Food"        },
  { img: "/electronics.png", route: "/category/Electronics", label: "Electronics" },
  { img: "/clothes.png",     route: "/category/Clothes",     label: "Clothes"     },
];

const CAT_CARDS = [
  { img: "/bbb.png", label: "Food",        route: "/category/Food",        key: "food"        },
  { img: "/aaa.png", label: "Electronics", route: "/category/Electronics", key: "electronics" },
  { img: "/ccc.png", label: "Clothes",     route: "/category/Clothes",     key: "clothes"     },
];

const formatType = (type) =>
  type.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

function Home({ onScrollSearchVisibilityChange }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // ── SLIDESHOW ────────────────────────────────────────────────────────────
  const [activeIndex, setActiveIndex] = useState(0);
  const [slidePhase, setSlidePhase]   = useState("visible");
  const [paused, setPaused]           = useState(false);
  const intervalRef = useRef(null);
  const busyRef     = useRef(false);

  const doTransition = useCallback((nextIdx) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setSlidePhase("exit-down");
    setTimeout(() => {
      setActiveIndex(nextIdx);
      setSlidePhase("enter-down");
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setSlidePhase("visible");
          setTimeout(() => { busyRef.current = false; }, 550);
        });
      });
    }, 450);
  }, []);

  const advance = useCallback(() => {
    if (busyRef.current) return;
    setActiveIndex((prev) => {
      const next = (prev + 1) % SLIDES.length;
      doTransition(next);
      return prev;
    });
  }, [doTransition]);

  const startInterval = useCallback(() => {
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(advance, 3000);
  }, [advance]);

  useEffect(() => { startInterval(); return () => clearInterval(intervalRef.current); }, [startInterval]);
  useEffect(() => { paused ? clearInterval(intervalRef.current) : startInterval(); }, [paused, startInterval]);
  useEffect(() => { dispatch(getCategories()); }, [dispatch]);

  // ── SEARCH ───────────────────────────────────────────────────────────────
  const [searchQuery,   setSearchQuery]   = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [searching,     setSearching]     = useState(false);
  const [showDropdown,  setShowDropdown]  = useState(false);
  const searchRef   = useRef(null);
  const debounceRef = useRef(null);



  const [showScrollSearch, setShowScrollSearch] = useState(false);
  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target))
        setShowDropdown(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const el = searchRef.current;
    if (!el || !onScrollSearchVisibilityChange) return;
    const observer = new IntersectionObserver(
      ([entry]) => { onScrollSearchVisibilityChange(!entry.isIntersecting);
setShowScrollSearch(!entry.isIntersecting); },
      { threshold: 0, rootMargin: "-64px 0px 0px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [onScrollSearchVisibilityChange]);

  const runSearch = useCallback(async (q) => {
    if (!q.trim()) { setSearchResults(null); setShowDropdown(false); return; }
    setSearching(true);
    setShowDropdown(true);
    try {
      const base = process.env.REACT_APP_API_URL || "http://localhost:5000";
      const [productsRes, partnersRes] = await Promise.all([
        axios.get(`${base}/product/`),
        axios.get(`${base}/user/partners`),
      ]);
      const lq = q.toLowerCase();
      const products = (productsRes.data.products || [])
        .filter((p) =>
          p.product_name?.toLowerCase().includes(lq) ||
          p.company_name?.toLowerCase().includes(lq) ||
          p.category?.toLowerCase().includes(lq)
        ).slice(0, 5);
      const partners = (partnersRes.data.users || [])
        .filter((u) =>
          u.name?.toLowerCase().includes(lq) ||
          u.category?.toLowerCase().includes(lq)
        ).slice(0, 4);
      setSearchResults({ products, partners });
    } catch {
      setSearchResults({ products: [], partners: [] });
    } finally {
      setSearching(false);
    }
  }, []);

  const handleSearchChange = (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runSearch(q), 350);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowDropdown(false);
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const hasResults = searchResults &&
    (searchResults.products.length > 0 || searchResults.partners.length > 0);

  // ── PARTNERS MARQUEE ────────────────────────────────────────────────────
  const [partners, setPartners] = useState([]);
  const marqueeTrackRef  = useRef(null);
  const isDragging       = useRef(false);
  const dragStartX       = useRef(0);
  const dragScrollLeft   = useRef(0);
  const autoScrollRef    = useRef(null);
  const autoOffset       = useRef(0);
  const isPausedMarquee  = useRef(false);

  useEffect(() => {
    const base = process.env.REACT_APP_API_URL || "http://localhost:5000";
    axios
      .get(`${base}/user/partners`)
      .then((res) => {
        const all = res.data.users || [];
        const approved = all.filter((u) => u.account_status === "approved");
        setPartners(approved.length > 0 ? approved : all);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!partners.length) return;
    const rafId = requestAnimationFrame(() => {
      const track = marqueeTrackRef.current;
      if (!track) return;
      const SPEED = 0.6;
      const step = () => {
        if (!isPausedMarquee.current) {
          autoOffset.current += SPEED;
          const halfWidth = track.scrollWidth / 2;
          if (halfWidth > 0 && autoOffset.current >= halfWidth) autoOffset.current = 0;
          track.style.transform = `translateX(-${autoOffset.current}px)`;
        }
        autoScrollRef.current = requestAnimationFrame(step);
      };
      autoScrollRef.current = requestAnimationFrame(step);
    });
    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(autoScrollRef.current);
    };
  }, [partners]);

  const onMouseDown = (e) => {
    isDragging.current = true; isPausedMarquee.current = true;
    dragStartX.current = e.clientX; dragScrollLeft.current = autoOffset.current;
    if (marqueeTrackRef.current) marqueeTrackRef.current.style.cursor = "grabbing";
  };
  const onMouseMove = (e) => {
    if (!isDragging.current) return;
    const dx = e.clientX - dragStartX.current;
    const track = marqueeTrackRef.current;
    if (!track) return;
    const halfWidth = track.scrollWidth / 2;
    let next = dragScrollLeft.current - dx;
    next = Math.max(0, Math.min(next, halfWidth - 1));
    autoOffset.current = next;
    track.style.transform = `translateX(-${next}px)`;
  };
  const onMouseUp = () => {
    isDragging.current = false; isPausedMarquee.current = false;
    if (marqueeTrackRef.current) marqueeTrackRef.current.style.cursor = "grab";
  };
  const onTouchStart = (e) => {
    isPausedMarquee.current = true;
    dragStartX.current = e.touches[0].clientX; dragScrollLeft.current = autoOffset.current;
  };
  const onTouchMove = (e) => {
    const dx = e.touches[0].clientX - dragStartX.current;
    const track = marqueeTrackRef.current;
    if (!track) return;
    const halfWidth = track.scrollWidth / 2;
    let next = dragScrollLeft.current - dx;
    next = Math.max(0, Math.min(next, halfWidth - 1));
    autoOffset.current = next; track.style.transform = `translateX(-${next}px)`;
  };
  const onTouchEnd = () => { isPausedMarquee.current = false; };

  return (

<div className="home-root">
  <Navbarr
    searchQuery={searchQuery}
    onSearchChange={handleSearchChange}
    onSearchSubmit={handleSearchSubmit}
    showScrollSearch={showScrollSearch}
  />




      {/* 1 ── HERO BANNER */}
      <div className="hero-banner">
        <div
          className="hero-image-wrap"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onClick={() => navigate(SLIDES[activeIndex].route)}
        >
          <img
            src={SLIDES[activeIndex].img}
            alt={SLIDES[activeIndex].label}
            className={`hero-image hero-image--${slidePhase}`}
          />
        </div>

        <div className="hero-text">
          <span className="section-eyebrow">Delivered to your door</span>
          <h1 className="hero-headline">
            Everything you need,<br /><em>right now</em>
          </h1>
          <p className="hero-subline">Food, fashion, and tech — one platform, zero hassle.</p>

          <div className="hero-search-wrap" ref={searchRef}>
            <form onSubmit={handleSearchSubmit} className="hero-search-form">
              <span className="hero-search-icon">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Search partners or products…"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => searchResults && setShowDropdown(true)}
                className="hero-search-input"
                autoComplete="off"
              />
              <button type="submit" className="hero-search-btn">
                {searching ? "…" : "Search"}
              </button>
            </form>

            {showDropdown && (
              <div className="search-dropdown">
                {searching && <div className="search-dropdown-msg">Searching…</div>}
                {!searching && !hasResults && <div className="search-dropdown-msg">No results found</div>}
                {!searching && searchResults?.partners.length > 0 && (
                  <div className="search-section">
                    <div className="search-section-title">Partners</div>
                    {searchResults.partners.map((partner) => (
                      <div key={partner._id} className="search-result-item"
                        onClick={() => { setShowDropdown(false); navigate(`/company/${partner._id}`); }}>
                        {partner.img_company
                          ? <img src={partner.img_company} alt={partner.name} className="search-result-img" />
                          : <div className="search-result-img-placeholder">🏪</div>}
                        <div className="search-result-info">
                          <span className="search-result-name">{partner.name}</span>
                          <span className="search-result-sub">{partner.category}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {!searching && searchResults?.products.length > 0 && (
                  <div className="search-section">
                    <div className="search-section-title">Products</div>
                    {searchResults.products.map((product) => (
                      <div key={product._id} className="search-result-item"
                        onClick={() => { setShowDropdown(false); navigate(`/product/${product._id}`); }}>
                        {product.img
                          ? <img src={product.img} alt={product.product_name} className="search-result-img" />
                          : <div className="search-result-img-placeholder">📦</div>}
                        <div className="search-result-info">
                          <span className="search-result-name">{product.product_name}</span>
                          <span className="search-result-sub">{product.company_name} · {product.price} TND</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2 ── CATEGORY SHORTCUT CARDS */}
      <div className="cat-cards-section">
        <div className="cat-cards-header">
          <span className="section-eyebrow">Browse by category</span>
          <h2 className="section-title">What are you looking for?</h2>
          <p className="section-subtitle">
            Explore our three main collections — hand-picked partners, curated products, all in one place.
          </p>
        </div>

        <div className="cat-cards-grid">
          {CAT_CARDS.map((card) => (
            <div
              key={card.key}
              className={`cat-card cat-card--${card.key}`}
              onClick={() => navigate(card.route)}
            >
              <img src={card.img} alt={card.label} className="cat-card-img" />
              <span className="cat-card-label">{card.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3 ── PARTNERS MARQUEE */}
      <div className="partners-section">
        <div className="partners-header">
          <span className="section-eyebrow">Trusted network</span>
          <h2 className="section-title">Our Partners</h2>
          <p className="section-subtitle">
            Hundreds of verified businesses, ready to deliver to your door.
          </p>
        </div>

        {partners.length === 0 ? (
          <p className="partners-empty">No partners available yet.</p>
        ) : (
          <div
            className="partners-marquee-viewport"
            onMouseDown={onMouseDown} onMouseMove={onMouseMove}
            onMouseUp={onMouseUp} onMouseLeave={onMouseUp}
            onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}
          >
            <div className="partners-fade partners-fade--left" />
            <div className="partners-fade partners-fade--right" />
            <div className="partners-track" ref={marqueeTrackRef}>
              {[...partners, ...partners].map((partner, i) => (
                <div
                  key={`${partner._id}-${i}`}
                  className="partner-card"
                  onMouseEnter={() => { isPausedMarquee.current = true; }}
                  onMouseLeave={() => { if (!isDragging.current) isPausedMarquee.current = false; }}
                  onClick={() => navigate(`/company/${partner._id}`)}
                >
                  <div className="partner-card-logo-wrap">
                    {partner.img_company
                      ? <img src={partner.img_company} alt={partner.name} className="partner-card-logo" />
                      : <div className="partner-card-logo-placeholder">🏪</div>}
                  </div>
                  <div className="partner-card-info">
                    <span className="partner-card-name">{partner.name}</span>
                    {partner.company_type?.length > 0 && (
                      <div className="partner-card-types">
                        {partner.company_type.map((t) => (
                          <span key={t} className="partner-card-type-tag">{formatType(t)}</span>
                        ))}
                      </div>
                    )}
                    {partner.category && (
                      <span className="partner-card-category">{partner.category}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 4 ── JOIN US */}
      <div className="join-section">
        <div className="join-section-header">
          <span className="section-eyebrow">Grow with us</span>
          <h2 className="section-title">Be part of the journey</h2>
          <p className="section-subtitle">
            Whether you deliver or sell, we give you the tools to thrive.
          </p>
        </div>

        <div className="join-panels">
          <div className="join-panel join-panel--driver">
            <div className="join-photo-circle">
              <img src="/dd.png" alt="Become a Driver" className="join-photo" />
            </div>
            <h3 className="join-title">Become a Driver</h3>
            <p className="join-desc">Your time. Your rules. Deliver on your terms and earn what you deserve.</p>
            <button className="join-btn" onClick={() => navigate("/register-driver")}>Start Delivering</button>
          </div>

          <div className="join-separator" />

          <div className="join-panel join-panel--partner">
            <div className="join-photo-circle">
              <img src="/pp.png" alt="Become a Partner" className="join-photo" />
            </div>
            <h3 className="join-title">Become a Partner</h3>
            <p className="join-desc">Reach more customers. Scale faster. Grow your brand on a platform built for results.</p>
            <button className="join-btn" onClick={() => navigate("/partner")}>Become a Partner</button>
          </div>
        </div>
      </div>

      {/* 5 ── FOOTER */}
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
              {/* Instagram */}
              <a href="#" className="footer-social-btn" aria-label="Instagram">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                </svg>
              </a>
              {/* Facebook */}
              <a href="#" className="footer-social-btn" aria-label="Facebook">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
                </svg>
              </a>
              {/* Twitter/X */}
              <a href="#" className="footer-social-btn" aria-label="Twitter">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
              {/* LinkedIn */}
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
              <li><a href="/category/Food">Food & Beverages</a></li>
              <li><a href="/category/Electronics">Electronics</a></li>
              <li><a href="/category/Clothes">Fashion & Clothes</a></li>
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

export default Home;