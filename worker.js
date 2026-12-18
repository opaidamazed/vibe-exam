// Cloudflare Worker v2: أكواد دخول + تصحيح الاختبارات + لوحة المدرب
// Bindings: RESULTS (KV) · Secret: ADMIN_PASS
// لوحة المدرب: https://<worker>/admin?p=ADMIN_PASS

const KEYS = {
  1: [1,1,0,1,0,2,1,1,0,1,1,0,1,0, 1,1,0,1,0,1,1,0,1,1, 0,0,0,0,1,0]
};

const grade = p =>
  p >= 90 ? ["ممتاز", "أداء رائع، فاهم المحاضرة بشكل ممتاز."] :
  p >= 75 ? ["جيد جدًا", "مستوى قوي، راجع النقاط البسيطة اللي فاتتك."] :
  p >= 60 ? ["جيد", "أساس كويس، محتاج مراجعة بعض الأجزاء."] :
  p >= 50 ? ["مقبول", "راجع المحاضرة مرة تانية وركز على الأدوات ووظيفة كل واحدة."] :
  ["يحتاج مراجعة", "محتاج تعيد المحاضرة بتركيز قبل ما نكمل."];

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, GET, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
const norm = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const active = async (env, c) => { const r = await env.RESULTS.getWithMetadata("c:" + c); return r.metadata && r.metadata.active ? r.metadata : null; };

const ADMIN = `<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>لوحة المدرب</title>
<style>*{box-sizing:border-box}body{font:16px/1.7 system-ui,sans-serif;background:#0d1020;color:#f4f2ff;max-width:1000px;margin:auto;padding:24px}h1{margin:0 0 4px}h2{margin:34px 0 10px}p,small{color:#9a9cc4}form{display:flex;gap:10px;flex-wrap:wrap}input{flex:1;min-width:200px;background:#ffffff10;border:1.5px solid #ffffff30;border-radius:12px;color:#f4f2ff;font:inherit;padding:10px 14px}button{background:#ffd166;color:#0d1020;border:0;border-radius:12px;font:inherit;font-weight:700;padding:8px 18px;cursor:pointer}td button{background:transparent;color:#ffb0a0;border:1px solid #ffffff30;padding:2px 12px;font-weight:500}.w{overflow-x:auto}table{width:100%;border-collapse:collapse;min-width:640px}th,td{text-align:right;padding:10px 8px;border-bottom:1px solid #ffffff20;vertical-align:top}th{color:#9a9cc4;font-weight:500}.code{font:700 18px monospace;letter-spacing:.1em;direction:ltr;text-align:right;color:#ffd166}#msg{margin-top:12px;color:#06d6a0;font-weight:700}</style>
<h1>لوحة المدرب</h1><p id="st"></p>
<h2>إنشاء كود لمتدرب</h2><form id="f"><input id="n" placeholder="اسم المتدرب" maxlength="60"><button>إنشاء كود</button></form><div id="msg"></div>
<h2>المتدربون</h2><div class="w"><table><thead><tr><th>الاسم</th><th>الكود</th><th>الحالة</th><th></th></tr></thead><tbody id="ct"></tbody></table></div>
<h2>النتائج</h2><div class="w"><table><thead><tr><th>المتدرب</th><th>المحاضرة</th><th>الدرجة</th><th>التقييم</th><th>الوقت</th><th>الأسئلة الغلط</th></tr></thead><tbody id="rt"></tbody></table></div>
<script>
const p=new URLSearchParams(location.search).get("p"),$=i=>document.getElementById(i);
const P=(u,b)=>fetch(u,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({p,...b})}).then(r=>r.json());
const row=(t,cells)=>{const r=document.createElement("tr");cells.forEach(c=>{const d=document.createElement("td");if(c instanceof Node)d.append(c);else if(c&&c.cls){d.className=c.cls;d.textContent=c.t}else d.textContent=c;r.append(d)});t.append(r)};
async function load(){
 const d=await(await fetch("/api/data?p="+encodeURIComponent(p))).json();
 const ct=$("ct");ct.innerHTML="";
 d.codes.forEach(c=>{const b=document.createElement("button");b.textContent=c.active?"إيقاف":"تفعيل";b.onclick=async()=>{await P("/api/revoke",{code:c.code,active:!c.active});load()};row(ct,[c.name,{cls:"code",t:c.code},c.active?"نشط":"موقوف",b])});
 const rt=$("rt");rt.innerHTML="";
 d.results.forEach(r=>{const dt=new Date(r.t).toLocaleString("ar-EG",{timeZone:"Africa/Cairo"});const n=document.createElement("span");n.textContent=r.name;const s=document.createElement("small");s.textContent=dt;const w=document.createElement("div");w.append(n,document.createElement("br"),s);
  row(rt,[w,"المحاضرة "+r.lec,r.score+"/"+r.total+" ("+r.pct+"%)",r.grade,Math.floor(r.used/60)+"د "+r.used%60+"ث",(r.wrong&&r.wrong.length)?r.wrong.join("، "):"لا يوجد"])});
 const avg=d.results.length?Math.round(d.results.reduce((a,r)=>a+r.pct,0)/d.results.length):0;
 $("st").textContent=d.codes.length+" متدرب · "+d.results.length+" تسليم · المتوسط "+avg+"%";
}
$("f").onsubmit=async e=>{e.preventDefault();const n=$("n").value.trim();if(!n)return;const r=await P("/api/code",{name:n});$("n").value="";$("msg").textContent="الكود: "+r.code+" ("+n+")";load()};
load();
</script></html>`;

