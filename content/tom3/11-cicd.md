---
num: 11
title: CI/CD: GitHub Actions bilan tekshirish, image qurish va deploy
short: CI/CD
en: Continuous integration and delivery with GitHub Actions
zone: amber
zonename: DevOps
roadmap: 30-hafta
time: 8–10 soat
versions: GitHub Actions (2026) · checkout v7 · setup-node v7 · build-push-action v7
lead: Hozir yangi versiyani chiqarish uchun kimdir testlarni ishga tushirishni eslashi, image yig‘ishi, serverga kirib, buyruqlarni to‘g‘ri tartibda yozishi kerak. Bitta qadam unutilsa, sayt buziladi. **CI/CD** bu ishni o‘z zimmasiga oladi: yuborilgan kod o‘zi tekshiriladi va o‘zi chiqadi. Bobda GitHub Actions bilan tekshiruv, image yig‘ish, serverga chiqarish, eski versiyaga qaytish va shu jarayonning o‘zini himoya qilish tushuntiriladi.
---

::: oddiy laptop / Kod / yuborildi | konveyer / CI / tekshirdi, yig‘di | server / Server / yangilandi
Non zavodida xamir bir tomondan kiradi, tayyor non ikkinchi tomondan chiqadi. Orada harorat, og‘irlik va qadoq o‘zi tekshiriladi. CI/CD — kodning shunday yo‘li. Yomon xamir yarmida to‘xtaydi, do‘konga yetmaydi.
- Har o‘zgarish o‘zi tekshiriladigan qilasiz
- Yangi versiya o‘zi chiqadigan qilasiz
- Xato bo‘lsa bir daqiqada qaytarasiz
:::

## CI/CD nima

::: sim cicd | Hammasi yaxshi, test o‘tmadi va yangi versiya ishlamadi.
:::

**Bu nima.** **CI** (continuous integration) — har o‘zgarishni o‘zi tekshirish. **CD** (continuous delivery) — tekshirilganini o‘zi chiqarish.

| Bosqich | Qachon | Nima qilinadi | Natija |
|---|---|---|---|
| **CI** | Har pull request’da | Uslub, tiplar, testlar, yig‘ish | Yashil ✓ yoki qizil ✗; qizil bo‘lsa, qo‘shib bo‘lmaydi |
| **Delivery** | `main` ga qo‘shilganda | Image yig‘ilib, omborga qo‘yiladi | Istalgan payt chiqarsa bo‘ladi |
| **Deployment** | O‘zi yoki tasdiqdan keyin | Jadvallar yangilanadi, yangi versiya ochiladi, tekshiriladi | Yangi versiya ishlaydi yoki eskisi qoladi |

**Qoidalar:** `main` dagi kod doim ishlaydigan bo‘lsin; bitta kod uchun **bitta image** yig‘iladi va u sinov serveridan haqiqiysiga **o‘zgarmasdan** o‘tadi; serverga qo‘lda kirib o‘zgartirilmaydi.

## GitHub Actions tushunchalari

Qoidalar `.github/workflows/` papkasidagi YAML fayllarga yoziladi. So‘zlari:

| So‘z | Nima |
|---|---|
| **Workflow** | Bitta fayl: qachon ishga tushadi va nima qiladi |
| **Event** | Nima ishga tushiradi: `push`, `pull_request`, `workflow_dispatch` (tugma), `schedule` (vaqt), `workflow_run` (boshqasi tugagach) |
| **Job** | Alohida toza kompyuterda bajariladigan ish. Bir nechtasi bir vaqtda ketadi |
| **Step** | Ichidagi bitta qadam: `run:` — buyruq, `uses:` — tayyor qadam |
| **Runner** | Ish bajariladigan kompyuter: `ubuntu-latest` |
| **Action** | Boshqalar yozgan tayyor qadam: `actions/checkout` — kodni oladi |
| **Secrets / Variables** | Maxfiy (`secrets.X`) va oddiy (`vars.X`) sozlamalar |
| **Environment** | `staging`, `production`: o‘z maxfiy qiymatlari va kim tasdiqlashi |
| **`GITHUB_TOKEN`** | Har safar beriladigan vaqtinchalik kalit, huquqi `permissions:` bilan cheklanadi |

::: api on: { push, pull_request, workflow_dispatch, schedule } ¦ GitHub Actions
Qachon ishga tushishini aytadi. `paths` bilan “faqat shu fayllar o‘zgarsa” deb cheklasa bo‘ladi.

