# Vercel deployment (frontend)

## Project settings

| Setting | Value |
|---------|-------|
| **Root Directory** | `frontend` |
| **Framework** | Vite |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

## Environment variables (required)

Set these in **Vercel → Settings → Environment Variables**, then **redeploy**:

```
VITE_API_URL=https://face-final-backend-6.onrender.com
VITE_SOCKET_URL=https://face-final-backend-6.onrender.com
```

> **Do NOT** set `VITE_API_URL` to your Vercel URL (e.g. `https://your-app.vercel.app`).  
> That causes **404 errors** because Vercel has no `/api` routes — the API runs on Render.

## After changing env vars

Vite bakes env vars in at **build time**. You must trigger a new deployment after editing them.

## Verify

1. Open your Vercel site → Sign in
2. Open DevTools → Network tab
3. API calls should go to `face-final-backend-6.onrender.com/api/...`
4. They should **not** go to `your-app.vercel.app/api/...`

## Common 404 causes

| Symptom | Fix |
|---------|-----|
| Requests to `*.vercel.app/api/...` | Set `VITE_API_URL` to Render backend URL |
| `/socket.io/` 404 on Vercel | Set `VITE_SOCKET_URL` to Render backend URL |
| Page refresh 404 on `/history` | Ensure `vercel.json` is deployed (SPA rewrite) |
| `/favicon.ico` 404 | Harmless — fixed with `public/favicon.svg` |
