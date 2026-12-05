import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { API_URL } from "../config";
import { getProducts } from "../JS/productSlice/productSlice";
import Navbarr from "./Navbarr";
import SiteFooter from "./SiteFooter";
import "./Searchpage.css";

const CATEGORIES = [
  { label: "All", value: "" },
  { label: "Food", value: "Food" },
  { label: "Electronics", value: "Electronics" },
  { label: "Clothes", value: "Clothes" },
];

function matches(value, term) {
  return String(value || "").toLowerCase().includes(term);
}

function SearchPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { products, status } = useSelector((state) => state.product);

  const q = params.get("q") || "";
  const category = params.get("category") || "";

  const [query, setQuery] = useState(q);
  const [partners, setPartners] = useState([]);
  const [partnersLoading, setPartnersLoading] = useState(true);

  useEffect(() => { setQuery(q); }, [q]);

  useEffect(() => {
    dispatch(getProducts());
    let alive = true;
    setPartnersLoading(true);
    axios.get(`${API_URL}/user/partners`)
      .then((res) => { if (alive) setPartners(res.data.users || []); })
      .catch(() => { if (alive) setPartners([]); })
      .finally(() => { if (alive) setPartnersLoading(false); });
    return () => { alive = false; };
  }, [dispatch]);

  const term = q.trim().toLowerCase();

  const productResults = useMemo(() => {
    let list = products || [];
    if (category) {
      list = list.filter((p) => String(p.category || "").toLowerCase() === category.toLowerCase());
    }
    if (term) {
      list = list.filter((p) =>
        matches(p.product_name, term) ||
        matches(p.company_name, term) ||
        matches(p.category, term) ||
        matches(p.type, term) ||
        matches(p.description, term)
      );
    }
    return list;
  }, [products, term, category]);

  const partnerResults = useMemo(() => {
    if (!term) return [];
    return (partners || []).filter((u) =>
      matches(u.name, term) ||
      matches(u.category, term) ||
      matches(u.city, term)
    );
  }, [partners, term]);

  const updateQuery = (nextQuery, nextCategory = category) => {
    const next = new URLSearchParams();
    if (nextQuery.trim()) next.set("q", nextQuery.trim());
    if (nextCategory) next.set("category", nextCategory);
    setParams(next, { replace: false });
  };

  const submit = (e) => {
    e.preventDefault();
    updateQuery(query);
  };

  const chooseCategory = (value) => updateQuery(query, value);

  const clearFilters = () => {
    setQuery("");
    setParams({}, { replace: false });
  };

  const loading = status === "loading" && !products.length;
  const hasFilters = Boolean(term || category);
  const noResults = !loading && hasFilters && productResults.length === 0 && partnerResults.length === 0;

  return (
    <div className="search-root">
      <Navbarr
        searchQuery={query}
        onSearchChange={(e) => setQuery(e.target.value)}
        onSearchSubmit={submit}
        showScrollSearch
      />

      <main className="search-page">
        <header className="search-hero">
          <span className="search-eyebrow">Find something good</span>
          <h1>{q ? `Results for “${q}”` : "Browse everything"}</h1>
          <p>Search products, stores, and categories across the whole marketplace.</p>

          <form className="search-big-form" onSubmit={submit}>
            <span className="search-big-icon">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try “burger”, “headphones”, or a store name…"
              autoComplete="off"
            />
            <button type="submit">Search</button>
          </form>

          <div className="search-chips" role="tablist" aria-label="Filter by category">
            {CATEGORIES.map((c) => (
              <button
                key={c.label}
                type="button"
                role="tab"
                aria-selected={category === c.value}
                className={`search-chip${category === c.value ? " search-chip--active" : ""}`}
                onClick={() => chooseCategory(c.value)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </header>

        {loading && (
          <div className="search-state">
            <div className="search-spinner" />
            <h2>Loading the marketplace…</h2>
          </div>
        )}

        {noResults && (
          <div className="search-state">
            <div className="search-state-icon">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /><line x1="8" y1="11" x2="14" y2="11" />
              </svg>
            </div>
            <h2>No matches found</h2>
            <p>Try a different word or browse another category.</p>
            <button type="button" className="search-reset" onClick={clearFilters}>Show everything</button>
          </div>
        )}

        {!loading && productResults.length > 0 && (
          <section className="search-section">
            <div className="search-section-head">
              <h2>Products</h2>
              <span>{productResults.length} result{productResults.length === 1 ? "" : "s"}</span>
            </div>

            <div className="search-product-grid">
              {productResults.map((p) => {
                const available = p.availability !== false;
                return (
                  <Link key={p._id} to={`/product/${p._id}`} className="search-product-card">
                    <div className="search-product-media">
                      {p.img ? (
                        <img src={p.img} alt={p.product_name} loading="lazy" />
                      ) : (
                        <div className="search-product-placeholder">{p.product_name?.[0] || "?"}</div>
                      )}
                      {!available && <span className="search-product-soldout">Sold out</span>}
                    </div>
                    <div className="search-product-body">
                      <span className="search-product-cat">{p.category || "Product"}</span>
                      <h3>{p.product_name}</h3>
                      <p>{p.company_name}</p>
                      <div className="search-product-foot">
                        <strong>{p.price} <small>TND</small></strong>
                        <span className={available ? "search-instock" : "search-outstock"}>
                          {available ? "Available" : "Unavailable"}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {!partnersLoading && partnerResults.length > 0 && (
          <section className="search-section">
            <div className="search-section-head">
              <h2>Stores</h2>
              <span>{partnerResults.length} match{partnerResults.length === 1 ? "" : "es"}</span>
            </div>

            <div className="search-store-grid">
              {partnerResults.map((u) => (
                <Link key={u._id} to={`/company/${u._id}`} className="search-store-card">
                  <div className="search-store-avatar">
                    {u.img_company ? <img src={u.img_company} alt={u.name} /> : (u.name?.[0] || "?")}
                  </div>
                  <div>
                    <h3>{u.name}</h3>
                    <p>{[u.category, u.city].filter(Boolean).join(" · ") || "Local store"}</p>
                  </div>
                  <span className="search-store-arrow">→</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {!q && !category && !loading && productResults.length > 0 && (
          <p className="search-browse-note">
            Tip: use the search bar or choose a category to narrow things down.
          </p>
        )}

        {!q && !category && !loading && productResults.length === 0 && partners.length === 0 && (
          <div className="search-state">
            <h2>No products yet</h2>
            <p>Partners have not published products yet. Check back soon.</p>
            <button type="button" className="search-reset" onClick={() => navigate("/")}>Back to home</button>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

export default SearchPage;