```yaml
on:
  push:
    branches: [main]
  pull_request:                       # fork’dan kelgan PR — sirlarsiz, read-only token
  workflow_dispatch:                  # Actions sahifasida “Run workflow” tugmasi
  schedule:
    - cron: '0 3 * * 1'
      timezone: Asia/Tashkent         # dushanba 03:00 Toshkent vaqti
```

**Tipik xato:** begona pull request uchun `pull_request_target` ishlatish. U **sizning maxfiy qiymatlaringiz** bilan ishlaydi: begona odam yozgan kodni shu yerda ishga tushirsangiz, repo’ni egallab oladi. 2026-dekabrdan ochiq repo’larda u odatda o‘chirilgan.
:::

::: api jobs.<id>: { runs-on, needs, if, services, strategy, timeout-minutes } ¦ GitHub Actions
Bitta ish. `needs` — qaysisidan keyin, `if` — qanday shartda, `services` — yonida ochiladigan baza va Redis, `timeout-minutes` — necha daqiqada to‘xtatilsin (yozilmasa, 6 soatgacha osilib turadi).

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    services:
      postgres:
        image: postgres:18-alpine
        env: { POSTGRES_USER: taskflow, POSTGRES_PASSWORD: taskflow, POSTGRES_DB: taskflow_test }
        ports: ['5432:5432']
        options: >-
          --health-cmd "pg_isready -U taskflow" --health-interval 5s --health-retries 20
    steps: …
  build:
    needs: [test]
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
```
:::

::: api permissions · concurrency ¦ GitHub Actions
`permissions` — kalitning huquqlari: umumiy joyda faqat o‘qish, yozish faqat kerakli ishda. `concurrency` — bir vaqtda bittasi ishlasin: pull request’da yangi kod kelsa, eski tekshiruv bekor qilinadi, chiqarishda esa **navbat kutiladi**.

```yaml
permissions:
  contents: read

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}   # main’dagi build’lar bekor qilinmaydi
```
:::

## TaskFlow uchun CI

Bu fayl GitHub’ga aytadi: “har yangi kodda toza kompyuter ochib, shu qadamlarni ketma-ket bajar”. Bittasi yiqilsa, kod qo‘shilmaydi. Fayl loyiha ichida turadi, alohida serverga kirish shart emas.

```yaml
name: CI
on:
  push: { branches: [main] }
  pull_request:

permissions:
  contents: read

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  api:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    defaults: { run: { working-directory: api } }
    services:
      postgres:
        image: postgres:18-alpine
        env: { POSTGRES_USER: taskflow, POSTGRES_PASSWORD: taskflow, POSTGRES_DB: taskflow_test }
        ports: ['5432:5432']
        options: --health-cmd "pg_isready -U taskflow" --health-interval 5s --health-retries 20
      redis:
        image: redis:8-alpine
        ports: ['6379:6379']
    env:
      DATABASE_URL: postgresql://taskflow:taskflow@localhost:5432/taskflow_test
      REDIS_URL: redis://localhost:6379
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with: { persist-credentials: false }
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '26'
          cache: npm
          cache-dependency-path: api/package-lock.json
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - name: Migratsiyalar schema.prisma bilan mos
        run: npx prisma migrate diff --from-migrations prisma/migrations --to-schema prisma/schema.prisma --exit-code
      - run: npx prisma migrate deploy
      - run: npm test -- --coverage
      - run: npm run build
```

::: izoh
`services:` :: Testlar uchun haqiqiy PostgreSQL va Redis ochiladi.
`uses: actions/checkout@…` :: Kodni shu kompyuterga oladi. `@` dan keyingi uzun raqam — aynan qaysi versiyasi.
`- run: npm ci` :: Kutubxonalarni o‘rnatadi.
`npx prisma migrate diff…` :: Sxema o‘zgarib, migratsiya yozilmagan bo‘lsa, xato beradi (6-bob).
`- run: npx prisma migrate deploy` :: Bo‘sh bazaga jadvallarni yaratadi.
`- run: npm test -- --coverage` :: Testlar.
:::

- **Baza haqiqiy bo‘lsin.** Soxta baza takror qiymat, tranzaksiya va RLS’ni tekshirmaydi.
- **Migratsiyani solishtirish** uchun ikkinchi bo‘sh baza kerak: `prisma.config.ts` da `datasource.shadowDatabaseUrl`.
- **Tezlik:** `cache: npm` yuklab olinganlarni saqlaydi; ishlar bir vaqtda ketadi; faqat hujjat o‘zgarsa, og‘irlarini o‘tkazib yuborish mumkin (`paths`).
- **`main` ni himoyalang** (Settings → Rules): faqat pull request orqali, tekshiruvlar **majburiy**, kamida bitta odam ko‘rgan.

## Image’lar: build va registry

Tekshiruv o‘tgach, `main` dagi koddan image yig‘ilib, GitHub omboriga (**GHCR**) qo‘yiladi:

```yaml
  images:
    needs: [api, web, e2e]
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write                 # ghcr.io ga push
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with: { persist-credentials: false }
      - uses: docker/setup-buildx-action@f87e5991a6d7451dcb8d9637bfbc97413f497069 # v4.4.1
      - uses: docker/login-action@8aa5831fb8d48d8f76594c7ddde61ae58019f550 # v4.8.0
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - id: meta
        uses: docker/metadata-action@dc802804100637a589fabce1cb79ff13a1411302 # v6.2.0
        with:
          images: ghcr.io/${{ github.repository_owner }}/taskflow-api
          tags: type=sha,format=long
      - uses: docker/build-push-action@c3c9e263c25d99ce0380d002d59b67737d91b0dc # v7.4.0
        with:
          context: api
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha,scope=api
          cache-to: type=gha,mode=max,scope=api
          provenance: mode=max
          sbom: true
