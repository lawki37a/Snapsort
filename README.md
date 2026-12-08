# SnapSort — AI Screenshot Organizer (PWA)

A mobile-first Progressive Web App that sorts your phone screenshots into smart folders using Gemini Vision, with local IndexedDB storage, SHA-256 duplicate detection, full-text search, a Needs Review queue, and ZIP export.

## Deploy to Cloudflare Pages (Fastest — Drag & Drop)
1. Go to [dash.cloudflare.com](https://dash.cloudflare.com/) -> **Workers & Pages** -> **Create** -> **Pages** -> **Direct Upload**.
2. Upload the `snapsort-deploy.zip` file directly (or the unzipped folder).
3. Click **Deploy site** to get your live HTTPS `*.pages.dev` URL.

## Deploy to GitHub Pages
1. Create a new public repository on GitHub (e.g. `snapsort`).
2. Upload `index.html`, `manifest.json`, `sw.js`, `icon-192.png`, and `icon-512.png` to the root of the repository.
3. Go to **Settings -> Pages**, choose **Deploy from a branch** (`main`, `/ (root)`), and click **Save**.
4. Open `https://<your-username>.github.io/snapsort/` on your phone and tap **Install app** / **Add to Home Screen**.

## Setup
Open **Settings** inside SnapSort and paste your Gemini API key (stored locally in your browser's `localStorage` — never committed to GitHub).
