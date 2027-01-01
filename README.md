# Full-stack + AI qo‘llanma

O‘zbek tilidagi amaliy qo‘llanma va uning interaktiv o‘quv ilovasi: boblar, jonli 3D sahnalar, API kartochkalari, **254 ta interaktiv simulyatsiya** (Laboratoriya; oqim sahnalari 3D, 2D va sxema ko‘rinishida), matn ichidagi atama izohlari va umumiy lug‘at, javobli nazorat savollari va takrorlash rejimi, **brauzerning o‘zida tekshiriladigan 744 ta mashq** (kod va savollar). Hisob ochgan foydalanuvchining progressi, kod qoralamalari va reytingi serverda saqlanadi va qurilmalar orasida sinxronlanadi.

| Tom | Mavzu | Holat |
|---|---|---|
| 0 | Poydevor: terminal va shell, Git va GitHub, tarmoq, baytlar va kodlash, HTML, CSS, algoritmlar | ✅ 9 bob · 63 mashq · 24 API kartochka |
| 1 | Frontend: veb asoslari, JavaScript, TypeScript, Vue 3, Nuxt, asboblar, arxitektura, xavfsizlik, testlash, dizayn tizimi (tokenlar, UI kit, Storybook) | ✅ 15 bob · 159 mashq · 223 API kartochka |
| 2 | Backend: Node.js, HTTP/REST, Express 5, NestJS 12, auth, avtorizatsiya, OWASP API, arxitektura, testlash | ✅ 15 bob · 139 mashq · 100 API kartochka |
| 3 | Ma’lumotlar va DevOps: PostgreSQL 19, SQL, indekslar, tranzaksiyalar va RLS, Prisma 7, Redis, navbatlar (BullMQ 6, outbox), Docker, nginx, CI/CD, kuzatuv, fayl saqlash (S3 API, MinIO va muqobillari) | ✅ 16 bob · 130 mashq · 78 API kartochka |
| 4 | AI Engineering: LLM asoslari, Claude API va oqim, prompt dizayni, structured output, tool calling, embeddinglar va pgvector, RAG, agentlar, MCP, eval, AI xavfsizligi, production | ✅ 15 bob · 82 mashq · 24 API kartochka |
| 5 | AI bilan dasturlash: kod agentlari, Claude Code, vazifa berish, CLAUDE.md va kontekst, Agent Skills, subagentlar, hook’lar, MCP, ruxsatlar va sandbox, plugin’lar, AI kodini review, Agent SDK va CI | ✅ 16 bob · 63 mashq · 22 API kartochka |
| 6 | System Design: hajm hisobi, masshtablash, API uslublari va real-time, replikatsiya, sharding, kesh, izchillik, hodisalar va Saga, SLO va DR, C4 va ADR, multi-tenancy va deploy, AI tizimlari dizayni, oltita case study | ✅ 15 bob · 60 mashq · 4 API kartochka |
| 7 | Xavfsizlik: hujum yuzasi, parol va fishing, soxta ilovalar, injeksiya, API va biznes mantiq, DDoS va serverni mustahkamlash, sirlar va ta’minot zanjiri, ARTEX kabi AI hujumlari va ulardan himoya, AI ilovasiga hujum, hodisaga javob, audit va to‘liq reja | ✅ 14 bob · 48 mashq |

## Arxitektura

```mermaid
flowchart LR
  B[Brauzer<br/>Vue 3 ilova] -- "HTTPS" --> C[Caddy<br/>TLS, Let’s Encrypt]
  C --> N[nginx<br/>statik fayllar + CSP]
  N -- "/api/*" --> A[NestJS 12 API<br/>auth · progress · qoralamalar · reyting]
  A --> P[(PostgreSQL 18)]
  B -. "mashqlar: sandbox iframe<br/>(kod serverga yuborilmaydi)" .-> B
```

