import { layout } from "../../src/templates/layout.js";
import { escapeHtml } from "../../src/utils.js";

export function receivePage(lang, token, env) {
  const isFa = lang === "fa";
  return layout({
    lang,
    title: isFa ? "یه پیام دارم" : "I Have a Message",
    platformName: env.PLATFORM_NAME || "GameParsi",
    body: `
      <section id="step1" class="card stage">
        <div class="logo-emoji">🖤</div>
        <h1>${isFa ? "یه سؤال مهم!" : "An Important Question!"}</h1>
        <p class="description">${isFa ? "اول باید بدونیم با کی طرفیم!" : "First, we need to know who you are!"}</p>
        <form id="nameForm">
          <input id="username" placeholder="${isFa ? "اسمت رو وارد کن..." : "Enter your name..."}" maxlength="40" required>
          <button type="submit">${isFa ? "ادامه" : "Continue"}</button>
          <p id="error1" class="error"></p>
        </form>
      </section>
      <section id="step2" class="card stage hidden">
        <div class="logo-emoji">🤨</div>
        <h1>${isFa ? "یه لحظه صبر کن!" : "Wait a Second!"}</h1>
        <p class="description">${isFa ? "مطمئنی که تو" : "Are you sure you are"} <strong id="confirmName"></strong> ${isFa ? "هستی؟" : "?"}</p>
        <button id="yesButton">${isFa ? "آره، خودمم!" : "Yes, that's me!"}</button>
        <button id="noButton" class="secondary">${isFa ? "نه، اشتباه شده!" : "No, wrong person!"}</button>
      </section>
      <section id="step3" class="card stage hidden">
        <div class="logo-emoji">💀</div>
        <h1>${isFa ? "خب، گوش کن!" : "Alright, listen!"}</h1>
        <div class="message">
          <h2 id="resultName"></h2>
          <p id="msgBody"></p>
          <p class="highlight" id="fromLine"></p>
        </div>
      </section>
      <script>
      const TOKEN = ${JSON.stringify(token)};
      const LANG = ${JSON.stringify(lang)};
      const $ = id => document.getElementById(id);
      const steps = [$("step1"), $("step2"), $("step3")];
      let savedName = "";
      function show(i) { steps.forEach((s, idx) => { s.classList.toggle("hidden", idx !== i); }); }
      $("nameForm").onsubmit = async (e) => {
        e.preventDefault();
        const name = $("username").value.trim();
        if (!name) return;
        const r = await fetch("/game/message/api/verify", {
          method: "POST", headers: {"content-type":"application/json"},
          body: JSON.stringify({ token: TOKEN, name })
        });
        const d = await r.json();
        if (!d.ok) { $("error1").textContent = LANG === "fa" ? "اسم اشتباهه!" : "Wrong name!"; return; }
        savedName = name;
        $("confirmName").textContent = name;
        show(1);
      };
      $("yesButton").onclick = async () => {
        const r = await fetch("/game/message/api/message/" + TOKEN, { method: "POST" });
        const d = await r.json();
        if (!d.ok) return;
        $("resultName").textContent = savedName + (LANG === "fa" ? " عزیز،" : ",");
        $("msgBody").textContent = d.message;
        $("fromLine").textContent = (LANG === "fa" ? "از طرف " : "From ") + d.sender;
        show(2);
      };
      $("noButton").onclick = () => { $("username").value = ""; show(0); };
      </script>
    `
  });
}
