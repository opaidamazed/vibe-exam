// Cloudflare Worker: أكواد الدخول، تصحيح الاختبارات، تقدّم المتدرب، ولوحة المدرب.
// الإعداد: KV Namespace باسم RESULTS · Secrets: ADMIN_EMAIL و ADMIN_PASS

// مفاتيح التصحيح: اختيار من متعدد = رقم الاختيار (0..3) · صح/خطأ = 1 صح، 0 خطأ · أكمل = مصفوفة إجابات مقبولة
const KEYS = {
  1: [1,1,0,1,0,2,1,1,0,1,1,0,1,0, 1,1,0,1,0,1,1,0,1,1, 0,0,0,0,1,0],
  2: [1,0,3,0,1,1,0,2,3,0,0,0,0,0,0, 1,1,1,0,1,1,1,1,0,1, 1,0,1,3,0],
};

const grade = p =>
  p >= 90 ? ["ممتاز", "أداء رائع، فاهم المحاضرة بشكل ممتاز."] :
  p >= 75 ? ["جيد جدًا", "مستوى قوي، راجع النقاط البسيطة اللي فاتتك."] :
  p >= 60 ? ["جيد", "أساس كويس، محتاج مراجعة بعض الأجزاء."] :
  p >= 50 ? ["مقبول", "راجع المحاضرة مرة تانية وركز على الأدوات ووظيفة كل واحدة."] :
            ["يحتاج مراجعة", "محتاج تعيد المحاضرة بتركيز قبل ما نكمل."];

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
const norm = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const clean = s => String(s).toLowerCase().replace(/[\s\-_]/g, "");
const correct = (k, a) => Array.isArray(k) ? typeof a === "string" && k.some(x => clean(x) === clean(a)) : a === k;
const meta = async (env, k) => (await env.RESULTS.getWithMetadata(k)).metadata;
const student = async (env, c) => { const m = c && await meta(env, "c:" + c); return m && m.active ? m : null; };

async function listAll(env, prefix) {
  const out = [];
  let cursor;
  do {
    const r = await env.RESULTS.list({ prefix, cursor });
    out.push(...r.keys);
    cursor = r.list_complete ? undefined : r.cursor;
  } while (cursor);
  return out;
}

// دخول المدرب: 8 محاولات غلط كل 15 دقيقة لكل IP
async function admin(env, req, b) {
  const k = "f:" + (req.headers.get("CF-Connecting-IP") || "?");
  const fails = +(await env.RESULTS.get(k)) || 0;
  if (fails >= 8) return J({ error: "rate" }, 429);
  const ok = !!env.ADMIN_PASS && !!env.ADMIN_EMAIL && b.p === env.ADMIN_PASS &&
    String(b.e || "").trim().toLowerCase() === env.ADMIN_EMAIL.trim().toLowerCase();
  if (ok) return null;
  await env.RESULTS.put(k, String(fails + 1), { expirationTtl: 900 });
  return J({ error: "auth" }, 401);
}

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return J({ error: "nf" }, 404);
    if (!env.RESULTS) return J({ error: "kv" }, 500);

    let b;
    try { b = await req.json(); } catch { return J({ error: "bad" }, 400); }
    if (!b || typeof b !== "object") return J({ error: "bad" }, 400);

    if (path === "/login" || path === "/submit" || path === "/progress") {
      const code = norm(b.code), st = await student(env, code);
      if (!st) return J({ error: "code" }, 401);

      if (path === "/login") {
        const results = {}, lessons = {};
        const ids = new Set(Object.keys(KEYS));
        await Promise.all([...ids].map(async id => {
          const [r, l] = await Promise.all([meta(env, "a:" + code + ":" + id), meta(env, "p:" + code + ":" + id)]);
          if (r) results[id] = r;
          if (l) lessons[id] = l;
        }));
        return J({ name: st.name, joined: st.t, results, lessons });
      }

      const lec = String(+b.lec), key = KEYS[lec];
      if (!key) return J({ error: "bad" }, 400);

      if (path === "/progress") {
        const pk = "p:" + code + ":" + lec;
        let done = await meta(env, pk);
        if (!done) { done = { t: Date.now() }; await env.RESULTS.put(pk, "1", { metadata: done }); }
        return J({ done });
      }

      if (!Array.isArray(b.answers) || b.answers.length !== key.length) return J({ error: "bad" }, 400);
      const ak = "a:" + code + ":" + lec, prev = await meta(env, ak);
      if (prev) return J({ error: "done", result: prev }, 409);
      const wrong = [];
      let score = 0;
      key.forEach((k, i) => (correct(k, b.answers[i]) ? score++ : wrong.push(i + 1)));
      const total = key.length, pct = Math.round((score / total) * 100), [g, msg] = grade(pct);
      const t = Date.now(), used = Math.max(0, Math.round(+b.used) || 0);
      const res = { score, total, pct, grade: g, msg, used, t };
      await env.RESULTS.put(ak, "1", { metadata: res });
      await env.RESULTS.put("r:" + t + ":" + crypto.randomUUID().slice(0, 6), "1", { metadata: { name: st.name, code, lec: +lec, score, total, pct, grade: g, used, wrong, t } });
      return J(res);
    }

    if (path === "/api/data" || path === "/api/code" || path === "/api/revoke") {
      const denied = await admin(env, req, b);
      if (denied) return denied;

      if (path === "/api/data") {
        const [c, r] = await Promise.all([listAll(env, "c:"), listAll(env, "r:")]);
        return J({
          codes: c.filter(k => k.metadata).map(k => ({ code: k.name.slice(2), ...k.metadata })).sort((a, b) => b.t - a.t),
          // النتائج اللي اتحفظت بالنسخة القديمة ملهاش lec، فبتتحسب للمحاضرة الأولى
          results: r.map(k => k.metadata).filter(Boolean).map(x => ({ lec: 1, ...x })).sort((a, b) => b.t - a.t),
        });
      }

      if (path === "/api/code") {
        const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
        let code;
        do {
          code = "";
          crypto.getRandomValues(new Uint8Array(6)).forEach(x => { code += A[x % A.length]; });
        } while (await meta(env, "c:" + code));
        await env.RESULTS.put("c:" + code, "1", { metadata: { name: String(b.name || "").trim().slice(0, 60) || "متدرب", active: true, t: Date.now() } });
        return J({ code });
      }

      const k = "c:" + norm(b.code), m = await meta(env, k);
      if (!m) return J({ error: "nf" }, 404);
      await env.RESULTS.put(k, "1", { metadata: { ...m, active: !!b.active } });
      return J({ ok: true });
    }

    return J({ error: "nf" }, 404);
  },
};
