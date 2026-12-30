# ᱛᱟᱞᱟᱢᱟᱭ · Talamai

A responsive, accessible, aesthetically refined **Santali AI chat** website powered by **NVIDIA Nemotron Free API** (with optional **Gemini API** fallback), called strictly from the Node.js backend.

## Highlights

- **Multilingual input, Santali-only output**: Accepts messages in Santali (**Ol Chiki** or **Roman**), **English**, **Bengali (বাংলা)**, or **Hindi (हिन्दी)**. Every reply is returned strictly in Santali as structured JSON (`{"olchiki": "...", "roman": "..."}`) with matching meaning and wording.
- **NVIDIA Nemotron Free API features**:
  - **Model selector**: Switch between curated free models (`Super VL 120B` for vision + thinking, `Ultra 550B` for deep reasoning, and `Lightning 30B` for fast chat)
  - **Image understanding (Vision)**: Upload or paste screenshots/photos (`PNG`, `JPEG`, `WebP`, `GIF` up to 4 MB) and ask questions about them in Santali (`Super VL 120B`)
  - **Thinking mode**: Toggle step-by-step reasoning (`On / Off`) and expand the collapsible `ᱩᱭᱦᱟᱹᱨ ᱧᱮᱞ ᱢᱮ · Show thinking` trace inside replies
  - **Stop generating**: Cancel long responses cleanly anytime
- **Refined Santal-inspired UI**: Minimal layout with subtle *Sohrai* geometric motifs, warm terracotta, forest green, and off-white palette in both **Light** and **Dark** modes.
- **Self-hosted multilingual typography**: Locally bundled `Noto Sans Ol Chiki`, `Inter`, `Noto Sans Bengali`, and `Noto Sans Devanagari` fonts with adjustable text size (`A-` / `A` / `A+` / `A++`).
- **Complete feature set**:
  - Welcome screen with bilingual suggested prompts
  - Dual-script chat bubbles with individual & copy-both buttons
  - Display mode toggle: **ᱚᱞ ᱪᱤᱠᱤ** (Ol Chiki) / **Roman** / **ᱵᱟᱱᱟᱨ · Both**
  - Collapsible on-screen **Ol Chiki keyboard** (traditional 5×6 letter matrix, modifiers & punctuation, Ol Chiki digits, toggleable Roman phonetic hints, cursor-aware insertion)
  - Clear chat with accessible inline confirmation
  - Bilingual interface labels, animated loading indicator, and friendly error messages with Retry

## Quick Start (Local)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Get a free prototyping key from [NVIDIA Build](https://build.nvidia.com) (starts with `nvapi-`), then:
   ```bash
   cp .env.example .env
   ```
   ```env
   AI_PROVIDER=nvidia
   NVIDIA_API_KEY=nvapi-your_key_here
   NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1
   NVIDIA_MODEL=nvidia/nemotron-3.5-super-vl-120b-a12b
   NVIDIA_ENABLE_THINKING=true
   NVIDIA_MAX_TOKENS=4096
   PORT=8080
   ```
   *(Optional Gemini API support: set `AI_PROVIDER=gemini`, `GEMINI_API_KEY`, and `GEMINI_MODEL=gemini-3.8-flash`.)*
   > Never commit `.env` or expose API keys to the frontend. All model calls happen exclusively in `server.js`.

3. **Build & run**
   ```bash
   npm run build
   npm start
   ```

4. **Development mode (hot reload)**
   Run in two terminals:
   ```bash
   npm run dev:server   # Express API on :8080
   npm run dev          # Vite frontend on :5173 (proxies /api -> :8080)
   ```

## Deploy with GitHub

1. **Create a new GitHub repository** and push this folder:
   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

2. **Option A — GitHub Pages (Frontend) + Hosted Backend (`server.js`)**
   GitHub Pages only serves static files, so `server.js` must stay on a Node.js host (such as Google Cloud Run, Render, Railway, or Fly.io) to keep your API key secret while keeping everything identical.
   - In your GitHub repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
   - In **Settings → Secrets and variables → Actions → Variables**, add:
     - `VITE_API_BASE_URL` = your backend URL (e.g. `https://your-backend.run.app`, no trailing slash)
   - On your backend host, set:
     - `CORS_ALLOWED_ORIGIN` = `https://<your-username>.github.io`
   - Push to `main` (or trigger **Actions → Build and Deploy to GitHub Pages** manually). The included workflow (`.github/workflows/deploy-pages.yml`) verifies `server.js`, builds `dist/` with relative asset paths, and deploys to GitHub Pages automatically.

3. **Option B — Full-Stack Host Connected to GitHub**
   Connect your GitHub repository directly to Google Cloud Run, Render, Railway, or Fly.io with:
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start`
   - **Environment Variables:** `AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_MODEL` (or NVIDIA equivalents)

## Project Structure

```text
├── .github/workflows/deploy-pages.yml # GitHub Actions build & Pages deploy
├── server.js                          # Express backend (Gemini + optional NVIDIA API + CORS)
├── index.html                         # Meta, favicon & root mount
├── vite.config.js                     # Vite config (relative base path + /api dev proxy)
├── .env.example                       # Environment variables template (no secrets)
├── src/
│   ├── main.jsx                       # React entry point & bundled @fontsource fonts
│   ├── App.jsx                        # Main chat shell, state, keyboard & API integration
│   ├── index.css                      # Vanilla CSS design system (light/dark tokens)
│   ├── data/
│   │   ├── i18n.js                    # Bilingual Ol Chiki + Roman interface copy & prompts
│   │   └── olchiki.js                 # Authentic Ol Chiki U+1C50–U+1C7F keyboard layout
│   └── components/
│       ├── Header.jsx                 # Top bar, script toggle, size, theme, clear chat
│       ├── WelcomeScreen.jsx          # Welcome hero & suggested prompts
│       ├── MessageBubble.jsx          # Dual-script bubbles & copy actions
│       ├── OlChikiKeyboard.jsx        # Collapsible on-screen Ol Chiki keyboard drawer
│       └── SantalMotifs.jsx           # Subtle Sohrai frieze, emblem & diamond dividers
```

## API Endpoints

- `GET /api/health` — Returns `{ status, provider, apiKeyConfigured, modelConfigured }` without exposing secrets.
- `POST /api/chat` — Accepts `{ message, history }`, applies the Santali language system instruction, and returns `{ olchiki, roman }`.
