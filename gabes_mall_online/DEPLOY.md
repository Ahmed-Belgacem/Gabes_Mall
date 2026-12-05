# 🚀 Gabes Mall — Online Deployment Guide

This folder is the **online-ready** version of Gabes Mall. The frontend API URL is configurable, the backend can serve the React build on the same origin (so Socket.IO chat/GPS works), and deployment configs are included.

- Frontend: `client/`
- Backend + Socket.IO: `api/`
- Database: MongoDB Atlas
- Images: Cloudinary

---

## What you need

1. A **MongoDB Atlas** cluster with network access allowed.
2. A strong `SecretOrKey` (any long random string).
3. Cloudinary credentials (only required for image uploads).
4. A hosting account on **Render** (recommended) or **Vercel**.

### MongoDB Atlas checklist

1. Create/resume a cluster at https://cloud.mongodb.com.
2. **Database Access** → create a database user (save the password).
3. **Network Access** → add your current IP. For cloud hosts, add `0.0.0.0/0` (or the host's static IPs) so the API can connect.
4. **Connect → Drivers** → copy the connection string and replace `<password>` / add a database name:

```env
DB_URI=mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/gabes_mall?retryWrites=true&w=majority
```

---

## Option A — Render, single service (recommended)

This serves the React app and the API from **one URL**, so the API, Socket.IO, chat, and GPS all share the same origin. No CORS problems.

### Steps

1. Push this repository/folder to GitHub.
2. Go to https://render.com → **New → Web Service** → connect the GitHub repo.
3. If the app is in a subfolder, set **Root Directory** to `gabes_mall_online`.
4. Settings:
   - **Runtime**: Node
   - **Build Command**:
     ```
     npm --prefix api install && npm --prefix client install && npm --prefix client run build
     ```
   - **Start Command**:
     ```
     node api/server.js
     ```
   - **Health Check Path**: `/health`
5. Add environment variables:

   | Key | Value |
   | --- | --- |
   | `DB_URI` | your MongoDB Atlas URI |
   | `SecretOrKey` | a long random secret |
   | `CLOUDINARY_CLOUD_NAME` | your Cloudinary cloud name |
   | `CLOUDINARY_API_KEY` | your Cloudinary key |
   | `CLOUDINARY_API_SECRET` | your Cloudinary secret |
   | `CLIENT_ORIGIN` | `*` (or your frontend URL) |

6. Create the service and wait for the build.
7. Open the Render URL. The frontend and API are both live there.

> Render only auto-detects a `render.yaml` at the repository root. This file documents the exact settings for the `gabes_mall_online` subfolder, so use the manual fields above (or move and adjust the file yourself).

> Render's free plan sleeps after inactivity, so the first visit can take ~30–60 seconds. Socket.IO works while the service is awake.

---

## Option B — Vercel frontend + Render backend

Use this if you want the frontend on Vercel and the API on a separate host.

### 1. Deploy the API on Render

- **Root Directory**: `gabes_mall_online`
- **Build Command**: `npm --prefix api install`
- **Start Command**: `node api/server.js`
- **Health Check Path**: `/health`
- Environment variables: `DB_URI`, `SecretOrKey`, `CLOUDINARY_*`, `CLIENT_ORIGIN=https://YOUR-VERCEL-APP.vercel.app`
- Copy the Render URL, e.g. `https://gabes-mall-api.onrender.com`.

### 2. Deploy the frontend on Vercel

1. Go to https://vercel.com → **Add New → Project** → import the GitHub repo.
2. Set **Root Directory** to `gabes_mall_online`.
3. Vercel reads `vercel.json`:
   - Build: `npm --prefix client install && npm --prefix client run build`
   - Output: `client/build`
4. Add an environment variable **before** deploying:

   | Key | Value |
   | --- | --- |
   | `REACT_APP_API_URL` | `https://gabes-mall-api.onrender.com` |

5. Deploy. The frontend calls the Render API and connects Socket.IO to the same API URL.

> If you later change the API URL, redeploy the frontend so the build picks up the new value.

---

## Option C — Run on your PC and expose it online (no hosting account)

This runs the built app on your computer and uses a free Cloudflare quick tunnel to give it a public URL. Your PC must stay on while people use the site.

### 1. Build and start the app

From `gabes_mall_online`:

```powershell
# Build the React app for same-origin use
$env:REACT_APP_API_URL = ""
npm --prefix client install
npm --prefix client run build

# Start the API + frontend on one port
$env:PORT = "5001"
node api/server.js
```

Or double-click / run:

```bat
start-online.bat
```

### 2. Start a tunnel

Install [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/) and run:

```bash
cloudflared tunnel --url http://localhost:5001
```

Cloudflare prints a public URL such as:

```
https://random-words-here.trycloudflare.com
```

Open that URL. It serves the frontend, API, and Socket.IO through the same origin.

> Quick tunnels are temporary: the URL changes each time you restart cloudflared. For a stable URL, use a named Cloudflare tunnel or deploy to Render.

### Alternative tunnel tools

- `npx localtunnel --port 5001`
- `ngrok http 5001` (requires an ngrok account/authtoken)

---

## Environment variables reference

| Variable | Where | Required | Description |
| --- | --- | --- | --- |
| `DB_URI` | API | Yes | MongoDB connection string |
| `SecretOrKey` | API | Yes | JWT signing secret (case-sensitive) |
| `CLOUDINARY_CLOUD_NAME` | API | For uploads | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | API | For uploads | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | API | For uploads | Cloudinary API secret |
| `CLIENT_ORIGIN` | API | No | CORS origin; `*` for dev |
| `PORT` | API | No | API port (hosting platforms set it automatically) |
| `REACT_APP_API_URL` | Frontend build | No | API base URL. Leave empty for same-origin, set to the API URL for split deployment |

---

## Troubleshooting

**The site loads but products/stores are empty**
- The API cannot reach MongoDB. Check `DB_URI` and Atlas **Network Access**.
- Open `https://YOUR-API-URL/health` — it should return `{"status":"ok",...}`.

**Login/register fails**
- Make sure `SecretOrKey` is set in the API environment.
- Check that the browser can reach the API URL.

**Chat/GPS does not connect**
- Socket.IO needs a host that keeps a persistent connection. Use **Render** (single service) or **Option C**. Vercel serverless functions do not support Socket.IO.

**Images do not upload**
- Set all three Cloudinary variables.
- On Render/Vercel, environment variables must be set in the dashboard, not only in a local `.env`.

**Vercel build succeeds but API calls fail**
- Set `REACT_APP_API_URL` in Vercel to the backend URL and **redeploy**.
- Set `CLIENT_ORIGIN` on the backend to the Vercel URL.

**MongoDB Atlas connection times out**
- Add `0.0.0.0/0` to Atlas Network Access for cloud hosting (or the host's IP).
- Verify the database user and password in `DB_URI`.

---

## Security before going live

- Rotate the MongoDB and Cloudinary credentials that came with the original project archive.
- Use a long random `SecretOrKey`.
- Do not commit `.env`.
- Restrict `CLIENT_ORIGIN` to your real frontend domain once everything works.
- Consider adding rate limiting and HTTPS-only cookies/sessions for a production launch.
