import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbarr from "./Navbarr";
import SiteFooter from "./SiteFooter";
import "./InfoPage.css";

const PAGES = {
  track: {
    eyebrow: "Support",
    title: "Track your order",
    intro:
      "Follow your delivery in real time. Enter the order number from your order history to see the driver and their live location.",
  },
  about: {
    eyebrow: "Company",
    title: "Built for everyday life in Gabes",
    intro:
      "MyApp brings local stores, restaurants, and independent couriers together in one simple place. Order what you need, support nearby businesses, and follow every delivery from checkout to your door.",
    sections: [
      {
        title: "One platform, three collections",
        text: "Food & beverages, electronics, and fashion — each with trusted local partners and clear, upfront pricing.",
      },
      {
        title: "Local first",
        text: "We help neighbourhood stores reach more customers without building their own online shop. Every order supports a business close to home.",
      },
      {
        title: "Delivered with care",
        text: "Our courier network keeps you updated with live tracking, in-app chat, and cash-on-delivery convenience.",
      },
    ],
  },
  careers: {
    eyebrow: "Company",
    title: "Grow with MyApp",
    intro:
      "We are building the easiest way to shop local. If you care about logistics, product, or helping neighbourhood businesses thrive, we would love to hear from you.",
    sections: [
      {
        title: "Couriers",
        text: "Flexible delivery work with clear earnings. Register as a driver and complete the approval steps to start accepting deliveries.",
      },
      {
        title: "Partner success",
        text: "Help stores launch, photograph products, and grow their online sales.",
      },
      {
        title: "Product & engineering",
        text: "Work on the storefront, dashboards, live tracking, and the tools that keep orders moving.",
      },
    ],
    cta: { label: "See open roles", to: "/contact" },
  },
  help: {
    eyebrow: "Support",
    title: "How can we help?",
    intro:
      "Quick answers for the most common questions about ordering, delivery, partner accounts, and payments.",
    sections: [
      {
        title: "Where is my order?",
        text: "Open your profile, choose My Orders, and select Track on a picked-up order. Live GPS appears once the driver is on the way.",
      },
      {
        title: "How do I pay?",
        text: "All orders are currently cash on delivery. The total shown at checkout includes the product prices and delivery fees.",
      },
      {
        title: "My partner account is pending",
        text: "New partner and driver accounts are reviewed by an admin. You will receive a notification once your account is approved.",
      },
      {
        title: "Can I change my delivery location?",
        text: "Yes, from the location pin in the navigation bar. You cannot change it while a delivery is already in transit.",
      },
    ],
  },
  contact: {
    eyebrow: "Support",
    title: "Talk to us",
    intro:
      "Questions, feedback, or a problem with an order? Send us a message and the right team will get back to you.",
    contact: true,
  },
  report: {
    eyebrow: "Support",
    title: "Report an issue",
    intro:
      "Tell us what went wrong and include your order number if you have one. Reports are reviewed by our support team.",
    report: true,
  },
  privacy: {
    eyebrow: "Legal",
    title: "Privacy Policy",
    intro:
      "This policy explains what information MyApp collects, why we use it, and the choices you have. It applies to the website, mobile experience, and delivery services.",
    sections: [
      {
        title: "Information we collect",
        text: "Account details such as your name, email address, phone number, and delivery address; order history; and the location you choose for delivery.",
      },
      {
        title: "How we use it",
        text: "To create your account, process and deliver orders, provide live tracking, send service notifications, and keep the platform safe.",
      },
      {
        title: "Your choices",
        text: "You can update your profile information at any time. Contact support if you want your account or personal data removed.",
      },
    ],
  },
  terms: {
    eyebrow: "Legal",
    title: "Terms of Service",
    intro:
      "By using MyApp you agree to use the platform responsibly and to provide accurate account and delivery information.",
    sections: [
      {
        title: "Orders",
        text: "Orders are subject to partner availability. Prices, delivery fees, and order status are shown in the app. Cash is paid on delivery unless another method is explicitly offered.",
      },
      {
        title: "Accounts",
        text: "You are responsible for keeping your login details secure. Partner and driver accounts may require approval before they can receive orders.",
      },
      {
        title: "Acceptable use",
        text: "Do not misuse the platform, submit false orders, or attempt to disrupt the service. We may suspend accounts that violate these terms.",
      },
    ],
  },
  cookies: {
    eyebrow: "Legal",
    title: "Cookie Policy",
    intro:
      "MyApp uses a small amount of browser storage to keep you signed in, remember your cart, and improve the experience.",
    sections: [
      {
        title: "Essential storage",
        text: "We store your login token and cart so you do not lose your session or basket when you move between pages.",
      },
      {
        title: "Preferences",
        text: "Local storage may remember small preferences, such as the email address used to sign in.",
      },
      {
        title: "Managing storage",
        text: "You can clear browser storage at any time. Clearing it will sign you out and empty your local cart.",
      },
    ],
  },
};