```

::: izoh
`needs: [api, web, e2e]` :: Faqat hamma tekshiruv o‘tgandan keyin.
`packages: write` :: Omborga yozish huquqi — faqat shu ishga.
`tags: type=sha,format=long` :: Image nomiga kodning aniq raqami qo‘yiladi.
`cache-from: type=gha,scope=api` :: Oldingi yig‘ishdagi tayyor qatlamlar ishlatiladi (9-bob).
`sbom: true` :: Ichida qanday paketlar borligi ro‘yxati ham saqlanadi.
:::

Nomida `latest` emas, **aniq raqam** bo‘lsin: serverda qaysi versiya turganini bilasiz va eskisiga oson qaytasiz.

## Deploy

**Deploy** — yangi versiyani serverga chiqarish. Bitta server uchun eng sodda ishonchli yo‘l: SSH bilan kirib, Docker Compose’ni yangilash (shu qo‘llanma ham shunday):

```yaml
name: Deploy
on:
  workflow_run:
    workflows: [CI]
    types: [completed]
    branches: [main]
  workflow_dispatch:
    inputs:
      sha: { description: 'Qaysi commit (orqaga qaytish uchun)', required: false }

permissions:
  contents: read

concurrency:
  group: deploy-production
  cancel-in-progress: false               # deploy’ni yarmida to‘xtatmaslik

jobs:
  deploy:
    if: github.event_name == 'workflow_dispatch' || github.event.workflow_run.conclusion == 'success'
    runs-on: ubuntu-latest
    timeout-minutes: 15
    environment:
      name: production                    # tasdiqlovchi, faqat main, production sirlari
      url: https://taskflow.uz
    env:
      SHA: ${{ inputs.sha || github.event.workflow_run.head_sha }}
    steps:
      - name: SSH kaliti
        env:
          SSH_KEY: ${{ secrets.DEPLOY_SSH_KEY }}
          KNOWN_HOSTS: ${{ secrets.DEPLOY_KNOWN_HOSTS }}
        run: |
          install -m 700 -d ~/.ssh
          printf '%s\n' "$SSH_KEY" > ~/.ssh/deploy && chmod 600 ~/.ssh/deploy
          printf '%s\n' "$KNOWN_HOSTS" > ~/.ssh/known_hosts
      - name: Migratsiya va yangi versiya
        run: |
          ssh -i ~/.ssh/deploy deploy@${{ vars.DEPLOY_HOST }} "cd /opt/taskflow && \
            export API_IMAGE=ghcr.io/acme/taskflow-api:sha-$SHA && \
            docker compose pull && \
            docker compose run --rm migrate && \
            docker compose up -d --no-build --remove-orphans"
      - name: Health check
        run: |
          for i in $(seq 1 30); do curl -fsS https://taskflow.uz/api/health/ready && exit 0; sleep 2; done
          exit 1
```

::: izoh
`workflow_run:` :: CI tugagandan keyin boshlanadi.
`workflow_dispatch:` :: Yoki tugma bilan: eski versiyaga qaytish uchun raqamini yozasiz.
`cancel-in-progress: false` :: Boshlangan chiqarishni yarmida to‘xtatmaydi.
`environment:` :: `production` — maxfiy qiymatlari alohida, kimdir tasdiqlashi mumkin.
`docker compose pull` :: Yangi image’ni yuklab oladi.
`docker compose run --rm migrate` :: Avval jadvallarni yangilaydi.
`docker compose up -d…` :: Keyin yangi versiyani ochadi.
`curl -fsS https://taskflow.uz/api/health/ready` :: Bir daqiqagacha “tayyormisan?” deb so‘raydi. Javob bo‘lmasa, chiqarish “muvaffaqiyatsiz” deb belgilanadi.
:::

