# Deployment Guide — Vercel (Free Hosting) & Future Oracle VPS

## 1. Free Hosting on Vercel (Current Setup — Same Pattern as `pondy-app`)

`sankalp` is a zero-backend static Vite + React + Tailwind v4 SPA (`vercel.json` included with SPA fallback rewrites).

1. Push this repository to GitHub (already linked to `origin`).
2. Go to [vercel.com/new](https://vercel.com/new) and sign in with GitHub.
3. Import the `HarieshR/sankalp` repository:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**. Every future `git push` to `main` automatically deploys to production for free.

---

## 2. Future Migration to Oracle VPS (`/opt/sankalp` via SSH)

When you are ready to host on your Oracle VPS (`oracle-vps`, configured in `C:\Users\saiha\.ssh\config`):

### Option A: Docker + Nginx on Oracle VPS

```bash
ssh oracle-vps "sudo mkdir -p /opt/sankalp && sudo chown ubuntu:ubuntu /opt/sankalp"
ssh oracle-vps "cd /opt/sankalp && git clone https://github.com/HarieshR/sankalp.git . || git pull"
ssh oracle-vps "cd /opt/sankalp && docker build -t sankalp-web . && docker stop sankalp-web || true && docker rm sankalp-web || true && docker run -d --name sankalp-web --restart unless-stopped -p 8080:80 sankalp-web"
```

### Option B: Direct Static Nginx Build on Oracle VPS

```bash
npm run build
scp -r dist/* oracle-vps:/var/www/sankalp/
```

Pair with Caddy or Nginx reverse proxy for automatic Let's Encrypt HTTPS on your custom domain (e.g., `sankalp.app` or `sankalp.in`).