- **Bitta domen**: veb va API bir manzilda (`/` va `/api`), shuning uchun CORS kerak emas, refresh cookie `SameSite=Strict`.
- **Offline-first**: mehmon ham to‘liq foydalanadi (progress brauzerda). Hisob ochilganda lokal progress serverdagisi bilan birlashtiriladi; keyin har o‘zgarish sinxronlanadi.
- **Mashqlar serverda bajarilmaydi** — foydalanuvchi kodi brauzerdagi sandbox iframe’da ishlaydi; server faqat natijani (XP) katalog bo‘yicha tekshirib saqlaydi.

Batafsil qarorlar: [docs/adr](docs/adr/).

## Uch xil ko‘rinish

| Ko‘rinish | Qayerda | Backend | Build |
|---|---|---|---|
| To‘liq tizim | o‘z serveringiz (Docker Compose) | ✅ hisob, sinxron, reyting | `npm run build:web` → nginx image |
| Statik versiya | GitHub Pages yoki istalgan statik hosting | — progress faqat brauzerda | `npm run build:pages` |
| Artifact | claude.ai | — | `npm run build` + `content/gen_page.py` |

## Repo tuzilmasi

```
content/          Kitob manbasi (Markdown) va generatorlar (Python)
  tom0/ … tom7/    boblar; har bob boshida `::: oddiy` bloki — mavzu sodda tilda, qurilmalar qatori bilan
  export_app.py     Markdown → app/public/content*.json + api katalogi
  glossary.py       ilovalardagi lug‘at jadvallari → app/src/lib/glossary.json (matndagi izohlar, #lugat, qidiruv)
  build.py          Markdown → HTML (va ixtiyoriy PDF)
  runnable.json     brauzerda ishlashi tekshirilgan kod misollari: “Sinab ko‘rish” tugmasi shularda chiqadi (e2e/try-check.cjs)
app/              Vue 3 ilova (Vite)
  specs.txt         mashqlar testlari va yechimlari → public/specs-t*.json (har tom alohida)
  specs-*.txt       tomlar bo‘yicha qo‘shimcha spetsifikatsiyalar (@include snippet’lar bilan); specs-q*.txt — savol-mashqlar
  sim-check.mjs     simulyatsiya, savol va mashqlar tekshiruvi; ts-check.mjs — TypeScript yechimlari va tip testlari
  src/runner/       sandbox: JS, Vue, React, haqiqiy TypeScript kompilyatori (tsc.*.js), PGlite (PostgreSQL 19 + pgvector, Web Worker),
                    NestJS va Nuxt’ning o‘quv modellari (nest-kit.js, nuxt-kit.js), o‘quv Redis va BullMQ,
                    Dockerfile/YAML/nginx/Markdown/JSON tahlilchisi (conf-tools.js), o‘quv Claude API (anthropic-mock.js),
                    o‘quv Voyage embeddinglari (voyage-mock.js), haqiqiy MCP SDK v2 (vendor/mcp.iife.js),
                    o‘quv terminali (shell.js — bash va coreutils, git-emu.js — Git obyekt modeli), HTML/CSS oynasi
  src/lib/          backend klienti, sessiya, qoralamalar, progress store
  src/components/   sahifa qismlari: Rack — tomlar stoykasi, LabHero — laboratoriya xaritasi, Oddiy — bob boshidagi sodda tushuntirish, Poster — kartochka rasmi, Logo
  src/review/       nazorat savollari va takrorlash (jadval — src/lib/srs.js)
  src/sim/          simulyatsiyalar: registry.js (ro‘yxat), scenes/ (oqim va kod ijrosi ssenariylari), widgets/ (sozlanadigan), terminal/ (jonli terminal)
                    kino/ — oqim sahnasining uch ko‘rinishi: Kino (3D), Tekis (2D), Ketma (sxema); dunyo/ — 3D qurilmalar, kabellar, kamera
                    film/ — bosh sahifadagi sahna; three/ — Blocks3D (erkin 3D chizma, 2D’ga silliq o‘tadi); vis/ — qatlamlar stoykasi, vaqt o‘qi, anatomiya
                    FlowSim, TraceSim, StepSim, ChooseSim, CardsSim pleyerlari; tekshirish — node app/sim-check.mjs
  public/qurilma/   qurilmalar: shakl (json), tomonlarining suratlari (webp) va kartochka rasmi (`_t.webp`); public/film/ — bosh sahifa sahnasi (film-siqish.py)
api/              NestJS 12 API (ESM, TypeScript 7)
  src/              auth, users, progress, drafts, leaderboard, health
  drizzle/          SQL migratsiyalar
  test/             unit + e2e (Vitest, haqiqiy PostgreSQL)
e2e/              Brauzer smoke testi (Playwright): brauzer → veb → API → baza; labels.cjs — 3D yorliqlar tekshiruvi
deploy/           web.Dockerfile, nginx, Caddyfile
compose.yaml      PostgreSQL + migrate + API + veb (+ Caddy)
.github/          CI, Docker image’lar, GitHub Pages, server deploy
docs/adr/         Arxitektura qarorlari
```

