import { DurableObject } from "cloudflare:workers";
import site from "./site.js";

// Dayhue is for one person: one Durable Object holds the log, the passcode hash and the signed-in devices.
const YEAR = 400 * 24 * 3600; // longest life browsers allow a cookie, renewed on each visit
const TRIES = 5, LOCK_MS = 15 * 60 * 1000, MAX_BODY = 2_000_000;
const DOC = /^(settings|\d{4}-(0[1-9]|1[0-2]))$/;
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const sha = async s => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const same = (a, b) => { // both are hex digests of equal length
  if (!a || !b || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};
async function stretch(pass, salt) {
  const key = await crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 100000 }, key, 256));
}
const isObj = x => x !== null && typeof x === "object" && !Array.isArray(x);
// JSON merge patch: objects merge, null removes, anything else replaces.
function patch(a, b) {
  const out = isObj(a) ? { ...a } : {};
  for (const [k, v] of Object.entries(b)) {
    if (k === "__proto__") continue;
    if (v === null) delete out[k];
    else out[k] = isObj(v) ? patch(out[k], v) : v;
  }
  return out;
}
const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff", ...headers } });
const cookie = (token, age) => `dayhue=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;

export class Log extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS docs (id TEXT PRIMARY KEY, data TEXT NOT NULL)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS devices (hash TEXT PRIMARY KEY, seen INTEGER NOT NULL)");
    this.sql.exec("CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)");
  }
  meta(k) { return this.sql.exec("SELECT v FROM meta WHERE k = ?", k).toArray()[0]?.v; }
  setMeta(k, v) { this.sql.exec("INSERT INTO meta VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v", k, String(v)); }
  docs() { return Object.fromEntries(this.sql.exec("SELECT id, data FROM docs").toArray().map(r => [r.id, JSON.parse(r.data)])); }

  write(ops) {
    if (!Array.isArray(ops) || ops.length > 2000) return false;
    if (!ops.every(o => isObj(o) && typeof o.doc === "string" && DOC.test(o.doc) && (o.del === true || isObj(o.patch)))) return false;
    this.ctx.storage.transactionSync(() => {
      for (const o of ops) {
        if (o.del) { this.sql.exec("DELETE FROM docs WHERE id = ?", o.doc); continue; }
        const row = this.sql.exec("SELECT data FROM docs WHERE id = ?", o.doc).toArray()[0];
        this.sql.exec("INSERT INTO docs VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET data = excluded.data", o.doc, JSON.stringify(patch(row && JSON.parse(row.data), o.patch)));
      }
    });
    return true;
  }

  locked() { return Number(this.meta("lockedUntil") || 0) > Date.now(); }
  miss() {
    const n = Number(this.meta("misses") || 0) + 1;
    this.setMeta("misses", n >= TRIES ? 0 : n);
    if (n >= TRIES) this.setMeta("lockedUntil", Date.now() + LOCK_MS);
    return json({ error: "wrong" }, 403);
  }
  async setupOpen(code) { // each setup code works once; a new SETUP_CODE secret resets the passcode and keeps the log
    const want = this.env.SETUP_CODE;
    if (!want || typeof code !== "string") return null;
    const h = await sha("setup:" + want);
    return same(h, await sha("setup:" + code)) && this.meta("setupUsed") !== h ? h : null;
  }
  async signIn() {
    const token = random(32);
    this.sql.exec("INSERT INTO devices VALUES (?, ?)", await sha(token), Date.now());
    this.setMeta("misses", 0);
    return json({ docs: this.docs() }, 200, { "set-cookie": cookie(token, YEAR) });
  }

  async fetch(req) {
    const path = new URL(req.url).pathname, post = req.method === "POST";
    let body = {};
    if (post) {
      const text = await req.text();
      if (text.length > MAX_BODY) return json({ error: "too big" }, 413);
      try { body = JSON.parse(text); } catch { return json({ error: "bad" }, 400); }
      if (!isObj(body)) return json({ error: "bad" }, 400);
    }

    if (post && (path === "/api/setup" || path === "/api/seed" || path === "/api/login")) {
      if (this.locked()) return json({ error: "locked" }, 429);
      if (path === "/api/login") {
        const salt = this.meta("salt");
        if (!salt) return json({ error: "no passcode" }, 409);
        if (typeof body.pass !== "string" || body.pass.length > 200) return this.miss();
        return same(await stretch(body.pass, salt), this.meta("pass")) ? this.signIn() : this.miss();
      }
      const open = await this.setupOpen(body.code);
      if (!open) return this.miss();
      if (path === "/api/seed") return this.write(body.ops) ? json({ ok: true }) : json({ error: "bad" }, 400);
      if (typeof body.pass !== "string" || body.pass.length < 8 || body.pass.length > 200) return json({ error: "short" }, 400);
      const salt = random(16), pass = await stretch(body.pass, salt);
      if (this.meta("setupUsed") === open) return this.miss();
      this.ctx.storage.transactionSync(() => {
        this.setMeta("salt", salt); this.setMeta("pass", pass); this.setMeta("setupUsed", open);
        this.sql.exec("DELETE FROM devices");
      });
      return this.signIn();
    }

    const token = (req.headers.get("cookie") || "").match(/(?:^|;\s*)dayhue=([0-9a-f]{64})/)?.[1];
    const hash = token && await sha(token);
    const row = hash && this.sql.exec("SELECT seen FROM devices WHERE hash = ?", hash).toArray()[0];
    if (!row || Date.now() - row.seen > YEAR * 1000) return json({ error: "signed out" }, 401);

    if (path === "/api/logout" && post) {
      this.sql.exec("DELETE FROM devices WHERE hash = ?", hash);
      return json({ ok: true }, 200, { "set-cookie": cookie("", 0) });
    }
    if (path === "/api/log") {
      if (post && !this.write(body.ops)) return json({ error: "bad" }, 400);
      this.sql.exec("UPDATE devices SET seen = ? WHERE hash = ?", Date.now(), hash);
      return json({ docs: this.docs() }, 200, { "set-cookie": cookie(token, YEAR) });
    }
    return json({ error: "not found" }, 404);
  }
}

const HEADERS = {
  "content-security-policy": "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "x-robots-tag": "noindex, nofollow",
};
function page(req, path) {
  const file = Object.hasOwn(site, path) ? site[path] : path === "/" ? site["/index.html"] : null;
  if (!file) return new Response("Not found", { status: 404, headers: HEADERS });
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: HEADERS });
  const fresh = /html|javascript|manifest/.test(file[0]);
  return new Response(req.method === "HEAD" ? null : Uint8Array.from(atob(file[1]), c => c.charCodeAt(0)), {
    headers: { ...HEADERS, "content-type": file[0], "cache-control": fresh ? "no-cache" : "public, max-age=86400" },
  });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith("/api/")) return page(req, url.pathname);
    if (req.method !== "GET" && req.method !== "POST") return json({ error: "method" }, 405);
    // Only the app's own pages may write.
    if (req.method === "POST" && (req.headers.get("origin") !== url.origin || !(req.headers.get("content-type") || "").startsWith("application/json"))) return json({ error: "origin" }, 403);
    return env.LOG.get(env.LOG.idFromName("me")).fetch(req);
  },
};
