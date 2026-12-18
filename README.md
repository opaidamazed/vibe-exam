<div align="center">

<img src="assets/og-image.png" alt="Vibe Coding مع عبيدة محي" width="820">

# Vibe Coding مع عبيدة محي

**منصة تعليمية لكورس بناء المواقع والمنصات بالذكاء الاصطناعي، فيها شرح وملفات واختبار لكل محاضرة، وموقع كامل بيتبني قدامك مع كل إجابة.**

[![Live](https://img.shields.io/badge/Live-opaidamazed.github.io%2Fvibe--exam-ffd166?style=for-the-badge&labelColor=0d1020)](https://opaidamazed.github.io/vibe-exam/)
![Hosting](https://img.shields.io/badge/Hosting-GitHub%20Pages-0d1020?style=for-the-badge&logo=github)
![Backend](https://img.shields.io/badge/Backend-Cloudflare%20Workers%20%2B%20KV-f38020?style=for-the-badge&logo=cloudflare&logoColor=white)
![Stack](https://img.shields.io/badge/Stack-HTML%20%C2%B7%20CSS%20%C2%B7%20JavaScript-7b61ff?style=for-the-badge)

</div>

<div dir="rtl">

## نبذة

المنصة بتجمع كورس **Vibe Coding** كله في مكان واحد. المتدرب بيدخل بكود شخصي، يشوف محاضراته وملفاتها، ويدخل اختبار المحاضرة. في الاختبار بيظهر متصفح وهمي فيه موقع فاضي، وكل إجابة بتبني عنصر جديد في الموقع، ولكل محاضرة موقع مختلف.

الموقع كله ملفات ثابتة (HTML وCSS وJavaScript) على GitHub Pages، والتصحيح وأكواد الدخول ولوحة المدرب على Cloudflare Worker.

## المميزات

- **دخول بكود:** كل متدرب ليه كود بيعمله المدرب من لوحة الإدارة، وممكن يوقفه أو يفعّله في أي وقت.
- **اختبار لكل محاضرة:** أسئلة اختيار من متعدد وصح/خطأ، مؤقت، ومحاولة واحدة لكل متدرب.
- **موقع بيتبني مع الإجابات:** متصفح وهمي بشريط تبويبات وعنوان وتحميل وسكرول، وكل إجابة بتفعّل عنصر في موقع مختلف لكل محاضرة.
- **تصحيح آمن:** الإجابات الصح موجودة في الـ Worker بس، مش في كود الصفحة اللي المتدرب يقدر يفتحه.
- **لوحة مدرب:** إنشاء الأكواد، إحصائيات، بحث وفلتر بالنتائج، وتصدير CSV.
- **مسارات بسيطة:** من غير `.html`، وصفحة 404 مخصصة.
- **مشاركة بشكل احترافي:** صورة معاينة (Open Graph) وأيقونة للمتصفح.

## هيكل المشروع

```text
vibe-exam/
├── index.html        الصفحة الرئيسية + تسجيل الدخول بالكود
├── app.html          صفحة المتدرب: المحاضرات، الشرح، الملفات، النتيجة
├── exam.html         محرك الاختبار (واحد لكل المحاضرات)
├── admin.html        لوحة المدرب (إيميل + باسورد)
├── 404.html          صفحة الخطأ
├── base.css          التصميم المشترك
├── worker.js         Cloudflare Worker: الأكواد والتصحيح ولوحة المدرب
├── assets/
│   ├── og-image.png          صورة المشاركة 1200×630
│   ├── repo-card.png         صورة كارت الريبو 1280×640
│   ├── favicon.svg / .ico / favicon-32.png
│   └── apple-touch-icon.png
└── data/
    ├── config.js     رابط الـ Worker
    ├── lectures.js   قائمة المحاضرات (العنوان، الشرح، الملفات)
    └── lec1.js       أسئلة المحاضرة الأولى + الموقع اللي بيتبني
```

## المسارات

| الصفحة | المسار |
|---|---|
| الرئيسية | `/vibe-exam/` |
| منصة المتدرب | `/vibe-exam/app` (وكل محاضرة: `/vibe-exam/app#1`) |
| الاختبار | `/vibe-exam/exam?l=1` |
| لوحة المدرب | `/vibe-exam/admin` |

## إزاي بيشتغل

```mermaid
flowchart LR
  T[المتدرب] -->|الكود| I[index]
  I -->|/login| W[(Cloudflare Worker + KV)]
  I --> A[app]
  A --> E[exam]
  E -->|/submit: الإجابات| W
  W -->|الدرجة والتقييم| E
  M[المدرب] --> D[admin]
  D -->|/api/*| W
```

## تفاصيل الكورس

### المحاضرة 1: مقدمة في Vibe Coding

- شكلا تنظيم ملفات الموقع: عدة ملفات أو ملف رئيسي واحد.
- HTML وCSS وJavaScript ووظيفة ملف `index`.
- الطريقة المحلية والاستضافة البرمجية.
- GitHub والـ Repository واستضافة الموقع برابط.
- Firebase لتسجيل الدخول وتخزين البيانات، وCloudflare للأسرار.
- Claude كأداة البرمجة الأساسية وChatGPT للأفكار والوصف.
- MCP Server وربط Claude بالمشروع للتعديل المباشر.

**الاختبار:** 30 سؤال (اختيار من متعدد وصح/خطأ)، 30 دقيقة، محاولة واحدة.

### المحاضرة 2: Claude

قريبًا.

### الأدوات في الكورس

`Claude` · `ChatGPT` · `GitHub` · `Firebase` · `Cloudflare`

## الإعداد

### 1) GitHub Pages
فعّل Pages من **Settings → Pages** على فرع `main`، والموقع هيشتغل على `https://opaidamazed.github.io/vibe-exam/`.

### 2) Cloudflare Worker
1. أنشئ Worker والصق فيه محتوى `worker.js`.
2. اربط **KV Namespace** بالاسم `RESULTS`.
3. ضيف Secrets:
   - `ADMIN_PASS`: باسورد المدرب.
   - `ADMIN_EMAIL`: إيميل المدرب.
4. حط رابط الـ Worker في `data/config.js`.

### 3) صورة الريبو
**Settings → General → Social preview → Edit → Upload an image** وارفع `assets/repo-card.png`.

## إضافة محاضرة جديدة

1. **ملف المحاضرة** `data/lecN.js`:

   ```js
   window.LEC = {
     id: N, title: "…", minutes: 30,
     tab: "عنوان التبويب", fav: "☕", url: "example.github.io",
     css:  `/* تصميم الموقع اللي بيتبني */`,
     html: `<section class="sec">…<h2 class="el">…</h2>…</section>`,
     Q: [
       ["m", "نص السؤال", "اختيار أ", "اختيار ب", "اختيار ج", "اختيار د"],
       ["t", "عبارة صح أو خطأ"]
     ]
   };
   ```

   - كل سؤال بيفعّل عنصر واحد بالترتيب، فلازم عدد العناصر اللي ليها الكلاس `el` يساوي عدد الأسئلة بالظبط.
   - لف العناصر في أقسام `<section class="sec">` عشان الصفحة الوهمية تسكرول للقسم الحالي.
2. **مفتاح التصحيح** في `worker.js` داخل `KEYS`:
   - سؤال الاختيار: رقم الاختيار الصح (`0` = أ، `1` = ب، `2` = ج، `3` = د).
   - سؤال صح/خطأ: `1` = صح، `0` = خطأ.
3. **قائمة المحاضرات** في `data/lectures.js`: أضف المحاضرة بالعنوان والشرح والملفات، واشيل `soon:true`.
4. انشر `worker.js` الجديد في Cloudflare، وارفع باقي الملفات على الريبو.

## الواجهة البرمجية (Worker)

| المسار | الوظيفة | الصلاحية |
|---|---|---|
| `POST /login` | التحقق من الكود وإرجاع الاسم والنتائج | كود المتدرب |
| `POST /submit` | تصحيح الاختبار وحفظ النتيجة (محاولة واحدة) | كود المتدرب |
| `POST /api/data` | الأكواد والنتائج | مدرب |
| `POST /api/code` | إنشاء كود متدرب | مدرب |
| `POST /api/revoke` | إيقاف أو تفعيل كود | مدرب |

## الأمان

- الإجابات الصح والباسورد مش في الريبو، وأي حاجة سرية في Secrets داخل Cloudflare.
- محاولات دخول المدرب الغلط محدودة: 8 محاولات كل 15 دقيقة لكل جهاز.
- المحاولة الواحدة بتتفرض من الـ Worker، مش من المتصفح.

## المدرب

**عبيدة محي**: مطوّر Full-stack ومصمم جرافيك وفيديو إديتور وصانع ألعاب من مصر، بيبني مواقع ومنصات.

</div>
