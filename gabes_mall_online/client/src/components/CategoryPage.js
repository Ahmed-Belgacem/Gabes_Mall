import { API_URL } from "../config";
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./CategoryPage.css";

const DEFAULT_FILTERS = {
  Food: ["fast_food"],
  Clothes: ["male"],
  Electronics: ["mobile"],
};

const TYPE_ICONS = {
  fast_food: "🍔",
  restaurant: "🍽️",
  patisserie: "🥐",
  creperie: "🥞",
  male: "👔",
  female: "👗",
  mobile: "📱",
};

const CHILD_TYPES = ["boy", "girl"];
const CHILD_ICONS = { boy: "👦", girl: "👧" };

function CategoryPage() {
  const { categoryName } = useParams();
  const navigate = useNavigate();
  const [partners, setPartners] = useState([]);
  const [filteredPartners, setFilteredPartners] = useState([]);
  const [companyTypes, setCompanyTypes] = useState([]);
  const [selectedFilters, setSelectedFilters] = useState([]);
  const [childMenuOpen, setChildMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API_URL}/user/category/${categoryName}`)
      .then((res) => { setPartners(res.data.users); setLoading(false); })
      .catch((err) => { console.log(err); setLoading(false); });
  }, [categoryName]);

  useEffect(() => {
    axios.get(`${API_URL}/category`)
      .then((res) => {
        const found = res.data.categories.find((cat) => cat.name === categoryName);
        if (found) setCompanyTypes(found.company_types || []);
      })
      .catch((err) => console.log(err));
  }, [categoryName]);

  useEffect(() => {
    const defaults = DEFAULT_FILTERS[categoryName] || [];
    setSelectedFilters(defaults);
    setChildMenuOpen(false);
  }, [categoryName]);

  useEffect(() => {
    if (selectedFilters.length === 0) {
      setFilteredPartners(partners);
    } else {
      setFilteredPartners(
        partners.filter((partner) =>
          partner.company_type && partner.company_type.some((type) =>
            selectedFilters.includes(type)
          )
        )
      );
    }
  }, [partners, selectedFilters]);

  const isChildActive = CHILD_TYPES.some((t) => selectedFilters.includes(t));
  const isMaleOrFemaleSelected = selectedFilters.includes("male") || selectedFilters.includes("female");

  const handleChildToggle = () => {
    if (childMenuOpen) { setChildMenuOpen(false); return; }
    const hasChild = CHILD_TYPES.some((t) => selectedFilters.includes(t));
    if (!hasChild) setSelectedFilters((prev) => [...prev, "boy"]);
    setChildMenuOpen(true);
  };

  const handleChildFilter = (type) => {
    const isSelected = selectedFilters.includes(type);
    if (isSelected) {
      if (isMaleOrFemaleSelected) {
        setSelectedFilters((prev) => prev.filter((f) => f !== type));
        return;
      }
      const otherChild = CHILD_TYPES.find((t) => t !== type);
      if (!selectedFilters.includes(otherChild)) return;
      setSelectedFilters((prev) => prev.filter((f) => f !== type));
    } else {
      setSelectedFilters((prev) => [...prev, type]);
    }
  };

  const handleFilter = (type) => {
    if (selectedFilters.includes(type)) {
      if (selectedFilters.length === 1) return;
      setSelectedFilters(selectedFilters.filter((f) => f !== type));
    } else {
      setSelectedFilters([...selectedFilters, type]);
    }
  };

  const isDisabled = (type) => selectedFilters.includes(type) && selectedFilters.length === 1;

  const isChildButtonDisabled = (type) => {
    if (!selectedFilters.includes(type)) return false;
    if (isMaleOrFemaleSelected) return false;
    const otherChild = CHILD_TYPES.find((t) => t !== type);
    return !selectedFilters.includes(otherChild);
  };

  const mainTypes = companyTypes.filter((t) => !CHILD_TYPES.includes(t));
  const hasChildTypes = companyTypes.some((t) => CHILD_TYPES.includes(t));

  if (loading) return <h2 className="category-loading">Loading...</h2>;

  return (
    <div className="category-page">
      <h2>{categoryName}</h2>

      {companyTypes.length > 0 && (
        <div className="category-filter-bar">
          {mainTypes.map((type) => (
            <div
              key={type}
              onClick={() => handleFilter(type)}
              className="category-filter-item"
              style={{ cursor: isDisabled(type) ? "not-allowed" : "pointer" }}
            >
              <div
                className="category-filter-icon"
                style={{
                  backgroundColor: selectedFilters.includes(type) ? "#e8f0fe" : "#f0f0f0",
                  border: selectedFilters.includes(type) ? "2px solid #007bff" : "2px solid transparent",
                  boxShadow: selectedFilters.includes(type) ? "0 0 8px rgba(0,123,255,0.3)" : "none",
                }}
              >
                {TYPE_ICONS[type] || "🏪"}
              </div>
              <span
                className="category-filter-label"
                style={{ color: selectedFilters.includes(type) ? "#007bff" : "#333" }}
              >
                {type}
              </span>
            </div>
          ))}

          {hasChildTypes && (
            <div className="category-child-wrapper">
              <div
                onClick={handleChildToggle}
                className="category-filter-item"
                style={{ cursor: "pointer" }}
              >
                <div
                  className="category-filter-icon"
                  style={{
                    backgroundColor: isChildActive ? "#e8f0fe" : "#f0f0f0",
                    border: isChildActive ? "2px solid #007bff" : "2px solid transparent",
                    boxShadow: isChildActive ? "0 0 8px rgba(0,123,255,0.3)" : "none",
                  }}
                >
                  🧒
                </div>
                <span
                  className="category-filter-label"
                  style={{ color: isChildActive ? "#007bff" : "#333" }}
                >
                  childs
                </span>
              </div>

              <div
                className="category-child-submenu"
                style={{
                  maxWidth: childMenuOpen ? "220px" : "0px",
                  opacity: childMenuOpen ? 1 : 0,
                }}
              >
                <span className="category-child-arrow">›</span>
                {CHILD_TYPES.map((type) => {
                  const selected = selectedFilters.includes(type);
                  const disabled = isChildButtonDisabled(type);
                  return (
                    <div
                      key={type}
                      onClick={() => handleChildFilter(type)}
                      className="category-filter-item"
                      style={{ cursor: disabled ? "not-allowed" : "pointer", flexShrink: 0 }}
                    >
                      <div
                        className="category-child-icon"
                        style={{
                          backgroundColor: selected ? "#e8f0fe" : "#f0f0f0",
                          border: selected ? "2px solid #007bff" : "2px solid transparent",
                          boxShadow: selected ? "0 0 8px rgba(0,123,255,0.3)" : "none",
                        }}
                      >
                        {CHILD_ICONS[type]}
                      </div>
                      <span
                        className="category-child-label"
                        style={{ color: selected ? "#007bff" : "#333" }}
                      >
                        {type}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="category-partners-grid">
        {filteredPartners && filteredPartners.length > 0 ? (
          filteredPartners.map((partner) => (
            <div
              key={partner._id}
              onClick={() => navigate(`/company/${partner._id}`)}
              className="category-partner-card"
            >
              <img
                src={partner.img_company || "https://via.placeholder.com/200x150"}
                alt={partner.name}
              />
              <div className="category-partner-name">{partner.name}</div>
              <div className="category-partner-types">
                {partner.company_type && partner.company_type.join(", ")}
              </div>
            </div>
          ))
        ) : (
          <h3>No partners found</h3>
        )}
      </div>
    </div>
  );
}

export default CategoryPage;