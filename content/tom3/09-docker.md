---
num: 9
title: Docker va Compose: image’lar, konteynerlar va butun tizim bitta buyruqda
short: Docker
en: Containers, images, multi-stage builds and Compose
zone: amber
zonename: DevOps
roadmap: 11- va 29-haftalar
time: 10–12 soat
versions: Docker Engine 29.10 · Compose 5.8 · BuildKit 0.35 · Dockerfile 1.29
lead: TaskFlow endi bir necha qismdan iborat: sayt, API, ishchi, PostgreSQL va Redis. Har kompyuterda ularning to‘g‘ri versiyasini o‘rnatish qiyin, serverda ham shunday. **Docker** dasturni kerakli hamma narsasi bilan bitta “quti”ga joylaydi va u hamma joyda bir xil ishlaydi. **Docker Compose** esa shunday qutilarning hammasini bitta buyruq bilan ishga tushiradi. Mashqlarda Dockerfile va `compose.yaml` ni o‘zingiz yozasiz.
---

::: oddiy laptop / Kompyuteringiz / yig‘asiz | konteyner / Image / muhrlangan quti | server / Server / aynan o‘sha
Ilgari yukni har kemaga alohida joylashardi. Keyin bir xil o‘lchamli konteyner chiqdi: ichida nima bo‘lsa ham, kran ham, poyezd ham uni bir xil ko‘taradi. Docker dasturni shunday konteynerga soladi. “Menda ishlagan edi” degan gap tugaydi.
- Dasturni qutiga joylaysiz
- Beshta xizmatni bitta buyruq bilan yoqasiz
- Qutini kichik va xavfsiz qilasiz
:::

## Konteyner nima

**Bu nima.** Konteyner — alohida “xonacha”da ishlaydigan dastur: o‘z fayllari, o‘z tarmog‘i bor, qo‘shnilariga xalaqit bermaydi. Virtual mashinadan farqi — ichida butun operatsion tizim yo‘q, shuning uchun bir zumda ochiladi va kam joy oladi.

| So‘z | Nima | O‘xshatish |
|---|---|---|
| **Image** | Tayyor quti: dastur va unga kerakli hammasi, o‘zgarmaydi | Retsept bo‘yicha muzlatilgan taom |
| **Container** | Image’dan ishga tushirilgan dastur | Isitilgan taom |
| **Dockerfile** | Image’ni yasash ko‘rsatmasi | Retsept |
| **Registry** | Image’lar ombori: Docker Hub, GHCR | Do‘kon |
| **Volume** | Konteynerdan tashqarida turadigan ma’lumot (baza fayllari) | Tashqi disk |
| **Tag / digest** | `node:26-alpine` — nomi, keyin o‘zgarishi mumkin; `@sha256:…` — aniq nusxa | Nom va shtrix-kod |

**Asosiy qoida:** konteynerni istalgan payt o‘chirib, yangisini ochsa bo‘ladigan bo‘lsin. Shuning uchun ma’lumot uning ichida emas, volume’da; sozlamalar — muhit o‘zgaruvchilarida; jurnal — ekranga.

## Image qatlamlari va kesh

::: sim docker-qatlam | Bitta harf o‘zgardi — qaysi qatorlar qayta bajariladi?
:::

Dockerfile’ning har qatori — alohida **qatlam**. O‘zgarmagan qatlam tayyor olinadi, lekin **bittasi o‘zgarsa, undan keyingi hammasi** qaytadan bajariladi. Shuning uchun kam o‘zgaradigan narsa (kutubxonalar) yuqorida, ko‘p o‘zgaradigani (kod) pastda turadi.

```dockerfile
# ✗ har kod o‘zgarishida npm ci qaytadan (2–3 daqiqa)
COPY . .
RUN npm ci

# ✓ npm ci faqat package*.json o‘zgarganda
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
```

`docker build` butun papkani Docker’ga beradi. Keraksiz narsalarni `.dockerignore` ga yozing: aks holda `node_modules` va `.git` yig‘ishni sekinlashtiradi, `.env` esa image ichiga tushib, **parollaringiz** oshkor bo‘ladi.

```gitignore
# .dockerignore
node_modules
dist
.git
.env*
!.env.example
coverage
*.log
```

## Dockerfile ko‘rsatmalari