## Tez boshlash (Docker Compose)

Talablar: Docker 24+ (Compose v2).

```bash
cp .env.example .env
# .env ichida: POSTGRES_PASSWORD va JWT_SECRET (buyruqlar faylda yozilgan)
docker compose up -d --build
# → http://localhost:8080
```

`compose.yaml` ketma-ketligi: `db` sog‘lom bo‘lgach `migrate` (bir martalik) migratsiyalarni qo‘llaydi, keyin `api` ishga tushadi, u sog‘lom bo‘lgach `web` (nginx). Baza ichki tarmoqda, tashqariga port ochilmaydi.

Foydali buyruqlar:

```bash
docker compose ps                       # holat va health
docker compose logs -f api              # API loglari (JSON, pino)
docker compose run --rm migrate         # migratsiyalarni qo‘lda qo‘llash
docker compose exec db psql -U qollanma # baza konsoli
docker compose down                     # to‘xtatish (ma’lumotlar pgdata volume’da qoladi)
```

## Lokal ishlab chiqish

Talablar: Node.js 22.12+ (tavsiya — 26), PostgreSQL 16+, Python 3.12+ (faqat kontentni o‘zgartirsangiz).

**1. Baza** (Docker bilan eng osoni):

```bash
docker run -d --name qollanma-pg -p 127.0.0.1:5432:5432 \
  -e POSTGRES_USER=qollanma -e POSTGRES_PASSWORD=qollanma -e POSTGRES_DB=qollanma postgres:18-alpine
docker exec qollanma-pg createdb -U qollanma qollanma_test   # testlar uchun
```

**2. API** — `http://localhost:3000`:

```bash
cd api
cp .env.example .env        # lokal sozlamalar (COOKIE_SECURE=false); JWT_SECRET ni almashtiring
npm ci
npm run build && npm run db:migrate
npm run dev                 # tsc --watch
npm run start:dev           # boshqa terminalda: node --watch, .env ni o‘qiydi
```

**3. Veb** — `http://localhost:5173`:

```bash
cd app
npm ci
npm run dev:web             # backend’li rejim, /api → localhost:3000 (API_PROXY bilan o‘zgartiriladi)
npm run dev                 # backend’siz rejim (artifact/Pages kabi)
```

### Kontentni tahrirlash

Boblar `content/tom*/NN-*.md` da, mashq testlari `app/specs.txt` va `app/specs-*.txt` da. O‘zgartirgandan keyin:

```bash
pip install -r requirements.txt
python content/export_app.py   # → app/public/content*.json, api/src/progress/catalog.json
python app/specs2json.py       # → app/public/specs-t*.json
```

Nazorat savollari `::: q` blokida: har savol ostida javobi bo‘ladi (`1. Savol?`, keyingi qatorda `   = Javob`). Javobsiz savol bo‘lsa eksport to‘xtaydi. Ilovada ular bob oxirida ochiladi va **Takrorlash** bo‘limida (1, 3, 7, 16, 35… kun) qayta chiqadi.

