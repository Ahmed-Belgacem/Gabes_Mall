import { useEffect, useState, useRef, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Routes, Route, useNavigate } from "react-router-dom";
import axios from "axios";
import "./App.css";

import Profil                  from "./components/Profil";
import Register                from "./components/Register";
import { userCurrent }         from "./JS/userSlice/userSlice";
import Login                   from "./components/Login";
import Home                    from "./components/Home";
import Navbarr                 from "./components/Navbarr";
import 'bootstrap/dist/css/bootstrap.min.css';
import { getProducts }         from "./JS/productSlice/productSlice";
import RegisterPartnaire       from "./components/Registerpartnaire";
import Dashboardpartner        from "./components/Dashboardpartner";
import PendingPage             from "./components/PendingPage";
import AdminDashboard          from "./components/Admindashboard";
import 'leaflet/dist/leaflet.css';
import CompanyRouter           from "./Routes/CompanyRouter";
import ElectronicsCompanyPage  from "./components/Electonicscompanypage";
import ClothesCompanyPage      from "./components/Clothescompanypage";
import FoodCompanyPage         from "./components/Foodcompanypage";
import ElectronicsCategoryPage from "./components/Electonicscategorypage";
import ClothesCategoryPage     from "./components/Clothescategorypage";
import FoodCategoryPage        from "./components/Foodcategorypage";
import DeliveryDashboard       from "./components/DeliveryDashboard";
import ProductPage             from "./components/ProductPage";
import CartPage                from "./components/CartPage";
import CheckoutPage            from "./components/CheckoutPage";
import { initCart }            from "./JS/cartSlice/cartSlice";
import RegisterDriver          from "./components/Registerdriver";
import DeliveryCompanyDashboard from "./components/Deliverycompanydashboard";
import Trackpage               from "./components/Trackpage";
import ChatWidget              from "./components/ChatWidget";

const POLL_MS = 15_000;

function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user     = useSelector((state) => state.user.user);

  // ── SHARED SEARCH STATE ──────────────────────────────────────────────────
  const [searchQuery,      setSearchQuery]      = useState("");
  const [showScrollSearch, setShowScrollSearch] = useState(false);

  const handleSearchChange = (e) => setSearchQuery(e.target.value);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleScrollSearchVisibility = useCallback((visible) => {
    setShowScrollSearch(visible);
  }, []);

  // ── EXISTING: picked-up orders / driver contacts ─────────────────────────
  const [pickedUpOrders,  setPickedUpOrders]  = useState([]);
  const [driverContacts,  setDriverContacts]  = useState([]);
  const pollRef = useRef(null);

  useEffect(() => {
    dispatch(userCurrent());
    dispatch(getProducts());
  }, []);

  useEffect(() => {
    if (user?._id) dispatch(initCart(user._id));
  }, [user?._id]);

  useEffect(() => {
    if (!user?._id || user.user_category !== "user") {
      setPickedUpOrders([]);
      setDriverContacts([]);
      clearInterval(pollRef.current);
      pollRef.current = null;
      return;
    }

    const fetchActive = async () => {
      try {
        const res    = await axios.get(`http://localhost:5000/command/user/${user._id}`, {
          headers: { Authorization: localStorage.getItem("token") },
        });
        const orders  = res.data.orders || [];
        const actives = orders.filter((o) => o.delivery_status === "picked_up");

        if (!actives.length) {
          setPickedUpOrders([]);
          setDriverContacts([]);
          return;
        }

        setPickedUpOrders((prev) => {
          const prevIds = prev.map((o) => o._id).join(",");
          const newIds  = actives.map((o) => o._id).join(",");
          return prevIds === newIds ? prev : actives;
        });

        for (const order of actives) {
          if (!order.assigned_driver_id) continue;
          const driverId =
            typeof order.assigned_driver_id === "object"
              ? String(order.assigned_driver_id._id ?? order.assigned_driver_id)
              : String(order.assigned_driver_id);

          setDriverContacts((prev) => {
            if (prev.find((d) => d._id === driverId && d.orderId === order._id)) return prev;
            axios
              .get(`http://localhost:5000/user/${driverId}`, {
                headers: { Authorization: localStorage.getItem("token") },
              })
              .then((r) => {
                const d = r.data.user;
                if (d) {
                  setDriverContacts((p) => {
                    const filtered = p.filter((x) => x.orderId !== order._id);
                    return [...filtered, { orderId: order._id, _id: driverId, name: d.name || "Driver", phone: d.phone_number || null }];
                  });
                }
              })
              .catch(() => {});
            return prev;
          });
        }
      } catch (err) {
        console.warn("Chat order poll:", err.message);
      }
    };

    fetchActive();
    pollRef.current = setInterval(fetchActive, POLL_MS);
    return () => { clearInterval(pollRef.current); pollRef.current = null; };
  }, [user?._id, user?.user_category]);

  const commandIds   = pickedUpOrders.map((o) => o._id);
  const contactInfos = pickedUpOrders.map((o) => {
    const dc = driverContacts.find((d) => d.orderId === o._id);
    return dc
      ? { name: dc.name, phone: dc.phone, commandId: o._id }
      : { name: "Driver", phone: null, commandId: o._id };
  });

  return (
    <div className="App">
   

      <Routes>
        <Route path="/"    element={<Home onScrollSearchVisibilityChange={handleScrollSearchVisibility} />} />
        <Route path="/register"             element={<Register />} />
        <Route path="/partner"              element={<RegisterPartnaire />} />
        <Route path="/login"               element={<Login />} />
        <Route path="/profil"              element={<Profil />} />
        <Route path="/dashbordPartner"     element={<Dashboardpartner />} />
        <Route path="/dashbordDelivery"    element={<DeliveryDashboard />} />
        <Route path="/product/:productId"  element={<ProductPage />} />
        <Route path="/cart"                element={<CartPage />} />
        <Route path="/checkout"            element={<CheckoutPage />} />
        <Route path="/admin"               element={<AdminDashboard />} />
        <Route path="/category/Food"       element={<FoodCategoryPage />} />
        <Route path="/category/Clothes"    element={<ClothesCategoryPage />} />
        <Route path="/category/Electronics" element={<ElectronicsCategoryPage />} />
        <Route path="/pending"             element={<PendingPage />} />
        <Route path="/register-driver"     element={<RegisterDriver />} />
        <Route path="/dashbordDeliveryCompany" element={<DeliveryCompanyDashboard />} />
        <Route path="/track/:commandId"    element={<Trackpage />} />
        <Route
          path="/company/:companyId"
          element={
            <CompanyRouter
              food={<FoodCompanyPage />}
              clothes={<ClothesCompanyPage />}
              electronics={<ElectronicsCompanyPage />}
            />
          }
        />
      </Routes>

      {user?.user_category === "user" && commandIds.length > 0 && (
        <ChatWidget
          key={commandIds.join(",")}
          commandId={commandIds}
          myRole="user"
          myName={user.name}
          isActive={true}
          contactInfo={contactInfos}
          onDelivered={() => { setPickedUpOrders((prev) => prev.filter(() => true)); }}
        />
      )}
    </div>
  );
}

export default App;