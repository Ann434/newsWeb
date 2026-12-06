# نبض العرب — موقع أخبار عربي

موقع أخبار عربي (RTL) مبني بـ **Node.js + Express + EJS + HTML/CSS/jQuery** مع تحسينات SEO لـ Google.

## التشغيل

```bash
npm install
npm start
```

افتح: [http://localhost:3000](http://localhost:3000)

للتطوير مع إعادة التشغيل التلقائي:

```bash
npm run dev
```

## الميزات

- واجهة عربية بالكامل واتجاه RTL
- صفحات: الرئيسية، الأقسام، الخبر، البحث، من نحن
- SEO: عناوين ووصف، Open Graph، Twitter Cards، canonical، JSON-LD (`NewsArticle` / `WebSite`)
- `/sitemap.xml` و `/robots.txt`
- واجهة API: `GET /api/news?limit=&offset=&category=`
- تفاعلات jQuery: قائمة الجوال، شريط عاجل، تحميل المزيد، نسخ الرابط

## البيانات

العينة مستخرجة من `news.sql` إلى `data/news.json` (150 خبراً). يمكنك تحديث العينة بإعادة تشغيل سكربت الاستخراج أو ربط MySQL لاحقاً.

## متغيرات البيئة

انسخ `.env.example` واضبط:

- `PORT` — المنفذ (افتراضي 3000)
- `SITE_URL` — الرابط العام للموقع (مهم للـ sitemap والـ canonical)
- على Render يُستخدم تلقائياً `RENDER_EXTERNAL_URL` إن لم تضبط `SITE_URL`

## النشر على Render

1. ادفع المشروع إلى GitHub
2. من [Render Dashboard](https://dashboard.render.com) → **New** → **Web Service**
3. اربط مستودع GitHub واختر هذا المشروع
4. الإعدادات:
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free
5. بعد النشر افتح الرابط `https://YOUR-SERVICE.onrender.com`

أو استخدم الملف `render.yaml` عبر **New** → **Blueprint**.
