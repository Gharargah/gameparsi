import { escapeHtml } from "../utils.js";

const LOGO_SVG = `<svg width="34" height="34" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="34" height="34" rx="10" fill="url(#g)"/>
  <path d="M11 23L17 11L23 23H18.5L17 19.5L15.5 23H11Z" fill="white"/>
  <circle cx="17" cy="9" r="2" fill="white"/>
  <defs><linearGradient id="g" x1="0" y1="0" x2="34" y2="34">
    <stop stop-color="#ff4545"/><stop offset="1" stop-color="#7a0c0c"/>
  </linearGradient></defs>
</svg>`;

export function layout({ lang, title, body, platformName = "GameParsi" }) {
  const isFa = lang === "fa";
  const dir = isFa ? "rtl" : "ltr";
  const other = isFa ? "en" : "fa";

  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#080808">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<title>${escapeHtml(title)} — ${escapeHtml(platformName)}</title>
<link rel="preload" href="/fonts/Vazirmatn-variable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/Inter-variable.woff2" as="font" type="font/woff2" crossorigin>
<style>
@font-face {
  font-family: 'Vazirmatn';
  font-weight: 100 900;
  font-display: swap;
  src: url('/fonts/Vazirmatn-variable.woff2') format('woff2-variations');
}
@font-face {
  font-family: 'Inter';
  font-weight: 100 900;
  font-display: swap;
  src: url('/fonts/Inter-variable.woff2') format('woff2-variations');
}
:root {
  color-scheme: dark;
  --bg: #080808; --panel: #151515; --border: #303030;
  --muted: #929292; --red: #ff4545; --white: #f5f5f5;
  --font: ${isFa ? "'Vazirmatn'" : "'Inter'"}, 'Tahoma', 'Arial', system-ui, sans-serif;
}
* { margin:0; padding:0; box-sizing:border-box; }
body {
  min-height:100dvh; display:flex; flex-direction:column;
  background:var(--bg); color:var(--white);
  font-family:var(--font); overflow-x:hidden;
}
.bg-glow { position:fixed; border-radius:50%; filter:blur(120px); pointer-events:none; z-index:0; }
.bg-glow-1 { width:300px;height:300px;background:#8b0000;opacity:.18;top:-130px;right:-100px; }
.bg-glow-2 { width:300px;height:300px;background:#555;opacity:.12;bottom:-120px;left:-100px; }

.site-header {
  position:sticky; top:0; z-index:20; display:flex; align-items:center;
  justify-content:space-between; padding:14px 20px;
  background:rgba(8,8,8,.85); backdrop-filter:blur(12px);
  border-bottom:1px solid var(--border);
}
.brand { display:flex; align-items:center; gap:10px; text-decoration:none; color:var(--white); }
.brand-text { display:flex; flex-direction:column; line-height:1.1; }
.brand-text strong { font-size:13px; font-weight:800; }
.brand-text small { font-size:10px; color:var(--muted); }
.lang-switch {
  padding:8px 14px; border:1px solid var(--border); border-radius:10px;
  background:#111; color:var(--white); text-decoration:none;
  font-size:12px; font-weight:700;
}
.container { flex:1; width:100%; max-width:520px; margin:0 auto; padding:32px 20px; }
.site-footer { text-align:center; padding:22px; color:#666; font-size:12px; border-top:1px solid #1a1a1a; }
.card {
  padding:32px 24px; background:rgba(20,20,20,.96);
  border:1px solid var(--border); border-radius:22px;
  text-align:center; box-shadow:0 20px 80px #000;
}
.logo-emoji { font-size:36px; margin-bottom:16px; }
h1 { font-size:clamp(20px,5vw,25px); font-weight:900; margin-bottom:12px; }
.description { font-size:13px; color:var(--muted); margin-bottom:24px; line-height:2.2; }
input, textarea {
  display:block; width:100%; padding:15px; border:1px solid #383838;
  border-radius:12px; outline:none; background:#101010; color:#fff;
  font-family:inherit; font-size:14px;
}
input { text-align:center; } textarea { min-height:110px; resize:vertical; text-align:start; }
input:focus, textarea:focus { border-color:#999; box-shadow:0 0 0 3px #ffffff12; }
label.field-label { display:block; text-align:start; margin:14px 4px 6px; font-size:12px; font-weight:700; color:#bbb; }
button, .btn {
  display:block; width:100%; min-height:49px; margin-top:13px; padding:12px;
  border:1px solid transparent; border-radius:12px; background:#eee; color:#080808;
  font-family:inherit; font-size:14px; font-weight:800; cursor:pointer;
  text-decoration:none; text-align:center;
}
button:hover, .btn:hover { background:#fff; transform:translateY(-2px); }
.secondary { background:#242424; color:#fff; border-color:#393939; }
.secondary:hover { background:#333; }
.hidden { display:none !important; }
.stage { animation:appear .45s ease both; }
@keyframes appear { from { opacity:0; transform:translateY(15px); } to { opacity:1; transform:none; } }
.message { padding:23px 18px; background:#101010; border:1px solid #333; border-radius:15px; margin-top:20px; text-align:start; }
.message p { color:#ddd; font-size:14px; line-height:2.3; margin-top:10px; white-space:pre-wrap; }
.message .highlight { color:var(--red); font-weight:800; }
.error { min-height:22px; margin-top:10px; color:#ff6969; font-size:12px; }
.share-box { margin-top:18px; padding:14px; background:#0d0d0d; border:1px dashed #3a3a3a; border-radius:12px; font-family:monospace; font-size:12px; color:#9cf; word-break:break-all; direction:ltr; }
.copy-row { display:flex; gap:8px; margin-top:10px; }
.copy-row button { margin-top:0; }
.game-grid { display:grid; gap:14px; margin-top:22px; }
.game-card { display:flex; align-items:center; gap:16px; padding:18px; background:#131313; border:1px solid var(--border); border-radius:16px; text-decoration:none; color:var(--white); }
.game-card:hover { background:#1b1b1b; border-color:#555; }
.game-icon { font-size:26px; width:50px; height:50px; display:grid; place-items:center; background:#1f1f1f; border-radius:12px; }
.game-info { flex:1; text-align:start; }
.game-info strong { display:block; font-size:14px; font-weight:800; }
.game-info small { font-size:12px; color:var(--muted); }
</style>
</head>
<body>
<div class="bg-glow bg-glow-1"></div>
<div class="bg-glow bg-glow-2"></div>

<header class="site-header">
  <a href="/?lang=${lang}" class="brand">
    ${LOGO_SVG}
    <span class="brand-text">
      <strong>${escapeHtml(platformName)}</strong>
      <small>Argneshin</small>
    </span>
  </a>
  <a href="?lang=${other}" class="lang-switch">${isFa ? "English" : "فارسی"}</a>
</header>

<main class="container">${body}</main>

<footer class="site-footer">© Argneshin · Coded by AsliCode</footer>
</body>
</html>`;
}