export default {
  async fetch(req, env) {
    const u = new URL(req.url), m = req.method;
    if (m === "OPTIONS") return new Response(null, { headers: cors });
    if (!env.RESULTS) return J({ error: "kv" }, 500);
    const adm = p => !!env.ADMIN_PASS && p === env.ADMIN_PASS;

    if (m === "GET" && u.pathname === "/admin") {
      if (!adm(u.searchParams.get("p"))) return new Response("Not found", { status: 404 });
      return new Response(ADMIN, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }
    if (m === "GET" && u.pathname === "/api/data") {
      if (!adm(u.searchParams.get("p"))) return J({ error: "auth" }, 401);
      const [c, r] = await Promise.all([env.RESULTS.list({ prefix: "c:", limit: 1000 }), env.RESULTS.list({ prefix: "r:", limit: 1000 })]);
      return J({
        codes: c.keys.filter(k => k.metadata).map(k => ({ code: k.name.slice(2), ...k.metadata })).sort((a, b) => b.t - a.t),
        results: r.keys.map(k => k.metadata).filter(Boolean).sort((a, b) => b.t - a.t),
      });
    }
    if (m !== "POST") return J({ error: "nf" }, 404);

    let b;
    try { b = await req.json(); } catch { return J({ error: "bad" }, 400); }

    if (u.pathname === "/login") {
      const c = norm(b.code), meta = await active(env, c);
      if (!meta) return J({ error: "code" }, 401);
      const l = await env.RESULTS.list({ prefix: "a:" + c + ":" });
      const results = {};
      l.keys.forEach(k => { results[k.name.split(":")[2]] = k.metadata; });
      return J({ name: meta.name, results });
    }

    if (u.pathname === "/submit") {
      const c = norm(b.code), meta = await active(env, c);
      if (!meta) return J({ error: "code" }, 401);
      const lec = String(+b.lec), key = KEYS[lec];
      if (!key || !Array.isArray(b.answers) || b.answers.length !== key.length) return J({ error: "bad" }, 400);
      const ak = "a:" + c + ":" + lec, ex = await env.RESULTS.getWithMetadata(ak);
      if (ex.metadata) return J({ error: "done", result: ex.metadata }, 409);
      const wrong = [];
      let score = 0;
      key.forEach((k, i) => (b.answers[i] === k ? score++ : wrong.push(i + 1)));
      const total = key.length, pct = Math.round((score / total) * 100), [g, msg] = grade(pct);
      const res = { score, total, pct, grade: g, msg }, t = Date.now();
      await env.RESULTS.put(ak, "1", { metadata: res });
      await env.RESULTS.put("r:" + t + ":" + crypto.randomUUID().slice(0, 6), "1", { metadata: { ...res, name: meta.name, code: c, lec, used: Math.max(0, +b.used || 0), wrong, t } });
      return J(res);
    }

    if (u.pathname === "/api/code") {
      if (!adm(b.p)) return J({ error: "auth" }, 401);
      const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
      let c = "";
      crypto.getRandomValues(new Uint8Array(6)).forEach(x => { c += A[x % A.length]; });
      await env.RESULTS.put("c:" + c, "1", { metadata: { name: String(b.name || "").trim().slice(0, 60) || "متدرب", active: true, t: Date.now() } });
      return J({ code: c });
    }

    if (u.pathname === "/api/revoke") {
      if (!adm(b.p)) return J({ error: "auth" }, 401);
      const k = "c:" + norm(b.code), r = await env.RESULTS.getWithMetadata(k);
      if (!r.metadata) return J({ error: "nf" }, 404);
      await env.RESULTS.put(k, "1", { metadata: { ...r.metadata, active: !!b.active } });
      return J({ ok: true });
    }

    return J({ error: "nf" }, 404);
  },
};