::: api FROM image[:tag][@digest] [AS nom] ¦ Dockerfile
Nimaning ustiga quramiz. Versiyani aniq yozing: `latest` bugun 26, ertaga 28 bo‘lib qolishi mumkin. `-alpine` — eng kichigi, `-slim` — biroz kattaroq, lekin ba’zi kutubxonalar bilan ishonchliroq, **distroless** — ichida terminal ham yo‘q, eng xavfsizi.

```dockerfile
# syntax=docker/dockerfile:1
ARG NODE_VERSION=26
FROM node:${NODE_VERSION}-alpine AS build
```

**Maslahat:** haqiqiy serverda aniq nusxani yozing (`node:26-alpine@sha256:…`), Dependabot uni yangilab turadi. **Tipik xato:** `latest` va har bosqichda har xil Node versiyasi.
:::

::: api COPY [--from=bosqich] [--chown=u:g] manba… manzil · RUN [--mount=…] buyruq ¦ Dockerfile
`COPY` — fayllarni image ichiga nusxalaydi. `RUN` — yig‘ish paytida buyruq bajaradi. `--mount` bilan berilgan narsa image’da **qolmaydi**: `type=cache` — npm yuklab olganlarini saqlab turadi, `type=secret` — maxfiy token, faqat shu qatorda ko‘rinadi.

```dockerfile
RUN --mount=type=cache,target=/root/.npm \
    --mount=type=secret,id=npmrc,target=/root/.npmrc \
    npm ci --no-audit --no-fund
```

**Tipik xato:** `npm install` — u versiyalarni o‘zgartirib yuborishi mumkin, `npm ci` yozing. Yana biri: ortiqcha faylni keyingi `RUN` da o‘chirish. U oldingi qatlamda baribir qoladi.
:::

::: api CMD ["exe", "arg"] · ENTRYPOINT · HEALTHCHECK · USER · EXPOSE ¦ Dockerfile
- `CMD` — konteyner ochilganda ishga tushadigan buyruq. Uni **qavs ichida** yozing: `["node", "dist/main.js"]`. Aks holda “to‘xta” degan signal dasturga yetib bormaydi.
- `USER` — kim nomidan ishlaydi. `node` yozing, admin (`root`) emas.
- `HEALTHCHECK` — “tirikmisan?” deb vaqti-vaqti bilan tekshirish.
- `EXPOSE` — qaysi port ishlatilishini aytib qo‘yadi, lekin uni ochmaydi.

```dockerfile
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=3s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health/ready').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "dist/main.js"]
```

::: izoh
`USER node` :: Buzilgan taqdirda ham hujumchi admin huquqini olmaydi.
`--interval=15s --timeout=3s…` :: Har 15 soniyada so‘raydi, 3 soniyada javob kutadi, 3 marta javob bo‘lmasa “kasal” deydi.
`fetch('http://127.0.0.1:3000/api/health/ready')` :: Dasturning o‘ziga so‘rov yuboradi: javob yaxshi bo‘lsa 0, aks holda 1.
:::

Compose’da `init: true` ham yozing: u “to‘xta” signalini to‘g‘ri yetkazadigan kichik yordamchini qo‘shadi.
:::

::: api ENV · ARG ¦ Dockerfile
`ENV` — image ichida qoladigan sozlama, `ARG` — faqat yig‘ish paytida beriladigan qiymat. **Ikkalasiga ham parol yozmang**: image’ni olgan har kim ko‘radi. Maxfiy narsa yig‘ishda `--mount=type=secret` bilan, ishga tushirishda tashqaridan beriladi.

```dockerfile
ENV NODE_ENV=production NODE_OPTIONS=--enable-source-maps
# ✗ ENV DATABASE_URL=postgres://taskflow:parol@db/taskflow
# ✗ ARG NPM_TOKEN
```
:::

## TaskFlow API uchun multi-stage Dockerfile

**Nega bir necha bosqich.** Yig‘ish uchun kompilyator va yordamchi kutubxonalar kerak, ishlash uchun — yo‘q. Birinchi bosqichda yig‘amiz, oxirgisiga faqat tayyor natijani ko‘chiramiz. Image 1 GB o‘rniga 150 MB bo‘ladi.

