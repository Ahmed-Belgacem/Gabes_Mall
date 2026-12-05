import { API_URL } from "../config";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import Navbarr from "../components/Navbarr";
import SiteFooter from "../components/SiteFooter";

// This wrapper fetches the company, reads its category,
// and renders the matching CompanyPage component.
function CompanyRouter({ food, clothes, electronics }) {
  const { companyId } = useParams();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");

    axios.get(`${API_URL}/user/${companyId}`)
      .then((res) => {
        if (!alive) return;
        if (!res.data.user) {
          setError("This store could not be found.");
          return;
        }
        setCompany(res.data.user);
      })
      .catch((err) => {
        if (!alive) return;
        setError(err.response?.data?.msg || "This store could not be found.");
      })
      .finally(() => { if (alive) setLoading(false); });

    return () => { alive = false; };
  }, [companyId]);

  if (loading) {
    return (
      <>
        <Navbarr showScrollSearch />
        <div className="route-state">
          <div className="route-state-spinner" />
          <h2>Opening store…</h2>
          <p>Loading the partner and their products.</p>
        </div>
      </>
    );
  }

  const category = String(company?.category || "").trim().toLowerCase();

  if (error || !company || !["food", "clothes", "electronics"].includes(category)) {
    return (
      <>
        <Navbarr showScrollSearch />
        <div className="route-state">
          <div className="route-state-icon">⌖</div>
          <h2>Store not available</h2>
          <p>{error || "This partner is not available right now, or the store link is incorrect."}</p>
          <div className="route-state-actions">
            <Link to="/search" className="route-state-btn route-state-btn--primary">Browse products</Link>
            <Link to="/" className="route-state-btn">Back to home</Link>
          </div>
        </div>
        <SiteFooter />
      </>
    );
  }

  if (category === "food") return food;
  if (category === "clothes") return clothes;
  return electronics;
}

export default CompanyRouter;
