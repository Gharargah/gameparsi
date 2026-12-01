
<div align="center" dir="rtl">

<img src="public/logo.svg" width="90" alt="لوگوی گیم‌پارسی">

# 🎮 گیم‌پارسی

**پلتفرم مینی‌گیم دو زبانه روی Cloudflare Workers**

ساخته شده با ❤️ توسط **Argneshin** · کدنویسی **AsliCode**

[![وب‌سایت](https://img.shields.io/badge/🌐_Live_Site-gameparsi.r.rrast.ir-ff4545?style=for-the-badge)](https://gameparsi.r.rrast.ir)
[![English Docs](https://img.shields.io/badge/🇬🇧_English_Docs-README.md-2ea44f?style=for-the-badge)](README.md)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/YOUR_USERNAME/gameparsi)

**نسخه:** `v2.0.0` · **تاریخ انتشار:** ۲۰۲۵-۱۲-۰۱

</div>

---

## ✨ امکانات

| ویژگی | توضیح |
|-------|-------|
| 🌐 **دو زبانه کامل** | فارسی (RTL) و انگلیسی (LTR) |
| ⚡ **Cloudflare Workers** | اجرا روی لبه شبکه، توزیع جهانی |
| 🗄️ **KV خودکار** | فضای ذخیره‌سازی هنگام دیپلوی ساخته می‌شه |
| 🎮 **بازی‌های ماژولار** | برای بازی جدید فقط یه پوشه در `Game/` بساز |
| 🔗 **اشتراک با QR** | هر لینک یه QR Code قابل اسکن داره |
| 🛡️ **پنل مدیریت** | مشاهده و حذف پیام‌ها با لاگین |
| 🔤 **فونت Self-hosted** | وزیرمتن و اینتر — بدون وابستگی به گوگل |
| 📱 **ریسپانسیو** | موبایل‌فرست، دسترس‌پذیر، تم تاریک |
| ⏳ **انقضای خودکار** | پیام‌ها بعد از ۳۰ روز حذف می‌شن |
| 🔒 **حریم خصوصی** | بدون ترکینگ، بدون آنالیتیکس، بدون اکانت |

---

## 🚀 دیپلوی با یک کلیک

روی دکمه بالا کلیک کن. کلادفلر این مقادیر رو ازت می‌پرسه:

| متغیر | توضیح | مثال |
|-------|-------|------|
| `ADMIN_USER` | نام کاربری پنل مدیریت | `admin` |
| `ADMIN_PASS` | رمز عبور پنل (قوی باشه!) | `my-S3cret-Pass!` |
| `PLATFORM_NAME` | اسم پلتفرم شما | `GameParsi` |
| `JWT_SECRET` | رشته تصادفی برای امضای سشن | `openssl rand -hex 32` |

**فضای KV خودکار ساخته می‌شه.** نیازی به تنظیم دستی نیست.

بعد از دیپلوی، سایتت اینجا بالا میاد:
```

https://<اسم-ورکر>.<ساب‌دامین-شما>.workers.dev

```

### 🌍 دامنه اختصاصی (اختیاری)

بعد از دیپلوی:
1. برو به **داشبورد کلادفلر → Workers & Pages → ورکرت**
2. **Settings → Domains & Routes → Add Custom Domain**
3. DNS دامنه‌ت رو به کلادفلر وصل کن

برنامه‌ی خودکار دامنه رو تشخیص می‌ده — نیازی به تنظیم `BASE_URL` نیست.

---

## 🎮 اضافه کردن بازی جدید

```bash
# ۱. قالب رو کپی کن
cp -r Game/_template Game/my-game

# ۲. متادیتا رو ویرایش کن
#    Game/my-game/meta.json  → عنوان، توضیح، آیکون

# ۳. منطق بازیت رو بنویس
#    Game/my-game/index.js   → export default { fetch() {} }

# ۴. دیپلوی — تمومه!
npm run deploy
```

صفحه اصلی خودکار بازی‌های جدید رو کشف می‌کنه: دستور `npm run deploy` (و `npm run dev`) فایل `src/games.generated.js` رو دوباره می‌سازه — یه رجیستری استاتیک که esbuild داخل Wrangler می‌تونه باندلش کنه. نیازی به تغییر `src/index.js` نیست.

قرارداد ماژول بازی

```js
// Game/my-game/index.js
export default {
  async fetch(request, env, ctx, { subPath, lang, base }) {
    // subPath  → مسیر بعد از /game/my-game (مثلاً "/api/foo")
    // lang     → "fa" | "en"
    // base     → آدرس کامل origin
    return new Response("سلام!");
  }
};
```

---

🛠️ اجرای محلی

```bash
# نصب
npm install

# کپی قالب محیط
cp .dev.vars.example .dev.vars
# بعد .dev.vars رو با مقادیر خودت پر کن

# ساخت KV محلی برای توسعه
npx wrangler kv namespace create GAMEPARSI_KV --preview

# اجرا
npm run dev
# → http://localhost:8787
```

---

📁 ساختار پروژه

فایل کامل درختی رو در STRUCTURE.md ببین.

```
gameparsi/
├── Game/                    ← 🎮 ماژول‌های بازی (بازی خودت رو اینجا بساز!)
│   ├── _template/           ← 📋 برای بازی جدید کپی کن
│   └── message/             ← 💬 بازی «یه پیام دارم»
├── public/                  ← 📦 فایل‌های استاتیک
│   ├── logo.svg
│   └── fonts/
├── src/                     ← ⚙️ هسته ورکر
│   ├── index.js             ← روتر
│   ├── auth.js              ← JWT مدیریت
│   ├── i18n.js              ← ترجمه‌ها
│   ├── qr.js                ← تولید QR
│   ├── utils.js
│   └── templates/
├── wrangler.toml
├── package.json
└── README.md
```

---

🧱 تکنولوژی‌ها

· اجرا: Cloudflare Workers (V8 isolates)
· ذخیره‌سازی: Cloudflare KV (خودکار ساخته می‌شه)
· فایل‌های استاتیک: Cloudflare Workers Static Assets
· فرانت‌اند: Vanilla JS + HTML + CSS (بدون build step)
· فونت‌ها: وزیرمتن و اینتر (self-hosted، متغیر)

---

🔐 امنیت

· سشن ادمین با توکن HMAC (بدون دیتابیس)
· کوکی‌ها HttpOnly + SameSite=Strict
· لینک پیام‌ها با توکن تصادفی ۸ کاراکتری (۶۲^۸ ≈ ۲۱۸ تریلیون حالت)
· تایید اسم جلوی خواندن غیرمجاز رو می‌گیره
· پیام‌ها بعد از ۳۰ روز خودکار حذف می‌شن

---

📊 محدودیت‌های پلن رایگان

منبع سقف رایگان این پروژه
درخواست ورکر ۱۰۰هزار در روز معمولاً < ۱هزار
خواندن KV ۱۰۰هزار در روز ۲ تا برای هر بازدید
نوشتن KV ۱هزار در روز ۱ تا برای هر پیام
فضای KV ۱ گیگابایت ~۱ کیلوبایت هر پیام

برای استفاده شخصی کاملاً کافیه. اگه وایرال شدی، ارتقا بده 😄

---

🤝 مشارکت

۱. ریپو رو fork کن
۲. یه بازی در Game/your-game/ بساز
۳. محلی تست کن: npm run dev
۴. PR بفرست

ایده‌های بازی: جرئت یا حقیقت، تو بهتره یا اون، سانتای مخفی، امتیاز روزت، و...

---

📄 لایسنس

GPL-3.0 © Argneshin · Coded by AsliCode

---

<div align="center" dir="rtl">

ساخته شده با 🖤 برای جامعه توسعه‌دهندگان فارسی

🇬🇧 English · 📁 ساختار · 🚀 دیپلوی

</div>