```dockerfile
# syntax=docker/dockerfile:1
ARG NODE_VERSION=26

# 1) build: barcha bog‘liqliklar, Prisma client, TypeScript → dist
FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund
COPY prisma ./prisma
COPY prisma.config.ts tsconfig*.json ./
# generate bazaga ulanmaydi, lekin prisma.config.ts dagi env() o‘zgaruvchini talab qiladi
RUN DATABASE_URL=postgresql://build@localhost/build npx prisma generate
COPY src ./src
RUN npm run build

# 2) faqat production bog‘liqliklari (install skriptlarisiz)
FROM node:${NODE_VERSION}-alpine AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev --ignore-scripts --no-audit --no-fund

# 3) migratsiya: Prisma CLI kerak — alohida target (docker compose run --rm migrate)
FROM build AS migrate
CMD ["npx", "prisma", "migrate", "deploy"]

# 4) runtime: kichik, root emas
FROM node:${NODE_VERSION}-alpine AS runtime
ENV NODE_ENV=production NODE_OPTIONS=--enable-source-maps
WORKDIR /app
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=3s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health/ready').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "dist/main.js"]
```

::: izoh
`FROM node:${NODE_VERSION}-alpine AS build` :: 1-bosqich: hamma kutubxona, kodni yig‘ish.
`npx prisma generate` :: Prisma kodini yasaydi. Bazaga ulanmaydi, shunchaki manzil so‘ragani uchun soxtasi berilgan.
`npm ci --omit=dev --ignore-scripts` :: 2-bosqich: faqat ishlash uchun kerakli kutubxonalar.
`FROM build AS migrate` :: 3-bosqich: jadvallarni yangilaydigan bir martalik image.
`COPY --from=build /app/dist ./dist` :: Oxirgi bosqichga faqat tayyor kod ko‘chiriladi.
:::

Ishchi uchun alohida image kerak emas: xuddi shu image, faqat boshqa buyruq — `command: ["node", "dist/main.worker.js"]`. Shu qo‘llanmaning `api/Dockerfile` i ham aynan shunday tuzilgan.

| Bosqich | Hajmi | Ichida |
|---|---|---|
| `node:26` (to‘liq) | ~1,1 GB | Kompilyatorlar, git, python |
| `build` | ~600 MB | Hamma kutubxona va kod |
| `runtime` (`-alpine`) | ~150–200 MB | Node, tayyor kod, kerakli kutubxonalar |
| distroless | ~100 MB | Terminal ham yo‘q |

**Sayt uchun image** — birinchi bosqichda Vite yig‘adi, ikkinchisida tayyor fayllar nginx’ga qo‘yiladi (10-bob).

## Docker Compose

::: sim compose-tarmoq | Ishga tushish tartibi, so‘rov yo‘li va “qulay bo‘lsin” deb ochilgan port.
:::

**Bu nima.** `compose.yaml` — bir nechta konteynerning umumiy tavsifi: qaysi image, qanday sozlama, qaysi port, kim kimni kutadi. `docker compose up -d` hammasini ishga tushiradi, `down` — to‘xtatadi.

```yaml
name: taskflow

x-app: &app                              # YAML anchor — api, worker, migrate uchun umumiy qism
  image: ${API_IMAGE:-taskflow-api:local}
  build: { context: ./api, target: runtime }
  environment: &app-env
    NODE_ENV: production
    DATABASE_URL: postgresql://taskflow:${POSTGRES_PASSWORD:?.env da bering}@db:5432/taskflow
    REDIS_URL: redis://redis:6379
  networks: [backend]

services:
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_DB: taskflow
      POSTGRES_USER: taskflow
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?.env da bering}
    volumes: [pgdata:/var/lib/postgresql]          # PostgreSQL 18+ image’larida yo‘l shu
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U taskflow -d taskflow"]
      interval: 5s
      retries: 20
    networks: [backend]                            # port tashqariga ochilmaydi

  redis:
    image: redis:8-alpine
    command: ["redis-server", "--appendonly", "yes", "--maxmemory-policy", "noeviction"]
    volumes: [redisdata:/data]
    healthcheck: { test: ["CMD", "redis-cli", "ping"], interval: 5s }
    networks: [backend]

  migrate:
    <<: *app
    build: { context: ./api, target: migrate }
    image: taskflow-migrate:local
    restart: "no"
    depends_on: { db: { condition: service_healthy } }

  api:
    <<: *app
    restart: unless-stopped
    init: true
    environment:
      <<: *app-env
      JWT_SECRET: ${JWT_SECRET:?.env da bering}
    depends_on:
      migrate: { condition: service_completed_successfully }
      redis: { condition: service_healthy }
    networks: [backend, frontend]

  worker:
    <<: *app
    command: ["node", "dist/main.worker.js"]
    restart: unless-stopped
    init: true
    stop_grace_period: 60s                         # faol vazifalar tugasin (8-bob)
    depends_on:
      migrate: { condition: service_completed_successfully }
      redis: { condition: service_healthy }

  web:
    build: { context: ., dockerfile: web/Dockerfile }
    ports: ["127.0.0.1:8080:80"]
    depends_on: { api: { condition: service_healthy } }
    networks: [frontend]

volumes:
  pgdata:
  redisdata:

networks:
  backend: { internal: true }                      # baza va Redis internetga chiqmaydi
  frontend:
```

