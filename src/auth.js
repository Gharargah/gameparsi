import { json } from "./utils.js";

const enc = new TextEncoder();

async function hmacSign(secret, data) {
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function createAdminToken(env) {
  const payload = JSON.stringify({ u: env.ADMIN_USER, exp: Date.now() + 86400000 });
  const b64 = btoa(payload).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const sig = await hmacSign(env.JWT_SECRET, b64);
  return `${b64}.${sig}`;
}

export async function verifyAdmin(request, env) {
  const cookie = request.headers.get("cookie") || "";
  const m = cookie.match(/(?:^|;\s*)admin_token=([^;]+)/);
  if (!m) return false;
  const [b64, sig] = m[1].split(".");
  if (!b64 || !sig) return false;
  const expected = await hmacSign(env.JWT_SECRET, b64);
  if (sig !== expected) return false;
  try {
    const p = JSON.parse(atob(b64.replace(/-/g, "+").replace(/_/g, "/")));
    return p.exp > Date.now() && p.u === env.ADMIN_USER;
  } catch { return false; }
}

export async function handleLogin(request, env) {
  const body = await request.json();
  if (body.user !== env.ADMIN_USER || body.pass !== env.ADMIN_PASS) {
    return json({ ok: false, error: "invalid" }, 401);
  }
  const token = await createAdminToken(env);
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "content-type": "application/json",
      "set-cookie": `admin_token=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=86400`
    }
  });
}

export async function handleLogout() {
  return new Response(JSON.stringify({ ok: true }), {
    headers: {
      "content-type": "application/json",
      "set-cookie": "admin_token=; Path=/; HttpOnly; Max-Age=0"
    }
  });
}
