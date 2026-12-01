import { html, json, pickLang, getBaseUrl } from "./utils.js";
import { verifyAdmin, handleLogin, handleLogout } from "./auth.js";
import { homePage } from "./templates/home.js";
import { adminPage } from "./templates/admin.js";
import { layout } from "./templates/layout.js";
// رجیستری استاتیک بازی‌ها — ساخته‌شده از پوشه Game/ توسط scripts/generate-games.mjs
// (Wrangler با esbuild باندل می‌کنه و import.meta.glob مخصوص Vite است)
import { games } from "./games.generated.js";

function getGames() {
  return games.map(({ name, meta }) => ({ name, ...meta }));
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const lang = pickLang(request, url);
    const base = getBaseUrl(request);

    // ===== API =====
    if (path === "/api/admin/login" && request.method === "POST")
      return handleLogin(request, env);
    if (path === "/api/admin/logout" && request.method === "POST")
      return handleLogout();

    if (path === "/api/admin/messages" && request.method === "GET") {
      if (!await verifyAdmin(request, env)) return json({ error: "unauthorized" }, 401);
      const list = await env.GAMEPARSI_KV.list({ prefix: "msg:" });
      const keys = list.keys.map(k => k.name.replace("msg:", ""));
      const messages = await Promise.all(keys.map(async (t) => {
        const raw = await env.GAMEPARSI_KV.get(`msg:${t}`);
        if (!raw) return null;
        return { token: t, ...JSON.parse(raw) };
      }));
      return json({ ok: true, messages: messages.filter(Boolean) });
    }

    if (path.startsWith("/api/admin/delete/") && request.method === "DELETE") {
      if (!await verifyAdmin(request, env)) return json({ error: "unauthorized" }, 401);
      const token = path.split("/").pop();
      await env.GAMEPARSI_KV.delete(`msg:${token}`);
      return json({ ok: true });
    }

    // ===== بازی‌ها (داینامیک) =====
    const gameMatch = path.match(/^\/game\/([^/]+)(\/.*)?$/);
    if (gameMatch) {
      const gameName = gameMatch[1];
      const subPath = gameMatch[2] || "/";
      const game = games.find((g) => g.name === gameName);
      if (!game) return html(homePage(lang, getGames(), env), 404);
      return game.module.fetch(request, env, ctx, { subPath, lang, base });
    }

    // ===== پنل ادمین =====
    if (path === "/admin") {
      if (!await verifyAdmin(request, env)) {
        return html(adminLoginPage(lang, env), 200);
      }
      return html(adminPage(lang, env, base));
    }

    // ===== صفحه اصلی =====
    if (path === "/" || path === "") {
      return html(homePage(lang, getGames(), env));
    }

    return html(homePage(lang, getGames(), env), 404);
  }
};

// صفحه لاگین ادمین (ساده)
function adminLoginPage(lang, env) {
  return layout({
    lang,
    title: "Admin",
    platformName: env.PLATFORM_NAME || "GameParsi",
    body: `
      <section class="card">
        <h1>پنل مدیریت</h1>
        <p class="description">برای دسترسی رمز و یوزر رو وارد کن.</p>
        <form id="loginForm">
          <input id="user" placeholder="نام کاربری" autocomplete="username">
          <input id="pass" type="password" placeholder="رمز عبور" autocomplete="current-password">
          <button type="submit">ورود</button>
          <p id="err" class="error"></p>
        </form>
        <script>
        document.getElementById("loginForm").onsubmit = async (e) => {
          e.preventDefault();
          const r = await fetch("/api/admin/login", {
            method: "POST",
            headers: {"content-type":"application/json"},
            body: JSON.stringify({
              user: document.getElementById("user").value,
              pass: document.getElementById("pass").value
            })
          });
          if (r.ok) location.reload();
          else document.getElementById("err").textContent = "یوزر یا رمز اشتباهه!";
        };
        </script>
      </section>
    `
  });
}