Eng muhim joylari:

- **Konteynerlar bir-birini nomi bilan topadi:** baza `db:5432` da. `localhost` esa konteynerning **o‘zi** degani.
- **Kutish:** `condition: service_healthy` — baza haqiqatan tayyor bo‘lguncha, `service_completed_successfully` — jadvallar yangilanib bo‘lguncha. `condition` siz faqat ochilish tartibi saqlanadi.
- **`${VAR:?xabar}`** — `.env` da yozilmagan bo‘lsa, xabar chiqarib to‘xtaydi; `${VAR:-qiymat}` — odatiy qiymat. `.env` git’ga tushmaydi, namunasi (`.env.example`) tushadi.
- **`&app` va `<<: *app`** — takrorlanadigan qismni bir marta yozib, qayta ishlatish.
- **`volumes`** — baza fayllari shu yerda saqlanadi: konteyner o‘chsa ham qoladi. `down -v` esa ularni ham o‘chiradi, ehtiyot bo‘ling.
- **`backend: { internal: true }`** — baza va Redis internetdan ajratilgan.

### Dev rejimi: `compose watch`

O‘z kompyuteringizda har o‘zgarishda qayta yig‘ish shart emas: `watch` o‘zgargan fayllarni ishlab turgan konteynerga o‘zi ko‘chiradi:

```yaml
# compose.override.yaml — faqat lokal (docker compose avtomatik qo‘shadi)
services:
  api:
    build: { target: build }
    command: ["npm", "run", "start:dev"]
    ports: ["3000:3000", "9229:9229"]
    develop:
      watch:
        - { action: sync, path: ./api/src, target: /app/src }
        - { action: rebuild, path: ./api/package-lock.json }
  db:
    ports: ["127.0.0.1:5432:5432"]                 # lokal IDE/psql uchun, faqat shu kompyuterdan
```

`docker compose up --watch` deb ishga tushirasiz. Kod o‘zgarsa — nusxalanadi, kutubxonalar o‘zgarsa — image qayta yig‘iladi.

## Production’dagi konteyner

Kompyuteringizda ishlagan konteyner serverga chiqishdan oldin bir necha qoidaga moslanadi. Har biri bitta haqiqiy muammoning oldini oladi.

- **Bitta konteyner — bitta ish:** API, ishchi va migratsiya alohida.
- **Jurnal ekranga** yoziladi, faylga emas. Ko‘rish: `docker compose logs -f api`.
- **To‘g‘ri to‘xtash:** `CMD` qavs ichida, `init: true`, kodda `SIGTERM` ushlanadi.
- **Chegaralar:** `memory: 512M`, `cpus: "1.0"` — bitta konteyner hamma xotirani yeb qo‘ymasin.
- **`restart: unless-stopped`** — yiqilsa, o‘zi qayta ishga tushadi.
- **Image serverda yig‘ilmaydi:** uni GitHub yig‘ib, omborga qo‘yadi, server faqat yuklab oladi (11-bob).

::: rare
- **`docker buildx bake`** — bir nechta image’ni bitta faylda (HCL/JSON/Compose) tasvirlab, parallel qurish; Compose v5 build’ni Bake’ga topshiradi.
- **Multi-platform build** — `--platform linux/amd64,linux/arm64` (Apple Silicon noutbuk, ARM serverlar).
- **Kesh eksporti** — `--cache-to type=gha` / `type=registry`: CI’da build keshini saqlash (11-bob).
- **SBOM va provenance** — `--sbom=true --provenance=mode=max`: image tarkibi va qayerda qurilgani haqida imzolangan ma’lumot.
- **Rootless Docker / Podman** — daemon’ning o‘zi ham root’siz.
- **`docker init`** — loyiha uchun Dockerfile, `.dockerignore`, `compose.yaml` shablonlari.
- **Testcontainers** — testlarda haqiqiy PostgreSQL/Redis konteynerini koddan ko‘tarish.
- **Compose `models:`** — Docker Model Runner orqali lokal LLM’ni servis kabi ulash (4-tom).
:::

## Muqobillar

