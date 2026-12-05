import { API_URL } from "./config";
import { useEffect, useState, useRef, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Routes, Route } from "react-router-dom";
import axios from "axios";
import "./App.css";

import Profil                  from "./components/Profil";
import Register                from "./components/Register";
import { userCurrent }         from "./JS/userSlice/userSlice";
import Login                   from "./components/Login";
import Home                    from "./components/Home";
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
import SearchPage              from "./components/Searchpage";
import NotFound                from "./components/NotFound";
import InfoPage                from "./components/InfoPage";
import PrivateRoute            from "./Routes/PrivateRouter";

const POLL_MS = 15_000;

function App() {
  const dispatch = useDispatch();
  const user     = useSelector((state) => state.user.user);

  const handleScrollSearchVisibility = useCallback((visible) => {
    // Kept as a single stable callback for the home page hero search.
    void visible;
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
        const res    = await axios.get(`${API_URL}/command/user/${user._id}`, {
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
              .get(`${API_URL}/user/${driverId}`, {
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
        <Route path="/" element={<Home onScrollSearchVisibilityChange={handleScrollSearchVisibility} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/partner" element={<RegisterPartnaire />} />
        <Route path="/login" element={<Login />} />
        <Route path="/pending" element={<PendingPage />} />

        <Route path="/search" element={<SearchPage />} />
        <Route path="/product/:productId" element={<ProductPage />} />
        <Route path="/company/:companyId" element={
          <CompanyRouter
            food={<FoodCompanyPage />}
            clothes={<ClothesCompanyPage />}
            electronics={<ElectronicsCompanyPage />}
          />
        } />
        <Route path="/category/Food" element={<FoodCategoryPage />} />
        <Route path="/category/Clothes" element={<ClothesCategoryPage />} />
        <Route path="/category/Electronics" element={<ElectronicsCategoryPage />} />
        <Route path="/cart" element={<CartPage />} />

        <Route path="/profil" element={<PrivateRoute><Profil /></PrivateRoute>} />
        <Route path="/checkout" element={<PrivateRoute><CheckoutPage /></PrivateRoute>} />
        <Route path="/dashbordPartner" element={<PrivateRoute roles={["partner"]}><Dashboardpartner /></PrivateRoute>} />
        <Route path="/dashbordDelivery" element={<PrivateRoute roles={["delivery"]}><DeliveryDashboard /></PrivateRoute>} />
        <Route path="/admin" element={<PrivateRoute roles={["admin"]}><AdminDashboard /></PrivateRoute>} />
        <Route path="/dashbordDeliveryCompany" element={<PrivateRoute roles={["delivery_company"]}><DeliveryCompanyDashboard /></PrivateRoute>} />
        <Route path="/track/:commandId" element={<PrivateRoute><Trackpage /></PrivateRoute>} />

        <Route path="/register-driver" element={<RegisterDriver />} />

        <Route path="/about" element={<InfoPage slug="about" />} />
        <Route path="/careers" element={<InfoPage slug="careers" />} />
        <Route path="/help" element={<InfoPage slug="help" />} />
        <Route path="/contact" element={<InfoPage slug="contact" />} />
        <Route path="/report" element={<InfoPage slug="report" />} />
        <Route path="/track" element={<InfoPage slug="track" />} />
        <Route path="/privacy" element={<InfoPage slug="privacy" />} />
        <Route path="/terms" element={<InfoPage slug="terms" />} />
        <Route path="/cookies" element={<InfoPage slug="cookies" />} />

        <Route path="*" element={<NotFound />} />
      </Routes>

      {user?.user_category === "user" && commandIds.length > 0 && (
        <ChatWidget
          key={commandIds.join(",")}
          commandId={commandIds}
          myRole="user"
          myName={user.name}
          isActive={true}
          contactInfo={contactInfos}
          onDelivered={(doneId) => {
            setPickedUpOrders((prev) => prev.filter((o) => o._id !== doneId));
          }}
        />
      )}
    </div>
  );
}

export default App;