**Chiqarish usullari:**

| Usul | Qanday | Sayt to‘xtaydimi | Qachon |
|---|---|---|---|
| **Recreate** | Eskisi to‘xtaydi, yangisi ochiladi | Bir necha soniya | Kichik loyiha |
| **Rolling** | Serverlar bittadan almashadi | Yo‘q | 2 va undan ko‘p nusxa |
| **Blue-green** | Yangisi yonida to‘liq ochiladi, keyin birdan o‘tiladi | Yo‘q, bir zumda qaytsa ham bo‘ladi | Muhim tizimlar |
| **Canary** | Avval 5 foiz odamga, yaxshi bo‘lsa ko‘proq | Yo‘q | Ko‘p foydalanuvchi |

**Baza bilan ehtiyot bo‘ling.** Eski va yangi kod bir muddat birga ishlaydi. Migratsiya eski kodni buzmasin: avval qo‘shing, eskisini keyingi safar o‘chiring (6-bob).

**Eski versiyaga qaytish:** tugmani bosib, oldingi raqamni yozasiz, image omborda tayyor. Bazadagi o‘zgarish esa qaytmaydi, shuning uchun xavflisidan oldin zaxira nusxa oling.

**Bulutga chiqarishda** uzoq muddatli kalit saqlamang: **OIDC** bilan bulut GitHub’ga qisqa muddatli ruxsat beradi.

## CI xavfsizligi

Bu jarayonda hamma kalitlar bor: server, ombor, maxfiy qiymatlar. Uni buzgan odam butun mahsulotni oladi. 2025-yilda mashhur `tj-actions/changed-files` buzilib, minglab repo’larning kalitlari oshkor bo‘lgan.

- **Tayyor qadamlarni aniq raqam bilan yozing:** `actions/checkout@3d3c42e…`. `@v7` ni egasi (yoki uni buzgan odam) boshqa kodga almashtirishi mumkin, uzun raqamni — yo‘q. Dependabot ularni yangilab turadi.
- **Huquq kam bo‘lsin:** umumiy joyda `contents: read`.
- **`persist-credentials: false`** — kalit papkada qolib ketmasin.
- **Begona matnni buyruq ichiga qo‘shmang.** `run: echo "${{ github.event.pull_request.title }}"` da sarlavhaga buyruq yozib yuborsa, u **bajariladi**. Matnni o‘zgaruvchi orqali bering: `env: { TITLE: ${{ … }} }`, keyin `run: echo "$TITLE"`.
- **`pull_request_target` va `workflow_run`** da begona kodni ishga tushirmang.
- **Maxfiy qiymatlar** faqat kerakli joyda tursin va jurnalga chiqmasin.
- **Tekshiruvchilar:** `actionlint` — yozuv xatolari, `zizmor` — xavfsizlik xatolari.

::: rare
- **Reusable workflow’lar** (`on: workflow_call`) va **composite action**’lar — bir xil CI’ni ko‘p repoda.
- **Merge queue** — PR’lar `main` ga navbat bilan, har biri oxirgi `main` bilan birga tekshirilib qo‘shiladi.
- **Parallel qadamlar** (2026-iyun) — `parallel:` guruhi yoki `background: true` + `wait`/`cancel` (masalan, server’ni fonda ko‘tarib, e2e testlarni yurgizish).
- **Self-hosted va kattaroq runner’lar**, ARM64 runner’lar.
- **`act`** — workflow’ni lokal Docker’da sinash.
- **release-please / semantic-release** — conventional commit’lardan versiya va CHANGELOG.
- **GitOps** (Argo CD, Flux) — Kubernetes’da kerakli holat Git’da, klaster o‘zi moslashadi.
- **Artifact attestations** (`actions/attest-build-provenance`) — image’ga imzolangan kelib chiqish guvohnomasi, deploy oldidan `gh attestation verify`.
:::

## Muqobillar