| Vosita | Qachon |
|---|---|
| **Podman** | Docker o‘rniga, admin huquqisiz ishlaydi |
| **containerd + nerdctl** | Minimal muhit, Kubernetes |
| **Kubernetes** | Ko‘p server va katta jamoa — Compose’dan keyingi qadam |
| **Tayyor xizmat** (Railway, Render, Fly.io) | Dockerfile’ni berasiz, serverni ular yuritadi |
| **Nix / Devbox** | Kompyuterda bir xil muhit, konteynersiz |
| **Buildpacks** | Dockerfile yozmasdan image yasash |

## Tipik xatolar

1. **Avval `COPY . .`, keyin `npm ci`** — har safar kutubxonalar qayta o‘rnatiladi.
2. **`.dockerignore` yo‘q** — `.env` image’ga tushadi.
3. **Parol `ENV` yoki `ARG` da.**
4. **Admin (`root`) nomidan ishlash.**
5. **`latest`** versiya.
6. **`CMD` qavssiz** — dastur “to‘xta” signalini olmaydi.
7. **Konteyner ichida `localhost`** — boshqa konteynerning nomini yozing.
8. **`condition` siz `depends_on`** — baza tayyor bo‘lmasdan API yiqiladi.
9. **Baza porti internetga ochiq** (`5432:5432`).
10. **Ma’lumot volume’siz** — konteyner yangilansa, yo‘qoladi.

## Xavfsizlik

- **Kichik va yangi asos:** alpine yoki slim, Dependabot yangilab tursin; image’ni skaner (Trivy, Docker Scout) tekshirsin.
- **Admin emas:** `USER node`; Compose’da `read_only: true`, `cap_drop: [ALL]`, `no-new-privileges:true`. Shu qo‘llanma API’si ham shunday ishlaydi.
- **Maxfiy qiymatlar:** yig‘ishda `--mount=type=secret`, ishlaganda muhit o‘zgaruvchisi; `.env` git’da yo‘q.
- **Tarmoq:** baza va Redis ichki tarmoqda; tashqariga faqat 80 va 443.
- **`/var/run/docker.sock` ni konteynerga bermang** — u butun serverga to‘liq huquq beradi.
- **Kutubxonalar:** `npm ci --ignore-scripts`, lock fayl, rasmiy image’lar.

::: new Docker 2025–2026
- **Docker Engine 29** (2025-noyabr): image’lar yangi usulda saqlanadi (containerd). Hozirgi versiya — **29.10.1**; unda vaqti-vaqti bilan ishlaydigan vazifalar (jobs) sinovda.
- **Docker Compose v5** (2025-dekabr): 2.40 dan keyin to‘g‘ridan-to‘g‘ri 5. Bu dasturning versiyasi, fayl formatiniki emas. Hozirgisi — **5.8.1**.
- **Dockerfile** — `# syntax=docker/dockerfile:1` yozilsa, doim eng yangi imkoniyatlar ishlaydi.
- **Docker Hardened Images** — juda kichik va doim yangilanadigan image’lar (`dhi.io/…`), bepul.
:::

## Mashqlar

Yozgan **Dockerfile** yoki **compose.yaml** haqiqatan ishga tushmaydi: sahifa uni o‘qib chiqadi va testlar qoidalarni tekshiradi (nechta bosqich, qaysi foydalanuvchi, kim kimni kutadi). “Ishga tushirish” tugmasi o‘qilgan natijani konsolga chiqaradi.

:::: ex oson | Dockerfile’ni tuzatish
Starter’dagi Dockerfile ishlaydi, lekin yomon: `node:latest`, avval hamma kod keyin `npm install`, root, shell shaklidagi `CMD`. Tuzating: `node:26-alpine`, avval faqat `package.json` va `package-lock.json` → `npm ci` → keyin kod, `npm run build`, `USER node`, exec shaklidagi `CMD ["node", "dist/main.js"]`.
::: ans
```dockerfile
FROM node:26-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
```
:::
::::

:::: ex o‘rta | Multi-stage
Hozirgi Dockerfile’da kerakmas narsalar ham image ichida qolyapti. Uni uch bosqichga ajrating:

- `build` — `npm ci` (kesh bilan), kod, `npm run build`;
- `prod-deps` — faqat ishlash uchun kerakli paketlar: `npm ci --omit=dev`;
- `runtime` — oxirgisi: `COPY --from=` bilan faqat `dist` va `node_modules`, `NODE_ENV=production`, `USER node`, `HEALTHCHECK` va massiv ko‘rinishidagi `CMD`.

