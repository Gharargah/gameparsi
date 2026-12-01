import { layout } from "./layout.js";
import { escapeHtml } from "../utils.js";

export function homePage(lang, games, env) {
  const isFa = lang === "fa";
  const cards = games.map(g => {
    const title = g.title?.[lang] || g.title?.fa || g.name;
    const desc = g.description?.[lang] || g.description?.fa || "";
    return `
      <a class="game-card" href="/game/${g.name}?lang=${lang}">
        <span class="game-icon">${g.icon || "🎮"}</span>
        <span class="game-info">
          <strong>${escapeHtml(title)}</strong>
          <small>${escapeHtml(desc)}</small>
        </span>
      </a>`;
  }).join("");

  return layout({
    lang,
    title: isFa ? "بازی‌ها" : "Games",
    platformName: env.PLATFORM_NAME || "GameParsi",
    body: `
      <section class="card stage">
        <h1>${isFa ? "بازی‌های پلتفرم" : "Platform Games"}</h1>
        <p class="description">${isFa ? "یه بازی انتخاب کن!" : "Pick a game!"}</p>
        <div class="game-grid">${cards || `<p style="color:#666">${isFa ? "هنوز بازی‌ای اضافه نشده" : "No games yet"}</p>`}</div>
      </section>
    `
  });
}