function TrackLookup() {
  const navigate = useNavigate();
  const [orderId, setOrderId] = useState("");
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const id = orderId.trim();
    if (!id) {
      setError("Enter the order number from your order history.");
      return;
    }
    navigate(`/track/${id}`);
  };

  return (
    <form className="info-track-form" onSubmit={submit}>
      <label htmlFor="order-id">Order number</label>
      <div className="info-track-row">
        <input
          id="order-id"
          value={orderId}
          onChange={(e) => { setOrderId(e.target.value); setError(""); }}
          placeholder="e.g. 65f1c2a9b84e2a0012ab34cd"
          autoComplete="off"
        />
        <button type="submit">Track order</button>
      </div>
      {error && <p className="info-form-error">{error}</p>}
      <p className="info-track-hint">
        You can also find this number in <Link to="/profil?tab=orders">My Orders</Link>.
      </p>
    </form>
  );
}

function InfoPage({ slug }) {
  const page = PAGES[slug] || PAGES.about;
  const [issue, setIssue] = useState("");
  const [sent, setSent] = useState(false);

  const submitReport = (e) => {
    e.preventDefault();
    if (!issue.trim()) return;
    setSent(true);
  };

  return (
    <div className="info-root">
      <Navbarr showScrollSearch />

      <main className="info-page">
        <div className="info-hero">
          <span className="info-eyebrow">{page.eyebrow}</span>
          <h1>{page.title}</h1>
          <p>{page.intro}</p>
        </div>

        {slug === "track" && (
          <section className="info-card">
            <h2>Track an order</h2>
            <p>Enter your order number to open live tracking. Tracking becomes available once a driver has picked up your order.</p>
            <TrackLookup />
          </section>
        )}

        {page.sections && (
          <section className="info-grid">
            {page.sections.map((section) => (
              <article className="info-card" key={section.title}>
                <h2>{section.title}</h2>
                <p>{section.text}</p>
              </article>
            ))}
          </section>
        )}

        {page.contact && (
          <section className="info-contact">
            <article className="info-card">
              <span className="info-card-icon">✉</span>
              <h2>Email</h2>
              <p>For orders and account questions.</p>
              <a href="mailto:support@myapp.example">support@myapp.example</a>
            </article>
            <article className="info-card">
              <span className="info-card-icon">☎</span>
              <h2>Phone</h2>
              <p>Every day, 9:00–20:00.</p>
              <a href="tel:+21600000000">+216 00 000 000</a>
            </article>
            <article className="info-card">
              <span className="info-card-icon">⌖</span>
              <h2>Local support</h2>
              <p>Gabes, Tunisia</p>
              <span>Partner and courier support</span>
            </article>
          </section>
        )}

        {page.report && (
          <section className="info-card">
            <h2>What happened?</h2>
            {sent ? (
              <div className="info-success">
                <strong>Report received.</strong>
                <p>Our support team will review it and contact you if they need more details.</p>
              </div>
            ) : (
              <form className="info-report-form" onSubmit={submitReport}>
                <textarea
                  rows={5}
                  value={issue}
                  onChange={(e) => setIssue(e.target.value)}
                  placeholder="Describe the problem, include the order number if you have it…"
                />
                <button type="submit" disabled={!issue.trim()}>Send report</button>
              </form>
            )}
          </section>
        )}

        {page.cta && (
          <Link to={page.cta.to} className="info-cta">{page.cta.label}</Link>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

export default InfoPage;
