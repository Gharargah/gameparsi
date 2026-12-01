export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" }
  });

export const html = (body, status = 200) =>
  new Response(body, {
    status,
    headers: { "content-type": "text/html; charset=utf-8" }
  });

export const normalizeName = (s = "") =>
  s.normalize("NFC").replace(/\s+/gu, " ").trim();

export const normalizeMessage = (s = "") =>
  s.normalize("NFC").replace(/\r\n/g, "\n").trim();

export const escapeHtml = (s = "") =>
  s.replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

export function randomToken(len = 8) {
  const a = "abcdefghijkmnpqrstuvwxyz23456789";
  const b = crypto.getRandomValues(new Uint8Array(len));
  let o = "";
  for (let i = 0; i < len; i++) o += a[b[i] % a.length];
  return o;
}

export const pickLang = (request, url) => {
  const q = url.searchParams.get("lang");
  if (q === "en" || q === "fa") return q;
  const c = request.headers.get("cookie") || "";
  const m = c.match(/(?:^|;\s*)lang=(fa|en)/);
  if (m) return m[1];
  const al = request.headers.get("accept-language") || "";
  return /^en/i.test(al) ? "en" : "fa";
};

export const getBaseUrl = (request) => {
  const u = new URL(request.url);
  return u.origin;
};