| Vosita | Qachon |
|---|---|
| **GitLab CI/CD** | Kod GitLab’da |
| **Forgejo / Gitea Actions, Woodpecker** | Git ham, tekshiruv ham o‘z serveringizda |
| **CircleCI, Buildkite** | Juda katta loyihalar |
| **Jenkins** | Eski tashkilotlar |
| **Dagger** | Qoidalarni YAML emas, kod bilan yozish |
| **Kamal** | SSH orqali saytni to‘xtatmasdan chiqarish |
| **Coolify, Dokku** | O‘z serveringizda “push qildim — chiqdi” |
| **Argo CD / Flux** | Kubernetes |

## Tipik xatolar

1. **Testlar faqat kompyuterda** — CI yo‘q yoki majburiy emas.
2. **Har server uchun alohida yig‘ish** — sinalgani boshqa, chiqqani boshqa.
3. **`latest` bilan chiqarish.**
4. **Migratsiya unutilgan** yoki eski kodni buzadi.
5. **Chiqqandan keyin tekshirilmaydi** — “muvaffaqiyatli”, lekin sayt ishlamaydi.
6. **`@main` yoki `@v7`** — aniq raqam yozilmagan.
7. **`permissions` yozilmagan.**
8. **Begona matn `run:` ichida.**
9. **`timeout-minutes` yo‘q.**
10. **Chiqarish yarmida bekor qilinadi.**

## Xavfsizlik

- **Eng kam huquq** har faylda; haqiqiy serverga chiqarishni kimdir tasdiqlaydi.
- **Aniq versiyalar:** qadamlar uzun raqam bilan, kutubxonalar `npm ci` bilan.
- **Maxfiy qiymatlar** faqat kerakli joyda; bilib qolingan bo‘lsa, darhol almashtiring.
- **Begona matn** (sarlavha, branch nomi) faqat o‘zgaruvchi orqali.
- **Begona pull request** maxfiy qiymatlarsiz tekshiriladi.
- **Image va jurnalda** parol yo‘q.
- **`.github/workflows/**`** o‘zgarsa, alohida odam ko‘rib chiqsin.

::: new GitHub Actions 2025–2026
- **Narx** (2026-yanvar): GitHub kompyuterlari 39% gacha arzonlashdi, ochiq repo’larda bepul.
- **YAML’da `&` va `*`** (2025-sentabr) ishlaydi, `<<` — yo‘q.
- **`case()`** (2026-yanvar) — shartga qarab qiymat tanlash.
- **`schedule` da `timezone`** (2026-mart) — Toshkent vaqti bilan.
- **Bir vaqtda bajariladigan qadamlar** (2026-iyun): `parallel:`, `background: true`.
- **Himoya** (2026-sentabr): kim va nima ishga tushira olishi cheklanadi; ochiq repo’larda `pull_request_target` odatda o‘chiq.
- **`ubuntu-latest` → Ubuntu 26.04** (2026-kuz): Node 24, Docker 29, Compose 5.
- **Yangi versiyalar:** `checkout@v7`, `setup-node@v7`, `build-push@v7`.
:::

## Mashqlar

Mashqlarda **workflow YAML** faylini yozasiz. Sahifa uni o‘qiydi va testlar qoidalarni tekshiradi: qachon ishga tushadi, qanday huquqi bor, qadamlar tartibi, xavfsizlik. Tayyor qadamlarning uzun raqamlarini shu bobdan oling.

:::: ex oson | Birinchi CI
`ci.yml`: `main` ga push va har PR’da; `permissions: contents: read`; `test` job’i `ubuntu-latest` da, `timeout-minutes: 10`: checkout, `setup-node` (Node `26`, `cache: npm`), `npm ci`, `npm run lint`, `npm test`.
::: ans
```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '26'
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test
```
:::
::::

:::: ex o‘rta | Haqiqiy baza bilan testlar
GitHub’dagi testlar haqiqiy baza bilan ishlasin. `test` job’iga qo‘shing:

- `services`: `postgres` (`postgres:18-alpine`, foydalanuvchi/parol/baza — `taskflow`/`taskflow`/`taskflow_test`, `5432:5432`, `pg_isready` tekshiruvi) va `redis` (`redis:8-alpine`, `6379:6379`);
- `env` da `DATABASE_URL` (`localhost:5432/taskflow_test`) va `REDIS_URL`;
- qadamlar: `npm ci` → `npx prisma migrate deploy` → `npm test`.

