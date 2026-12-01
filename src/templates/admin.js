import { layout } from "./layout.js";

export function adminPage(lang, env, base) {
  const isFa = lang === "fa";
  return layout({
    lang,
    title: isFa ? "پنل مدیریت" : "Admin Panel",
    platformName: env.PLATFORM_NAME || "GameParsi",
    body: `
      <section class="card">
        <h1>${isFa ? "پنل مدیریت" : "Admin Panel"}</h1>
        <p class="description">${isFa ? "لیست پیام‌های ساخته‌شده" : "List of created messages"}</p>
        <div id="msgList"></div>
        <button id="logoutBtn" class="secondary" style="margin-top:20px">
          ${isFa ? "خروج" : "Logout"}
        </button>
      </section>
      <script>
      async function load() {
        const r = await fetch("/api/admin/messages");
        const d = await r.json();
        if (!d.ok) return;
        document.getElementById("msgList").innerHTML = d.messages.map(m => \`
          <div class="message" style="margin-top:12px">
            <p><strong>\${m.sender}</strong> → <strong>\${m.receiver}</strong></p>
            <p style="font-size:12px;color:#888">\${new Date(m.createdAt).toLocaleString()}</p>
            <p>\${m.message}</p>
            <button class="secondary" style="margin-top:10px;font-size:12px" onclick="del('\${m.token}')">
              ${isFa ? "حذف" : "Delete"}
            </button>
          </div>
        \`).join("") || "<p style='color:#666'>خالی</p>";
      }
      window.del = async (token) => {
        if (!confirm("حذف شود؟")) return;
        await fetch("/api/admin/delete/" + token, { method: "DELETE" });
        load();
      };
      document.getElementById("logoutBtn").onclick = async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        location.reload();
      };
      load();
      </script>
    `
  });
}
