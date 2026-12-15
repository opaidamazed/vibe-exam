// Cloudflare Worker: يصحح الاختبار ويبعت النتيجة لتليجرام
// Secrets المطلوبة: BOT_TOKEN, CHAT_ID  (اختياري: ALLOWED_ORIGIN)

const KEY = [1,1,0,1,0,2,1,1,0,1,1,0,1,0, 1,1,0,1,0,1,1,0,1,1, 0,0,0,0,1,0];

const grade = p =>
  p >= 90 ? ["ممتاز", "أداء رائع، فاهم المحاضرة بشكل ممتاز."] :
  p >= 75 ? ["جيد جدًا", "مستوى قوي، راجع النقاط البسيطة اللي فاتتك."] :
  p >= 60 ? ["جيد", "أساس كويس، محتاج مراجعة بعض الأجزاء."] :
  p >= 50 ? ["مقبول", "راجع المحاضرة مرة تانية وركز على الأدوات ووظيفة كل واحدة."] :
            ["يحتاج مراجعة", "محتاج تعيد المحاضرة بتركيز قبل ما نكمل."];

export default {
  async fetch(req, env) {
    const cors = {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN || "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return new Response("Not found", { status: 404 });

    let b;
    try { b = await req.json(); } catch { return new Response("Bad request", { status: 400, headers: cors }); }
    if (!Array.isArray(b.answers) || b.answers.length !== KEY.length)
      return new Response("Bad request", { status: 400, headers: cors });

    const wrong = [];
    let score = 0;
    KEY.forEach((k, i) => (b.answers[i] === k ? score++ : wrong.push(i + 1)));
    const total = KEY.length, pct = Math.round((score / total) * 100);
    const [g, msg] = grade(pct);
    const mins = Math.floor((+b.used || 0) / 60), secs = (+b.used || 0) % 60;
    const skipped = b.answers.filter(a => a === null).length;

    const text =
`📝 نتيجة اختبار Vibe Coding
👤 ${String(b.name || "بدون اسم").slice(0, 60)}
🎯 ${score}/${total} (${pct}%) - ${g}
⏱ ${mins}د ${secs}ث
⚪ بدون إجابة: ${skipped}
❌ الأسئلة الغلط: ${wrong.join("، ") || "لا يوجد"}`;

    await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: env.CHAT_ID, text }),
    });

    return new Response(JSON.stringify({ score, total, pct, grade: g, msg }), {
      headers: { ...cors, "Content-Type": "application/json" },
    });
  },
};