Mashq turi `app/specs*.txt` da `mode:` bilan beriladi: `code` (testlar), `tests` (o‘quvchi test yozadi), `predict` (natijani toping), `quiz` (savollar: `--- pick`, `many`, `order`, `line`, `fill`). Har mashqda spetsifikatsiya bo‘lishi shart, `sim-check.mjs` shuni tekshiradi:

```bash
node app/sim-check.mjs && node app/ts-check.mjs
```

“Sinab ko‘rish” tugmasi faqat brauzerda ishlashi tekshirilgan kodda chiqadi. Kod misoli o‘zgarsa, ro‘yxatni yangilash tartibi `e2e/try-check.cjs` boshida yozilgan.

Bobga simulyatsiya qo‘shish: ssenariyni `app/src/sim/scenes/` ga yozing, `registry.js` (va `thumbs.js`) ga qo‘shing va Markdown’da `::: sim <id> | izoh` + `:::` qo‘ying. Statik rasm yoki SVG chizma ishlatilmaydi: tushuncha harakatda ko‘rsatiladi. Ssenariy turlari (`kind`): `flow` (tugunlar orasida xabar), `trace` (kod ijrosi), `stack` (qatlamlar), `blocks` (erkin 3D), `anatomy` (matn qismlari), `time` (vaqt o‘qi), `choose` (tanlov daraxti), `cards` (kartochkalar).

Generatsiya qilingan JSON’lar repoda saqlanadi (Docker build Python’siz ishlashi uchun); CI ularning manbaga mosligini tekshiradi. `catalog.json` — server qaysi mashq qancha XP berishini shundan biladi, shuning uchun yangi mashq qo‘shilsa API ham qayta deploy qilinadi.

## Testlar

```bash
cd api && npm test                  # 47 ta unit + e2e test, haqiqiy PostgreSQL (TEST_DATABASE_URL)
cd api && npm run typecheck

# To‘liq tizim smoke testi: API (3000) va `npm run preview:web` (4173) ishlab turganda
cd e2e && npm ci && npx playwright install chromium
BASE_URL=http://localhost:4173/ node smoke.cjs

# 3D yorliqlar: har simulyatsiyaning har qadamida yozuvlar bir-birini yopmasin (~10 daqiqa; id berilsa — faqat o‘shalar)
BASE_URL=http://localhost:4173 node labels.cjs
BASE_URL=http://localhost:4173 W=1280 THEME=dark node labels.cjs rejimlar vaqt
```

Smoke test: mehmon mashq yechadi → ro‘yxatdan o‘tadi (progress serverga o‘tadi) → ikkinchi brauzerda kiradi (XP va kod qoralamasi keladi) → reyting → sahifa yangilansa sessiya saqlanadi → chiqqach lokal ma’lumot tozalanadi → mobil kenglik.

## API

Hammasi `/api/v1` ostida, xatolar — [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) `application/problem+json`. Kirish — `Authorization: Bearer <access token>` (15 daqiqa); yangilash — HttpOnly refresh cookie.

| Metod va yo‘l | Vazifa | Kirish |
|---|---|---|
| `POST /auth/register` | ro‘yxatdan o‘tish (5 / 10 daq) | ochiq |
| `POST /auth/login` | kirish (10 / daq) | ochiq |
| `POST /auth/refresh` | yangi access token, refresh token aylanadi | cookie |
| `POST /auth/logout` · `POST /auth/logout-all` | chiqish · barcha qurilmalardan | cookie · token |
| `POST /auth/password` | parolni almashtirish (boshqa sessiyalar yopiladi) | token |
| `GET · PATCH · DELETE /me` | profil, ism, hisobni o‘chirish | token |
| `GET /progress` · `POST /progress/sync` · `DELETE /progress` | progress: olish, birlashtirish, tozalash | token |
| `GET /drafts` · `GET · PUT · DELETE /drafts/:key` | kod qoralamalari (64 KB gacha, 1000 ta) | token |
| `GET /leaderboard?period=week\|all` | reyting (kirgan bo‘lsa — o‘z o‘rni) | ochiq |
| `GET /api/health/live` · `/api/health/ready` | konteyner va baza holati | ochiq |