Oxirgi bosqichda manba kod (`COPY . .` yoki `COPY src`) bo‘lmasin.
::: ans
```dockerfile
# syntax=docker/dockerfile:1
FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
RUN npm run build

FROM node:26-alpine AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev --ignore-scripts

FROM node:26-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=3s CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "dist/main.js"]
```
:::
::::

:::: ex o‘rta | Sirlar image’da
Dockerfile’da sirlar yozib qo‘yilgan: `ARG NPM_TOKEN` va `.npmrc`, `ENV DATABASE_URL=postgresql://…parol…`. Image’ni olgan har kim ularni o‘qiy oladi. Tuzating:

- npm kaliti — faqat o‘rnatish paytida ko‘rinsin: `RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci` (yig‘ish: `docker build --secret id=npmrc,src=$HOME/.npmrc .`);
- `DATABASE_URL` ni image’dan olib tashlang, uni Compose beradi;
- hech bir `ENV`/`ARG` da kalit, parol yoki parolli manzil qolmasin.
::: ans
```dockerfile
# syntax=docker/dockerfile:1
FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc \
    --mount=type=cache,target=/root/.npm \
    npm ci
COPY . .
RUN npm run build

FROM node:26-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "dist/main.js"]
```
`--mount=type=secret` fayli faqat shu `RUN` vaqtida mavjud va hech bir qatlamga yozilmaydi. `docker history --no-trunc` bilan tekshirib ko‘ring.
:::
::::

:::: ex o‘rta | TaskFlow uchun compose.yaml
TaskFlow’ning hamma qismini bitta buyruq bilan ishga tushiradigan `compose.yaml` yozing.

- `db` — `postgres:18-alpine`, parol `${POSTGRES_PASSWORD:?…}`, ma’lumot `pgdata` nomli volume’da (`/var/lib/postgresql`), `pg_isready` bilan tekshiruv, **porti ochilmagan**.
- `redis` — `redis:8-alpine`, `redis-cli ping` bilan tekshiruv.
- `migrate` — `./api` dan yig‘iladi, `npx prisma migrate deploy`, bir marta ishlaydi (`restart: "no"`), `db` tayyor bo‘lishini kutadi.
- `api` — `./api` dan yig‘iladi. `DATABASE_URL` da host `db`, `REDIS_URL` da host `redis`. Migratsiya muvaffaqiyatli tugashini va Redis tayyor bo‘lishini kutadi. Port: `127.0.0.1:3000:3000`.
::: ans
```yaml
services:
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_DB: taskflow
      POSTGRES_USER: taskflow
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?POSTGRES_PASSWORD kerak}
    volumes:
      - pgdata:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U taskflow -d taskflow"]
      interval: 5s
      retries: 20

  redis:
    image: redis:8-alpine
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s

  migrate:
    build: ./api
    command: ["npx", "prisma", "migrate", "deploy"]
    restart: "no"
    environment:
      DATABASE_URL: postgresql://taskflow:${POSTGRES_PASSWORD}@db:5432/taskflow
    depends_on:
      db: { condition: service_healthy }

  api:
    build: ./api
    environment:
      DATABASE_URL: postgresql://taskflow:${POSTGRES_PASSWORD}@db:5432/taskflow
      REDIS_URL: redis://redis:6379
    ports:
      - "127.0.0.1:3000:3000"
    depends_on:
      migrate: { condition: service_completed_successfully }
      redis: { condition: service_healthy }

volumes:
  pgdata:
```
:::
::::

:::: ex qiyin | Konteynerni qattiqlashtirish
Dasturga kimdir kirib olsa ham, kam zarar qila olsin. `api` va `db` ni himoyalang.

**`api`:**

- fayllarni o‘zgartirib bo‘lmasin: `read_only: true`, faqat `/tmp` ochiq (`tmpfs`);
- ortiqcha huquqlar olib tashlansin: `cap_drop: [ALL]`, `security_opt` da `no-new-privileges:true`;
- to‘g‘ri to‘xtasin: `init: true`, `stop_grace_period` kamida 20 s;
- xotirasi cheklansin: `deploy.resources.limits.memory`;
- ikkala tarmoqda: `backend`, `frontend`.

