const KEY = [
  1,1,0,1,0,2,1,1,0,1,1,0,1,0,
  1,1,0,1,0,1,1,0,1,1,
  0,0,0,0,1,0
];

const grade = p =>
  p >= 90 ? ["ممتاز", "أداء رائع، فاهم المحاضرة بشكل ممتاز."] :
  p >= 75 ? ["جيد جدًا", "مستوى قوي، راجع النقاط البسيطة اللي فاتتك."] :
  p >= 60 ? ["جيد", "أساس كويس، محتاج مراجعة بعض الأجزاء."] :
  p >= 50 ? ["مقبول", "راجع المحاضرة مرة تانية وركز على الأدوات ووظيفة كل واحدة."] :
  ["يحتاج مراجعة", "محتاج تعيد المحاضرة بتركيز قبل ما نكمل."];

const esc = s =>
  String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export default {
  async fetch(req, env) {
    const url = new URL(req.url);

    if (req.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    // لوحة نتائج المدرب
    if (req.method === "GET" && url.pathname === "/results") {
      if (!env.ADMIN_PASS || url.searchParams.get("p") !== env.ADMIN_PASS) {
        return new Response("Not found", {
          status: 404,
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      }

      if (!env.RESULTS) {
        return new Response("RESULTS KV binding is missing", {
          status: 500
        });
      }

      const list = await env.RESULTS.list({
        prefix: "r:",
        limit: 1000
      });

      const rows = list.keys
        .map(k => k.metadata)
        .filter(Boolean)
        .sort((a, b) => b.t - a.t);

      const avg = rows.length
        ? Math.round(rows.reduce((s, r) => s + r.pct, 0) / rows.length)
        : 0;

      const tr = rows.map(r => `
        <tr>
          <td>
            ${esc(r.name)}
            <small>${new Date(r.t).toLocaleString("ar-EG", {
              timeZone: "Africa/Cairo"
            })}</small>
          </td>
          <td>${r.score}/${r.total} (${r.pct}%)</td>
          <td>${esc(r.grade)}</td>
          <td>${Math.floor(r.used / 60)}د ${r.used % 60}ث</td>
          <td>${Array.isArray(r.wrong) ? r.wrong.join("، ") || "لا يوجد" : "—"}</td>
        </tr>
      `).join("");

      return new Response(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>نتائج المتدربين</title>
<style>
*{box-sizing:border-box}
body{
  font:16px/1.7 system-ui,sans-serif;
  background:#0d1020;
  color:#f4f2ff;
  max-width:960px;
  margin:auto;
  padding:24px;
}
h1{margin:0 0 8px}
p{color:#9a9cc4;margin:0 0 20px}
.table-wrap{overflow-x:auto}
table{width:100%;border-collapse:collapse;min-width:650px}
th,td{
  text-align:right;
  padding:12px 8px;
  border-bottom:1px solid #ffffff26;
  vertical-align:top;
}
th{color:#9a9cc4;font-weight:500}
small{display:block;color:#9a9cc4;font-size:12px}
</style>
</head>
<body>
<h1>نتائج المتدربين</h1>
<p>${rows.length} متدرب — متوسط الدرجات ${avg}%</p>
<div class="table-wrap">
<table>
<thead>
<tr>
<th>الاسم</th>
<th>الدرجة</th>
<th>التقييم</th>
<th>الوقت</th>
<th>الأسئلة الغلط</th>
</tr>
</thead>
<tbody>
${tr || '<tr><td colspan="5">لا توجد نتائج بعد.</td></tr>'}
</tbody>
</table>
</div>
</body>
</html>`, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store"
        }
      });
    }

    // استقبال إجابات الاختبار
    if (req.method !== "POST") {
      return new Response("Not found", {
        status: 404,
        headers: cors
      });
    }

    if (!env.RESULTS) {
      return new Response("RESULTS KV binding is missing", {
        status: 500,
        headers: cors
      });
    }

    let b;

    try {
      b = await req.json();
    } catch {
      return new Response("Bad request", {
        status: 400,
        headers: cors
      });
    }

    if (!Array.isArray(b.answers) || b.answers.length !== KEY.length) {
      return new Response("Bad request", {
        status: 400,
        headers: cors
      });
    }

    // تصحيح الإجابات
    const wrong = [];
    let score = 0;

    KEY.forEach((k, i) => {
      if (b.answers[i] === k) {
        score++;
      } else {
        wrong.push(i + 1);
      }
    });

    const total = KEY.length;
    const pct = Math.round((score / total) * 100);
    const [g, msg] = grade(pct);

    // تجهيز بيانات النتيجة
    const meta = {
      name: String(b.name || "بدون اسم").slice(0, 60),
      score,
      total,
      pct,
      grade: g,
      used: Math.max(0, Number(b.used) || 0),
      wrong,
      t: Date.now()
    };

    // حفظ النتيجة في KV
    await env.RESULTS.put(
      "r:" + meta.t + ":" + crypto.randomUUID().slice(0, 6),
      "",
      { metadata: meta }
    );

    // إرسال النتيجة للمتدرب
    return new Response(JSON.stringify({
      score,
      total,
      pct,
      grade: g,
      msg
    }), {
      headers: {
        ...cors,
        "Content-Type": "application/json; charset=utf-8"
      }
    });
  }
};
