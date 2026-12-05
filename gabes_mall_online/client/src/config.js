// Central API / Socket.IO configuration for the online build.
//
// Development (React dev server on :3000, API on :5000):
//   REACT_APP_API_URL is not set -> falls back to the local API URL.
//
// Single-origin production build (API serves the React build):
//   set REACT_APP_API_URL="" at build time -> relative URLs + same-origin sockets
//
// Split deployment (Vercel frontend + hosted API):
//   set REACT_APP_API_URL="https://your-api.example.com" at build time
const rawApiUrl = process.env.REACT_APP_API_URL;

export const API_URL =
  rawApiUrl === undefined ? "http://localhost:5000" : rawApiUrl.replace(/\/$/, "");

export const SOCKET_URL = API_URL || window.location.origin;