### API muhit o‘zgaruvchilari

| O‘zgaruvchi | Standart | Izoh |
|---|---|---|
| `DATABASE_URL` | — | `postgres://user:pass@host:5432/db` |
| `JWT_SECRET` | — | kamida 32 belgi |
| `ACCESS_TOKEN_TTL_MIN` / `REFRESH_TOKEN_TTL_DAYS` | 15 / 30 | |
| `COOKIE_SECURE` | `true` | production’da majburiy; `true` bo‘lsa cookie nomi `__Secure-qollanma_rt` |
| `TRUST_PROXY` | `loopback` | Compose’da `uniquelocal` (nginx/Caddy Docker tarmog‘ida) |
| `CORS_ORIGINS` | bo‘sh | faqat veb boshqa domenda bo‘lsa |
| `PORT`, `LOG_LEVEL`, `DATABASE_POOL_MAX` | 3000, info, 10 | |

## Deploy

GitHub’ga yuklangach CI har push’da ishlaydi: kontent mosligi, API (typecheck, migratsiya mosligi, testlar, build, `npm audit`), vebning uchta build’i va brauzer smoke testi. `main` da hammasi o‘tsa, `ghcr.io/<owner>/qollanma-api` va `qollanma-web` image’lari chiqadi (`sha-<commit>` va `latest` teglari).

### 1. GitHub Pages — eng tez, bepul (backend’siz)

Settings → Pages → Source: **GitHub Actions**. Keyin `main` ga har push `pages.yml` orqali `https://<owner>.github.io/<repo>/` ga chiqadi. Hisob, sinxron va reyting bu versiyada yo‘q — progress brauzerda.

### 2. O‘z serveringiz — to‘liq tizim

Har qanday Linux VPS (1 vCPU, 1 GB RAM yetadi) + domen:

1. Serverda Docker o‘rnating; `/opt/qollanma/.env` yarating (`.env.example` asosida): sirlar, `DOMAIN=qollanma.example.uz`, `COMPOSE_PROFILES=tls`.
2. Domen DNS’ini serverga yo‘naltiring, 80/443 portlarni oching.
3. GitHub’da: Variables — `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PATH`, `PUBLIC_URL`; Secrets — `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS` (`ssh-keyscan <host>`). Environment `production` ga reviewer qo‘yib, qo‘lda tasdiqlashni yoqish mumkin.
4. Repo private bo‘lsa, serverda bir marta: `docker login ghcr.io` (`read:packages` huquqli token).

Shundan keyin CI muvaffaqiyatli tugagan har `main` commit’i `deploy.yml` orqali serverga chiqadi: compose fayllari nusxalanadi, aynan shu commit image’lari tortiladi, migratsiya va qayta ishga tushirish, so‘ng `/api/health/ready` tekshiriladi. Orqaga qaytish — Actions → Deploy → Run workflow, eski commit SHA bilan.

Qo‘lda (CI’siz) ham xuddi shunday: repo’ni serverga klon qiling va `docker compose --profile tls up -d --build`.

### 3. Boshqa variantlar

Docker image’lar har qanday konteyner platformasida ishlaydi (boshqariladigan PostgreSQL bilan): `api` image’i `DATABASE_URL`, `JWT_SECRET`, `COOKIE_SECURE=true` va `TRUST_PROXY` (platforma proxy’siga mos) bilan; migratsiya — release bosqichida `node dist/db/migrate.js`; `web` image’i `api:3000` ga proxy qiladi (`deploy/nginx/default.conf` dagi `upstream` ni platformadagi API manziliga moslang).

### Zaxira nusxa

```bash
docker compose exec -T db pg_dump -U qollanma -Fc qollanma > backup-$(date +%F).dump
docker compose exec -T db pg_restore -U qollanma -d qollanma --clean < backup-YYYY-MM-DD.dump
```

## Xavfsizlik