Pull request’ga yangi commit kelsa, eski tekshiruv to‘xtatilsin (`concurrency`), `main` da esa to‘xtatilmasin.
::: ans
```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    services:
      postgres:
        image: postgres:18-alpine
        env:
          POSTGRES_USER: taskflow
          POSTGRES_PASSWORD: taskflow
          POSTGRES_DB: taskflow_test
        ports: ['5432:5432']
        options: >-
          --health-cmd "pg_isready -U taskflow -d taskflow_test"
          --health-interval 5s --health-retries 20
      redis:
        image: redis:8-alpine
        ports: ['6379:6379']
    env:
      DATABASE_URL: postgresql://taskflow:taskflow@localhost:5432/taskflow_test
      REDIS_URL: redis://localhost:6379
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '26'
          cache: npm
      - run: npm ci
      - run: npx prisma migrate deploy
      - run: npm test
```
:::
::::

:::: ex o‘rta | Image’ni GHCR’ga
`image` job’i: faqat `test` muvaffaqiyatli bo‘lgach va faqat `main` ga push’da; `permissions` — `contents: read`, `packages: write`; qadamlar: checkout, `docker/setup-buildx-action`, `docker/login-action` (`ghcr.io`, `github.actor`, `secrets.GITHUB_TOKEN`), `docker/metadata-action` (`ghcr.io/<owner>/taskflow-api`, tag `type=sha,format=long`), `docker/build-push-action` (`push: true`, meta tag va label’lari, `type=gha` kesh).
::: ans
```yaml
  image:
    needs: [test]
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    timeout-minutes: 20
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: docker/setup-buildx-action@f87e5991a6d7451dcb8d9637bfbc97413f497069 # v4.4.1
      - uses: docker/login-action@8aa5831fb8d48d8f76594c7ddde61ae58019f550 # v4.8.0
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - id: meta
        uses: docker/metadata-action@dc802804100637a589fabce1cb79ff13a1411302 # v6.2.0
        with:
          images: ghcr.io/${{ github.repository_owner }}/taskflow-api
          tags: type=sha,format=long
      - uses: docker/build-push-action@c3c9e263c25d99ce0380d002d59b67737d91b0dc # v7.4.0
        with:
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```
(To‘liq faylda `on`, `permissions` va `test` job’i ham bo‘ladi.)
:::
::::

:::: ex qiyin | Xavfli workflow
Pull request’ga o‘zi izoh yozadigan bu workflow to‘rt xil xavfli: begona odam kodini sirlar bilan ishga tushiradi (`pull_request_target` va `npm install`), hamma narsaga huquqi bor (`permissions: write-all`), tayyor action’lar o‘zgaruvchan versiyada (`@main`/`@v7`), sarlavha to‘g‘ridan-to‘g‘ri buyruqqa qo‘yilgan (`${{ github.event.pull_request.title }}`). Tuzating:

- hodisa — `pull_request`;
- huquqlar: yuqorida `contents: read`, job’da faqat `pull-requests: write`;
- hamma `uses` — 40 belgili SHA bilan;
- sarlavha `env` orqali beriladi;
- checkout’da `persist-credentials: false`;
- `run:` ichida `secrets.` va `github.event.` qolmasin.
::: ans
```yaml
name: PR izohi
on:
  pull_request:

permissions:
  contents: read

jobs:
  comment:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    permissions:
      contents: read
      pull-requests: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Sarlavhani tekshirish
        env:
          TITLE: ${{ github.event.pull_request.title }}
        run: |
          case "$TITLE" in
            feat:*|fix:*|docs:*|chore:*) echo "Sarlavha conventional commit formatida" ;;
            *) echo "::warning::Sarlavha 'feat: …' yoki 'fix: …' bilan boshlansin" ;;
          esac
      - name: Izoh
        env:
          GH_TOKEN: ${{ github.token }}
          PR: ${{ github.event.pull_request.number }}
        run: gh pr comment "$PR" --body "Rahmat! CI tekshiruvi boshlandi."
```
:::
::::

:::: ex qiyin | Production deploy
Testlar o‘tgach, serverga o‘zi chiqaradigan `deploy.yml` ni yozing.

