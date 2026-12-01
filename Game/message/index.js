import { html, json, normalizeName, normalizeMessage, randomToken, escapeHtml } from "../../src/utils.js";
import { layout } from "../../src/templates/layout.js";
import { generateQR } from "../../src/qr.js";
import { receivePage } from "./receive.js";

export default {
  async fetch(request, env, ctx, { subPath, lang, base }) {
    const url = new URL(request.url);

    // API
    if (subPath === "/api/create" && request.method === "POST") {
      const body = await request.json();
      const sender = normalizeName(body.sender || "");
      const receiver = normalizeName(body.receiver || "");
      const message = normalizeMessage(body.message || "");
      if (!sender || !receiver || !message) return json({ ok: false, error: "empty" }, 400);

      const token = randomToken(8);
      await env.GAMEPARSI_KV.put(`msg:${token}`, JSON.stringify({
        sender, receiver, message, createdAt: Date.now()
      }), { expirationTtl: 60 * 60 * 24 * 30 });

      const link = `${base}/game/message/m/${token}`;
      const qrSvg = generateQR(link);
      return json({ ok: true, token, link, qr: qrSvg });
    }

    if (subPath === "/api/verify" && request.method === "POST") {
      const body = await request.json();
      const token = (body.token || "").replace(/[^a-z0-9]/gi, "");
      const name = normalizeName(body.name || "");
      const raw = await env.GAMEPARSI_KV.get(`msg:${token}`);
      if (!raw) return json({ ok: false, error: "not_found" }, 404);
      const d = JSON.parse(raw);
      const match = d.receiver.toLowerCase() === name.toLowerCase();
      return json({ ok: match, error: match ? undefined : "wrong_name" }, match ? 200 : 403);
    }

    if (subPath.startsWith("/api/message/") && request.method === "POST") {
      const token = subPath.split("/").pop().replace(/[^a-z0-9]/gi, "");
      const raw = await env.GAMEPARSI_KV.get(`msg:${token}`);
      if (!raw) return json({ ok: false, error: "not_found" }, 404);
      const d = JSON.parse(raw);
      return json({ ok: true, sender: d.sender, message: d.message });
    }

    // صفحه دریافت پیام
    if (subPath.startsWith("/m/")) {
      const token = subPath.slice(3).replace(/[^a-z0-9]/gi, "");
      if (!token) return html("<h1>Not found</h1>", 404);
      return html(receivePage(lang, token, env));
    }

    // صفحه ساخت پیام
    return html(createPage(lang, env));
  }
};

function createPage(lang, env) {
  return layout({
    lang,
    title: "Create Message",
    platformName: env.PLATFORM_NAME || "GameParsi",
    body: `
      <section class="card stage">
        <div class="logo-emoji">✍️</div>
        <h1>${lang === "fa" ? "یه پیام مخفی بساز" : "Create a Secret Message"}</h1>
        <p class="description">${lang === "fa" ? "اسم خودت، اسم رفیقت و پیام رو بنویس." : "Write your name, your friend's name, and the message."}</p>
        <form id="createForm">
          <label class="field-label">${lang === "fa" ? "اسم تو" : "Your name"}</label>
          <input id="sender" maxlength="40" required>
          <label class="field-label">${lang === "fa" ? "اسم رفیقت" : "Friend's name"}</label>
          <input id="receiver" maxlength="40" required>
          <label class="field-label">${lang === "fa" ? "پیام" : "Message"}</label>
          <textarea id="message" maxlength="2000" required></textarea>
          <button type="submit">${lang === "fa" ? "ساخت لینک" : "Create Link"}</button>
          <p id="error" class="error"></p>
        </form>
        <div id="result" class="hidden">
          <h2>${lang === "fa" ? "لینک آماده‌ست!" : "Link is ready!"}</h2>
          <div class="share-box" id="shareLink"></div>
          <div id="qrContainer" style="margin-top:16px;display:flex;justify-content:center"></div>
          <div class="copy-row">
            <button type="button" id="copyBtn" class="secondary">${lang === "fa" ? "کپی" : "Copy"}</button>
            <a id="openBtn" class="btn" target="_blank">${lang === "fa" ? "باز کردن" : "Open"}</a>
          </div>
        </div>
      </section>
      <script>
      document.getElementById("createForm").onsubmit = async (e) => {
        e.preventDefault();
        const r = await fetch("/game/message/api/create", {
          method: "POST",
          headers: {"content-type":"application/json"},
          body: JSON.stringify({
            sender: document.getElementById("sender").value,
            receiver: document.getElementById("receiver").value,
            message: document.getElementById("message").value
          })
        });
        const d = await r.json();
        if (!d.ok) { document.getElementById("error").textContent = "خطا"; return; }
        document.getElementById("shareLink").textContent = d.link;
        document.getElementById("openBtn").href = d.link;
        document.getElementById("qrContainer").innerHTML = d.qr;
        document.getElementById("createForm").classList.add("hidden");
        document.getElementById("result").classList.remove("hidden");
        document.getElementById("copyBtn").onclick = () => navigator.clipboard.writeText(d.link);
      };
      </script>
    `
  });
}
