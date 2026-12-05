import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

// This wrapper fetches the company, reads its category,
// and renders the matching CompanyPage component.
function CompanyRouter({ food, clothes, electronics }) {
  const { companyId } = useParams();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`http://localhost:5000/user/${companyId}`)
      .then((res) => {
        setCategory(res.data.user?.category);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
      });
  }, [companyId]);

  if (loading) return <h2 style={{ textAlign: "center", marginTop: "60px" }}>Loading...</h2>;

  if (category === "Food") return food;
  if (category === "Clothes") return clothes;
  if (category === "Electronics") return electronics;

  return <h2 style={{ textAlign: "center", marginTop: "60px" }}>Unknown category</h2>;
}

export default CompanyRouter;