# Discord SaaS Platform

منصة SaaS عربية متكاملة لإدارة سيرفرات Discord عبر لوحة تحكم احترافية مع:

- `frontend`: Next.js + Tailwind + Framer Motion + TypeScript
- `backend`: Express REST API + Discord OAuth2 + MongoDB
- `bot`: discord.js v14
- `database`: اتصال MongoDB ونماذج Mongoose المشتركة
- `ai`: Prompts الخاصة بأنظمة الذكاء الاصطناعي
- `config`: تعريف الوحدات Modules والثوابت المشتركة
- `scripts`: سكربتات مساعدة مثل seed demo

## الميزات الأساسية

- واجهة عربية بالكامل مع `RTL` و`Dark Mode`
- Discord OAuth2 Login
- Monorepo واحد يربط الواجهة والـ API والبوت وقاعدة البيانات
- Module System: جميع الأنظمة معطلة افتراضياً حتى يتم تفعيلها من Dashboard
- Discord Bot باستخدام `discord.js v14`
- AI Chat Assistant
- AI Admin Assistant
- AI Events System
- Economy System مع `Daily` و`Weekly` و`Leaderboard` و`Server Store`
- Security System مع:
  - Anti Raid
  - Anti Spam
  - Anti Link
  - Warn System
  - Auto Mute
  - Lockdown Mode
- Activity Analytics مع Heatmap ورسوم يومية
- Team Management
- Tickets وGiveaways وWelcome

## هيكل المشروع

```text
project/
  frontend/
  backend/
  bot/
  database/
  ai/
  config/
  scripts/
```

## التشغيل

1. تثبيت الحزم:

```bash
npm install
```

2. نسخ القيم من الملف:

```bash
.env.example
```

3. تشغيل الواجهة:

```bash
npm run dev
```

4. تشغيل الـ API:

```bash
npm run server
```

5. تشغيل البوت:

```bash
npm run bot
```

6. تعبئة بيانات تجريبية اختيارياً:

```bash
npm run seed
```

## متطلبات البيئة

- Node.js 20+
- MongoDB
- Discord Application مع:
  - `Client ID`
  - `Client Secret`
  - `Bot Token`
- OpenAI API Key لاستخدام الأنظمة الذكية فعلياً

## OAuth2

يستخدم المشروع:

- `identify`
- `guilds`
- `guilds.members.read`

ويقوم بجلب:

- بيانات المستخدم
- السيرفرات التي يملكها المستخدم
- السيرفرات التي لديه فيها Admin/Manage Guild

## Modules

الوحدات المضمنة:

- Moderation
- Tickets
- Economy
- Level System
- AI Assistant
- AI Events
- Giveaway
- Security
- Welcome
- Analytics
- Store

القيمة الافتراضية لكل وحدة هي `false`.

## ملاحظات تشغيلية

- أنظمة الذكاء الاصطناعي تعمل بوضع fallback بسيط إذا لم يتم ضبط `OPENAI_API_KEY`.
- بعض عمليات Discord الإدارية تتطلب أن يكون البوت موجوداً داخل السيرفر وبصلاحيات مناسبة.
- بيانات التحليلات تتراكم من نشاط البوت داخل السيرفر.
- لوحة التحكم تستخدم بيانات حقيقية من الـ API مع Mock Fallback لتسهيل العرض أثناء التطوير.