**`db`:** faqat `backend` tarmog‘ida (`internal: true`), porti ochilmagan.
::: ans
```yaml
services:
  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?kerak}
    volumes: [pgdata:/var/lib/postgresql]
    networks: [backend]

  api:
    image: taskflow-api:local
    read_only: true
    tmpfs: [/tmp]
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    init: true
    stop_grace_period: 30s
    deploy:
      resources:
        limits: { memory: 512M, cpus: "1.0" }
    ports: ["127.0.0.1:3000:3000"]
    networks: [backend, frontend]

volumes:
  pgdata:

networks:
  backend: { internal: true }
  frontend:
```
:::
::::

:::: ex o‘rta | Konteynerda ishlamayapti
To‘rt holat:

1. API konteyneri `connect ECONNREFUSED 127.0.0.1:5432`
2. `docker compose up` dan keyin API bir necha marta qayta ishga tushadi, keyin ishlaydi
3. Apple Silicon noutbukda qurilgan image server’da `exec format error` beradi
4. yuklangan rasmlar deploy’dan keyin yo‘qoladi, `EACCES: permission denied, mkdir '/app/uploads'`

Har biriga sabab va tuzatish.
::: ans
1) Konteyner ichida `localhost` — API’ning o‘zi; `DATABASE_URL` da host `db` (servis nomi) bo‘lishi kerak. 2) Baza hali tayyor emas — shartsiz `depends_on`; `db` ga healthcheck va `depends_on: db: condition: service_healthy` (yoki migratsiya orqali `service_completed_successfully`). 3) Image `linux/arm64` uchun qurilgan, server `amd64` — `docker buildx build --platform linux/amd64` (yoki ikkalasi uchun multi-platform), aslida image’larni CI’da qurish. 4) Fayllar konteynerning yoziladigan qatlamida edi (yangi konteyner — bo‘sh) va `USER node` papkaga yoza olmaydi: named volume `uploads:/app/uploads` (Dockerfile’da `RUN mkdir -p /app/uploads && chown node:node /app/uploads`), yaxshisi — obyekt ombori (S3/MinIO), chunki bir nechta API nusxasi bitta diskni bo‘lisha olmaydi.
:::
::::

:::: ex qiyin | Image’ni kichraytirish
TaskFlow API image’i 1,4 GB, uni yig‘ish 6 daqiqa oladi. `docker history` shuni ko‘rsatdi: `node:26` (Debian), `COPY . .` 380 MB, `RUN npm install` 650 MB, `RUN npm run build`, `RUN rm -rf node_modules/.cache`.

Nimalarni o‘zgartirasiz va har biri qancha tejaydi?
::: ans
1) `.dockerignore` (`node_modules`, `.git`, `dist`, `coverage`) — `COPY . .` 380 MB dan bir necha MB ga; build context tezroq. 2) Bog‘liqliklarni koddan oldin (`COPY package*.json` → `npm ci`) — kod o‘zgarganda kesh ishlaydi: CI build daqiqalardan soniyalarga (11-bobda GHA keshi bilan). 3) Multi-stage: yakuniy bosqichda faqat `dist` + `npm ci --omit=dev` — devDependencies (TypeScript, testlar, ESLint) yo‘qoladi, odatda 50–70% kamayadi. 4) `node:26-alpine` yoki `-slim` (yoki hardened) — asos ~1 GB dan ~50–150 MB ga. 5) `rm -rf` alohida `RUN` da hech narsani kamaytirmaydi — fayl oldingi qatlamda qoladi; tozalash o‘sha `RUN` ichida yoki multi-stage bilan. Natija: ~150–200 MB, build kesh bilan 30–60 soniya.
:::
::::

::: q
1. Image, konteyner, volume va registry farqi.
   = **Image** — o‘zgarmas shablon: kod, bog‘liqliklar, tizim fayllari qatlamlarda. **Konteyner** — undan ishga tushirilgan izolyatsiyalangan jarayon; o‘chirilsa ichidagi o‘zgarishlar yo‘qoladi. **Volume** — konteynerdan tashqarida saqlanadigan ma’lumot (baza). **Registry** — image’lar ombori (GHCR, Docker Hub): CI yuklaydi, server oladi.