- Parollar — Argon2id (OWASP parametrlari), NIST 800-63B siyosati (kamida 15 belgi, mashhur parollar ro‘yxati), login vaqti foydalanuvchi bor-yo‘qligini oshkor qilmaydi.
- Access JWT (HS256, `iss`/`aud`, 15 daq) xotirada; refresh token — HttpOnly `__Secure-` cookie, bazada faqat SHA-256 xeshi, har ishlatilganda aylanadi, qayta ishlatilsa butun oila bekor qilinadi.
- CSRF — Fetch Metadata (`enableCsrfProtection`), xavfsizlik header’lari, qattiq CSP (nginx), rate limit (global va auth uchun alohida), so‘rov hajmi chegarasi.
- Progress sinxroni server katalogiga qarab tozalanadi: noma’lum mashq yoki ruxsatdan ortiq XP qabul qilinmaydi.
- Konteynerlar: root emas, `read_only`, `cap_drop: ALL`, baza ichki tarmoqda; image’lar `npm ci --ignore-scripts` bilan.

## Cheklovlar va keyingi qadamlar

- **Reyting halollikka asoslangan**: mashqlar brauzerda tekshiriladi, shuning uchun server XP’ni faqat chegaralaydi, yechimni qayta tekshirmaydi ([ADR 0004](docs/adr/0004-progress-sinxroni.md)).
- Parolni email orqali tiklash va email tasdiqlash hali yo‘q (SMTP provayder tanlanishi kerak).
- 4-tomdagi Claude API va Voyage — o‘quv nusxalar: SDK bilan bir xil interfeys, validatsiya, xatolar, oqim va prompt kesh simulyatsiyasi, lekin tarmoq so‘rovi yo‘q va javoblarni mashq o‘zi belgilaydi (`llm.respond`). MCP — haqiqiy SDK, xotiradagi transport bilan.
- 0-tomdagi terminal va Git — brauzerdagi o‘quv nusxalar: asosiy buyruqlar, quvurlar, skriptlar va Git’ning kundalik qismi natijasi haqiqiy bash va Git bilan solishtirib tekshirilgan, lekin hamma buyruq va bayroq yo‘q; `curl`, `dig` va `ssh` haqiqiy tarmoqqa chiqmaydi.
- 6-tomdagi arxitektura simulyatori (`app/src/runner/sdsim.js`) — deterministik suyuqlik modeli: navbat nazariyasi (M/M/c), kesh isishi, ulanishlar sig‘imi, failover, avtomasshtab kechikishi. Laboratoriyadagi topshiriqlar ham, YAML mashqlar ham, mashq ostidagi jonli sxema ham (`src/sim/arch/DesignPreview.vue`) shu bitta faylni ishlatadi; narx va tezliklar taxminiy.
- NestJS (2-tom) va Nuxt (1-tom) — o‘quv modellar: dekoratorlar, modullar, DI, guard/pipe/interceptor, `useFetch` va SSR oqimi kabi asosiy xulq bor, hamma imkoniyat emas. TypeScript, Vue, React, PostgreSQL va MCP SDK — haqiqiy paketlar.
- 3-tomdagi Redis va BullMQ — o‘quv nusxalar (API mos, server yo‘q); Dockerfile, Compose, nginx va workflow mashqlari bajarilmaydi, tahlil qilinadi.

- `app/` da TypeScript **6** qoladi: ilova kompilyatorni brauzerning o‘zida ishga tushiradi, 7 da esa bu JavaScript API yo‘q. Dependabot shu paketning katta versiyasini taklif qilmaydi (`.github/dependabot.yml`); `api/` esa TypeScript 7 da.

## Hujjatlar

- [ADR 0001 — Monorepo va texnologiyalar](docs/adr/0001-monorepo-va-stek.md)
- [ADR 0002 — Drizzle ORM](docs/adr/0002-drizzle-orm.md)
- [ADR 0003 — Autentifikatsiya](docs/adr/0003-autentifikatsiya.md)
- [ADR 0004 — Progress sinxroni va reyting](docs/adr/0004-progress-sinxroni.md)
- [ADR 0005 — Deploy](docs/adr/0005-deploy.md)
