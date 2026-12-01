
<div align="center">

<img src="public/logo.svg" width="90" alt="GameParsi Logo">

# 🎮 GameParsi

**A bilingual mini-games platform on Cloudflare Workers**

Built with ❤️ by **Argneshin** · Coded by **AsliCode**

[![Website](https://img.shields.io/badge/🌐_Live_Site-gameparsi.r.rrast.ir-ff4545?style=for-the-badge)](https://gameparsi.r.rrast.ir)
[![Persian Docs](https://img.shields.io/badge/🇮🇷_Persian_Docs-README.fa.md-2ea44f?style=for-the-badge)](README.fa.md)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/YOUR_USERNAME/gameparsi)

**Version:** `v2.0.0` · **Released:** 2025-12-01

</div>

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🌐 **Bilingual** | Full RTL/LTR support — Persian & English |
| ⚡ **Cloudflare Workers** | Runs on the edge, globally distributed |
| 🗄️ **Auto KV** | KV namespace created automatically on deploy |
| 🎮 **Modular Games** | Add a new game = drop a folder in `Game/` |
| 🔗 **QR Sharing** | Every share link gets a scannable QR code |
| 🛡️ **Admin Panel** | Login-protected panel to view/delete messages |
| 🔤 **Self-hosted Fonts** | Vazirmatn + Inter, zero Google requests |
| 📱 **Responsive** | Mobile-first, accessible, dark theme |
| ⏳ **Auto-expiry** | Messages deleted after 30 days |
| 🔒 **Privacy-first** | No tracking, no analytics, no accounts |

---

## 🚀 Deploy in One Click

Click the badge above. Cloudflare will ask for:

| Variable | Description | Example |
|----------|-------------|---------|
| `ADMIN_USER` | Admin panel username | `admin` |
| `ADMIN_PASS` | Admin panel password (strong!) | `my-S3cret-Pass!` |
| `PLATFORM_NAME` | Your platform name | `GameParsi` |
| `JWT_SECRET` | Random hex for session signing | `openssl rand -hex 32` |

**KV namespace is created automatically.** No manual setup needed.

After deploy, your site lives at:
```

https://<your-worker-name>.<your-subdomain>.workers.dev

```

### 🌍 Custom Domain (optional)

After deployment:
1. Go to **Cloudflare Dashboard → Workers & Pages → your-worker**
2. **Settings → Domains & Routes → Add Custom Domain**
3. Point your domain's DNS to Cloudflare

The app auto-detects the request origin — no `BASE_URL` config needed.

---

## 🎮 Adding a New Game

```bash
# 1. Copy the template
cp -r Game/_template Game/my-game

# 2. Edit metadata
#    Game/my-game/meta.json  → title, description, icon

# 3. Write your game logic
#    Game/my-game/index.js   → export default { fetch() {} }

# 4. Deploy — that's it!
npm run deploy
```

The home page auto-discovers new games: `npm run deploy` (and `npm run dev`) regenerates `src/games.generated.js`, a static registry that Wrangler's esbuild bundler can actually resolve and bundle. No changes to `src/index.js` needed.

Game module contract

```js
// Game/my-game/index.js
export default {
  async fetch(request, env, ctx, { subPath, lang, base }) {
    // subPath  → path after /game/my-game (e.g. "/api/foo")
    // lang     → "fa" | "en"
    // base     → full origin URL
    return new Response("Hello!");
  }
};
```

---

🛠️ Local Development

```bash
# Install
npm install

# Copy env template
cp .dev.vars.example .dev.vars
# then edit .dev.vars with your values

# Create a local KV namespace (for dev)
npx wrangler kv namespace create GAMEPARSI_KV --preview

# Run
npm run dev
# → http://localhost:8787
```

---

📁 Project Structure

See STRUCTURE.md for the full tree.

```
gameparsi/
├── Game/                    ← 🎮 Game modules (add yours here!)
│   ├── _template/           ← 📋 Copy this for new games
│   └── message/             ← 💬 "I Have a Message" game
├── public/                  ← 📦 Static assets
│   ├── logo.svg
│   └── fonts/
├── src/                     ← ⚙️ Worker core
│   ├── index.js             ← Router
│   ├── auth.js              ← Admin JWT
│   ├── i18n.js              ← Translations
│   ├── qr.js                ← QR generator
│   ├── utils.js
│   └── templates/
├── wrangler.toml
├── package.json
└── README.md
```

---

🧱 Stack

· Runtime: Cloudflare Workers (V8 isolates)
· Storage: Cloudflare KV (auto-provisioned)
· Assets: Cloudflare Workers Static Assets
· Frontend: Vanilla JS + HTML + CSS (no build step)
· Fonts: Vazirmatn & Inter (self-hosted, variable)

---

🔐 Security

· Admin sessions use HMAC-signed tokens (stateless, no DB)
· Cookies are HttpOnly + SameSite=Strict
· Message links use 8-char random tokens (62^8 ≈ 218 trillion combos)
· Name verification prevents unauthorized reads
· Messages auto-expire after 30 days

---

📊 Rate Limits (Free Tier)

Resource Free Limit This Project
Worker requests 100k/day Usually < 1k
KV reads 100k/day 2 per message view
KV writes 1k/day 1 per message created
KV storage 1 GB ~1 KB per message

Plenty for personal use. Upgrade only if you go viral 😄

---

🤝 Contributing

1. Fork the repo
2. Create a game in Game/your-game/
3. Test locally: npm run dev
4. Open a PR

Game ideas welcome: Truth or Dare, Would You Rather, Secret Santa, Rate My Day, etc.

---

📄 License

GPL-3.0 © Argneshin · Coded by AsliCode

---

<div align="center">

Made with 🖤 for the Persian dev community

🇮🇷 Persian Docs · 📁 Structure · 🚀 Deploy

</div>