- **Qachon ishlaydi:** `CI` workflow’i `main` da tugaganda (`workflow_run`, `completed`) va qo‘lda (`workflow_dispatch`, ixtiyoriy `sha` bilan). Job `if` — qo‘lda yoki CI `success` bo‘lsa.
- **Bir vaqtda bittasi:** `concurrency` — `deploy-production`, boshlangani **bekor qilinmaydi**.
- `environment: production` (`url` bilan), `timeout-minutes`.
- **Qadamlar:** SSH kaliti (sirlar `env` orqali) → bitta `run` da `docker compose pull` → `docker compose run --rm migrate` → `docker compose up -d` → `curl` bilan ishlayotganini tekshirish.
- Image belgisi — `SHA`, `latest` emas: qaysi versiya chiqqani aniq bo‘lsin.
::: ans
```yaml
name: Deploy
on:
  workflow_run:
    workflows: [CI]
    types: [completed]
    branches: [main]
  workflow_dispatch:
    inputs:
      sha:
        description: Qaysi commit
        required: false

permissions:
  contents: read

concurrency:
  group: deploy-production
  cancel-in-progress: false

jobs:
  deploy:
    if: github.event_name == 'workflow_dispatch' || github.event.workflow_run.conclusion == 'success'
    runs-on: ubuntu-latest
    timeout-minutes: 15
    environment:
      name: production
      url: https://taskflow.uz
    env:
      SHA: ${{ inputs.sha || github.event.workflow_run.head_sha }}
    steps:
      - name: SSH kaliti
        env:
          SSH_KEY: ${{ secrets.DEPLOY_SSH_KEY }}
          KNOWN_HOSTS: ${{ secrets.DEPLOY_KNOWN_HOSTS }}
        run: |
          install -m 700 -d ~/.ssh
          printf '%s\n' "$SSH_KEY" > ~/.ssh/deploy && chmod 600 ~/.ssh/deploy
          printf '%s\n' "$KNOWN_HOSTS" > ~/.ssh/known_hosts
      - name: Migratsiya va yangi versiya
        run: |
          ssh -i ~/.ssh/deploy deploy@taskflow.uz "cd /opt/taskflow && \
            export API_IMAGE=ghcr.io/acme/taskflow-api:sha-$SHA && \
            docker compose pull && \
            docker compose run --rm migrate && \
            docker compose up -d --no-build"
      - name: Health check
        run: |
          for i in $(seq 1 30); do
            curl -fsS https://taskflow.uz/api/health/ready && exit 0
            sleep 2
          done
          exit 1
```
:::
::::

:::: ex o‘rta | Yomon migratsiya va orqaga qaytish
Deploy’dan keyin API `column "due_at" does not exist` bilan yiqilmoqda: yangi kod `tasks.due_date` ni `due_at` ga qayta nomlovchi migratsiya bilan chiqdi, rolling deploy paytida eski nusxalar ham ishlayapti. Hozir nima qilasiz va bu qayta takrorlanmasligi uchun pipeline’ga nimani qo‘shasiz?
::: ans
**Hozir:** oldingi SHA bilan qo‘lda deploy (`workflow_dispatch`, `sha`) — lekin baza allaqachon yangi sxemada: eski kod `due_date` ni topa olmaydi. Shuning uchun tezkor yechim — oldinga tuzatish (hotfix) yoki ustunni qaytaruvchi migratsiya (`ALTER TABLE … RENAME COLUMN due_at TO due_date` — faqat yangi kod ham to‘xtatilgan bo‘lsa). Zaxiradan tiklash — oxirgi chora (deploy’dan keyingi ma’lumot yo‘qoladi). **Oldini olish:** qayta nomlash o‘rniga expand–contract (6-bob): 1) `due_at` qo‘shish va ikkalasiga yozish, ma’lumotni ko‘chirish; 2) kodni `due_at` ga o‘tkazish; 3) keyingi relizda `due_date` ni o‘chirish. Pipeline’da: CI’da migratsiyalarni **oldingi reliz kodi** bilan ham sinash (yoki `RENAME`/`DROP COLUMN` ni linter bilan taqiqlash — masalan, Squawk), staging’da avtomatik deploy + smoke test, production — tasdiq bilan, deploy’dan keyin xatolar ulushi bo‘yicha avtomatik alert (12-bob).
:::
::::