2. Qatlamlar va build keshi qanday ishlaydi; nega `package*.json` avval ko‘chiriladi?
   = Dockerfile’dagi har ko‘rsatma alohida qatlam. Build’da ko‘rsatma va u ishlatgan fayllar o‘zgarmagan bo‘lsa, tayyor qatlam olinadi; bittasi o‘zgarsa, undan **keyingi hammasi** qayta bajariladi. `package*.json` avval ko‘chirilsa, kod o‘zgarganda `npm ci` keshdan olinadi; `COPY . .` avval bo‘lsa, har harf uchun hamma paket qayta o‘rnatiladi. [Farqini ko‘ring](#lab-docker-qatlam)
3. Multi-stage build nima beradi?
   = Birinchi bosqichda kompilyator va dev paketlar bilan build qilinadi, oxirgi bosqichga faqat natija ko‘chiriladi. Image bir necha barobar kichik, ichida manba kodi, TypeScript, keraksiz paketlar yo‘q — tez yuklanadi va hujum yuzasi kamroq.
4. `CMD` ning exec va shell shakllari farqi; PID 1 muammosi.
   = **Exec** (`["node", "dist/main.js"]`) — Node to‘g‘ridan-to‘g‘ri PID 1 bo‘ladi va `SIGTERM` ni oladi. **Shell** (`CMD node dist/main.js`) — `sh` orqali: signal ilovaga yetmaydi, 10 soniyadan keyin majburan o‘ldiriladi va so‘rovlar uziladi. PID 1 da signallar standart ishlovsiz qoladi va “zombi” jarayonlar yig‘ilmaydi — `init: true` yoki `tini` kichik init’ni oldiga qo‘yadi.
5. Nega sirlar `ENV`/`ARG` da bo‘lmasligi kerak va ularning o‘rniga nima?
   = Ikkalasi ham image tarixida qoladi: `docker history` yoki `docker inspect` bilan har kim o‘qiydi, registry’dan yuklab olgan odam ham. Build paytidagi sir — `RUN --mount=type=secret`; ishlash paytida — ishga tushirishda beriladigan muhit o‘zgaruvchisi yoki Compose/Docker secrets. Sir bir marta image’ga tushgan bo‘lsa, uni almashtirish shart.
6. Compose’da `depends_on` shartlari va healthcheck.
   = Shartsiz `depends_on` faqat **ishga tushirish tartibini** beradi: PostgreSQL konteyneri start oldi, lekin hali ulanish qabul qilmayapti. `condition: service_healthy` — healthcheck (`pg_isready`) o‘tguncha kutadi; `service_completed_successfully` — migratsiya kabi bir martalik konteyner tugashini kutadi. Baza keyin ham uzilishi mumkin, shuning uchun ilovada qayta ulanish baribir kerak.
7. Konteyner ichida `localhost` nimani anglatadi?
   = Konteynerning **o‘zini**. API konteyneridan `localhost:5432` — shu konteyner ichidagi hech narsa. Bazaga Compose’dagi servis nomi bilan murojaat qilinadi: `db:5432`. Host’dagi servisga esa `host.docker.internal`.
8. Named volume va bind mount farqi; ma’lumot qayerda yashashi kerak?
   = **Named volume** — Docker boshqaradigan joy: tez, host papkasiga bog‘liq emas; baza ma’lumoti shu yerda. **Bind mount** — host’dagi aniq papka konteyner ichida: ishlab chiqishda kodni jonli ko‘rish yoki sozlama fayl uchun. Konteynerning o‘z qatlamiga muhim narsa yozilmaydi — u konteyner bilan birga yo‘qoladi. Volume zaxira nusxa emas: backup alohida.
9. Konteynerni qattiqlashtirishning beshta usuli.
   = 1. Root bo‘lmagan foydalanuvchi (`USER node`).
   2. `read_only: true` va faqat kerakli joyga `tmpfs`.
   3. `cap_drop: [ALL]` va `no-new-privileges`.
   4. Xotira, CPU va jarayonlar limiti.
   5. Kichik, versiyasi (digest) mahkamlangan bazaviy image, CI’da skaner.

   Yana: baza porti tashqariga ochilmaydi, faqat ichki tarmoq.
:::

::: src
- [Docker: Dockerfile reference](https://docs.docker.com/reference/dockerfile/)
- [Docker: Building best practices](https://docs.docker.com/build/building/best-practices/)
- [Docker: Build secrets](https://docs.docker.com/build/building/secrets/)
- [Docker Compose: file reference](https://docs.docker.com/reference/compose-file/)
- [Docker Compose: Use Compose Watch](https://docs.docker.com/compose/how-tos/file-watch/)
- [Docker Engine 29 release notes](https://docs.docker.com/engine/release-notes/29/)
- [Docker Compose releases](https://github.com/docker/compose/releases)
- [Docker Hardened Images](https://docs.docker.com/dhi/)
- [Node.js Docker best practices](https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md)
:::