::: q
1. CI, continuous delivery va continuous deployment farqi.
   = **CI** — har o‘zgarish avtomatik tekshiriladi: lint, tiplar, testlar, build. **Continuous delivery** — tekshirilgan har commit production’ga chiqishga tayyor, tugmani odam bosadi. **Continuous deployment** — tugma ham yo‘q: hamma tekshiruvdan o‘tgani o‘zi chiqadi. Oxirgisi kuchli testlar, kuzatuv va tez rollback talab qiladi. [Quvurni ko‘ring](#lab-cicd)
2. Workflow, job, step, runner, action — har biri nima?
   = **Workflow** — bitta YAML fayl: qachon va nima ishlaydi. **Job** — alohida mashinada bajariladigan qadamlar to‘plami; job’lar standart holatda parallel. **Step** — job ichidagi bitta buyruq yoki action. **Runner** — bajaradigan mashina. **Action** — tayyor qayta ishlatiladigan qadam (`actions/checkout`).
3. Nega integratsiya testlari `services` dagi haqiqiy PostgreSQL bilan?
   = Mock yoki SQLite sizning SQL’ingizni tekshirmaydi: `ON CONFLICT`, JSONB, izolyatsiya, migratsiya faqat haqiqiy PostgreSQL’da ishlaydi. `services` job yoniga production bilan bir xil versiyadagi konteynerni ko‘taradi: migratsiyalar har PR’da noldan bajariladi — sinishi deploy’da emas, shu yerda chiqadi.
4. Image tag’i sifatida nega commit SHA va nega bitta image barcha muhitlarga?
   = SHA aniq bitta kodni bildiradi: production’da nima turgani ma’lum, orqaga qaytish — oldingi SHA. `latest` esa har kuni boshqa narsa. Bitta image hamma muhitga, chunki qayta build qilinsa boshqa narsa hosil bo‘lishi mumkin — staging’da **sinalgan narsaning o‘zi** chiqishi kerak; muhitlar faqat sozlamalari bilan farq qiladi.
5. `concurrency` ning CI va deploy’dagi farqli sozlanishi.
   = CI’da guruh — branch, `cancel-in-progress: true`: yangi push kelsa eski tekshiruvning foydasi yo‘q. Deploy’da guruh — muhit (`deploy-production`), `cancel-in-progress: false`: yarmida to‘xtatilgan deploy tizimni noma’lum holatda qoldiradi, keyingisi esa navbat kutadi.
6. Deploy strategiyalari: recreate, rolling, blue-green, canary.
   = **Recreate** — eskisini o‘chirib yangisini yoqish: sodda, uzilish bor. **Rolling** — nusxalar birma-bir almashadi: uzilishsiz, ikki versiya bir vaqtda ishlaydi. **Blue-green** — yonma-yon to‘liq yangi muhit, trafik bir zumda ko‘chadi va bir zumda qaytadi; resurs ikki baravar. **Canary** — avval 1–5% foydalanuvchi, metrika yaxshi bo‘lsa kengaytiriladi: katta trafik va yaxshi kuzatuv kerak.
7. Uzilishsiz deploy uchun migratsiyalarga qanday talab?
   = Deploy paytida eski va yangi kod bir vaqtda bitta baza bilan ishlaydi, demak migratsiya **eski kodga ham mos** bo‘lishi kerak. Avval qo‘shish, keyin kod, eng oxirida o‘chirish (expand → contract): ustunni nomlash yoki o‘chirish bitta relizda qilinmaydi. Rollback migratsiyani qaytarmaydi — shuning uchun qadamlar kichik va mos.
8. Action’larni SHA bilan mahkamlash va `permissions` nima uchun?
   = `@v7` tag’ini muallif yoki hisobini o‘g‘irlagan odam boshqa kodga ko‘chirishi mumkin, SHA esa o‘zgarmaydi — bir marta ko‘rib chiqqaningiz ishlayveradi; Dependabot yangilab PR ochadi. `permissions` token huquqini cheklaydi: standart `contents: read`, yozish faqat kerakli job’da. Buzilgan action qila oladigan zarar shu huquqlar bilan chegaralanadi.
9. Skript inyeksiyasi va `pull_request_target` xavfi.
   = `run: echo "${{ github.event.pull_request.title }}"` da sarlavha buyruq matniga **qo‘shiladi**: `"; curl …` degan sarlavha bajariladi. Uni `env` orqali o‘zgaruvchi qilib bering. `pull_request_target` esa begona fork PR’ini **asosiy repo sirlari va huquqlari** bilan ishga tushiradi; fork kodini checkout qilib bajarsangiz, repo egallanadi. [Agent bilan misol](#lab-agent-ci)
:::

::: src
- [GitHub Actions documentation](https://docs.github.com/actions)
- [Workflow syntax](https://docs.github.com/actions/reference/workflows-and-actions/workflow-syntax)
- [Security hardening for GitHub Actions](https://docs.github.com/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)
- [Docker: GitHub Actions cache](https://docs.docker.com/build/ci/github-actions/cache/)
- [Workflow execution protections GA](https://github.blog/changelog/2026-09-17-workflow-execution-protections-in-github-actions-generally-available/)
- [Actions steps can now be run in parallel](https://github.blog/changelog/2026-06-25-actions-steps-can-now-be-run-in-parallel/)
- [2026 pricing changes for GitHub Actions](https://github.com/resources/insights/2026-pricing-changes-for-github-actions)
- [actions/checkout](https://github.com/actions/checkout)
- [zizmor](https://docs.zizmor.sh/) · [actionlint](https://github.com/rhysd/actionlint)
:::
