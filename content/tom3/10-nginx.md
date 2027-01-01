---
num: 10
title: Nginx va HTTPS: reverse proxy, statik fayllar, TLS va chekka himoya
short: Nginx
en: Reverse proxy, static hosting, TLS and edge security
zone: amber
zonename: DevOps
roadmap: 11- va 29-haftalar
time: 8–10 soat
versions: nginx 1.30 (stable) / 1.31 · Caddy 2.11 · Traefik 3.8
lead: Odam `https://taskflow.uz` ni ochdi. Unga saytning fayllari kerak, `/api` so‘rovlari esa NestJS’ga ketishi kerak, hammasi shifrlangan bo‘lsin, parolni sinab topishning oldi olinsin. Bularning hammasini dastur oldida turadigan bitta dastur qiladi: **reverse proxy**, ko‘pincha **nginx** yoki **Caddy**. Bobda nginx sozlamasini yozish, so‘rovni to‘g‘ri joyga yuborish, `https` va himoya tushuntiriladi.
---

::: oddiy globus / Internet / keladi | darvoza / nginx / kutib oladi | server / API / ish qiladi
Katta binoda qabulxona bor: mehmonni kutib oladi, oddiy savolga o‘zi javob beradi, qolganini kerakli xonaga yo‘naltiradi, shubhalisini kiritmaydi. Nginx — saytning qabulxonasi. Ichkaridagilar esa faqat o‘z ishi bilan band.
- Saytni HTTPS bilan ochasiz
- So‘rovlarni kerakli dasturga yuborasiz
- Parol terishni eshikdayoq cheklaysiz
:::

## Reverse proxy nima uchun

::: sim nginx-proxy | Oddiy yo‘l, o‘chib qolgan API va `trust proxy` xatosi.
:::

**Bu nima.** Reverse proxy — internet bilan dasturlaringiz orasida turadigan server. Har so‘rovni birinchi u oladi: rasm yoki skriptni o‘zi beradi, qolganini API’ga uzatadi va javobini qaytaradi. Ichkaridagi dasturlar tashqaridan ko‘rinmaydi.

| Vazifasi | Nega shu yerda |
|---|---|
| **`https`** | Shifrlash bir joyda, dastur bu haqda o‘ylamaydi |
| **Tayyor fayllar** | Rasm va skriptni Node’dan ancha tez beradi |
| **Bitta manzil** | `/` — sayt, `/api` — server: CORS kerak emas |
| **Siqish** | Fayllar kichrayib ketadi, tez ochiladi |
| **Himoya** | So‘rovlarni cheklash, `.env` kabi fayllarni yopish |
| **Sekin internet** | Sekin foydalanuvchi serverni band qilib turmaydi |
| **Taqsimlash** | Bir nechta API bo‘lsa, so‘rovlarni bo‘lib beradi |

## Konfiguratsiya tuzilishi

Sozlama ikki narsadan tuziladi: **buyruqlar** (`nom qiymat;` — nuqtali vergul shart) va **bloklar** (`nom { … }`). Bloklar ichma-ich: `http` → `server` (bitta sayt) → `location` (bitta manzil uchun qoida). `upstream` — API serverlar ro‘yxati. Docker’dagi nginx’da faylingiz `/etc/nginx/conf.d/` ga tushadi va u yerda darhol `server` dan boshlaysiz.

**Tashqi blokdagi sozlama ichkarisiga ham o‘tadi.** Lekin `add_header` va `proxy_set_header` da istisno bor: ichkarida bittasini yozsangiz, tashqaridagilarning **hammasi** bekor bo‘ladi. Eng mashhur tuzoq shu (pastda).

```bash
nginx -t                  # konfiguratsiyani tekshirish (deploy’dan oldin har doim)
nginx -s reload           # uzilishsiz qayta yuklash
docker compose exec web nginx -t && docker compose exec web nginx -s reload
```

## `server` va `location`

::: api server { listen; server_name; … } ¦ nginx
Bitta saytning sozlamasi. `listen` — qaysi port, `server_name` — qaysi domen. Hech biri to‘g‘ri kelmasa, `default_server` deb belgilangani ishlaydi.

```nginx
server {
    listen 80 default_server;
    server_name _;                      # “hech qaysi” — noma’lum domenlar shu yerga
    return 444;                         # javobsiz uzish: IP orqali skanerlarga sayt ko‘rsatilmaydi
}
server {
    listen 80;
    server_name taskflow.uz www.taskflow.uz;
    …
}
```

::: izoh
`server_name _;` :: Hech qaysi domenga to‘g‘ri kelmaganlar shu yerga tushadi.
`return 444;` :: Javob bermasdan uzadi: IP manzil bo‘yicha kelgan botlarga sayt ko‘rsatilmaydi.
:::
:::

::: sim nginx-location | To‘rtta manzil: har birida nginx qaysi qoidani tanlashini qadam-baqadam ko‘ring.
:::

::: api location [= | ^~ | ~ | ~*] naqsh { … } ¦ nginx
Manzilga qarab qoida. Nginx shunday tanlaydi:

1. `=` bilan yozilgani aynan bir xil bo‘lsa — darhol shu.
2. Bo‘lmasa, boshlanishi to‘g‘ri keladiganlardan **eng uzuni** eslab qolinadi.
3. U `^~` bilan yozilgan bo‘lsa — shu.
4. Aks holda regex qoidalari (`~`, harf kattaligi farqsiz bo‘lsa `~*`) fayldagi tartibda ko‘riladi, **birinchi** to‘g‘ri kelgani yutadi.
5. Regex topilmasa — 2-qadamda eslab qolingani.

```nginx
location = /healthz           { return 200 "ok\n"; }               # faqat aynan /healthz
location /api/                { proxy_pass http://api; }            # /api/… (eng uzun prefiks)
location ^~ /assets/          { expires max; }                      # regex’lar tekshirilmaydi
location ~* \.(png|jpe?g|svg)$ { expires 30d; }
location /                    { try_files $uri $uri/ /index.html; }  # qolgan hammasi
```

**Tipik xatolar:** 1) `location /api` (oxirida chiziqcha yo‘q) `/apiary` ni ham olib ketadi. 2) `.png` regex qoidasi `/assets/logo.png` ni olib ketadi, `^~` qo‘ying. 3) `if` bilan murakkab shart yozish — alohida `location` yoki `map` yaxshiroq.
:::

## Statik fayllar va SPA

**SPA** — Vue’dagi kabi bitta sahifali sayt. `/projects/42` degan fayl aslida yo‘q, uni brauzerdagi router ochadi. Shuning uchun nginx topilmagan manzilga `index.html` ni berishi kerak:

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml application/wasm;
    gzip_static on;                                   # build’da tayyorlangan .gz bo‘lsa — shuni beradi

    # Vite: nomida hash bor — fayl hech qachon o‘zgarmaydi
    location /assets/ {
        try_files $uri =404;
        add_header Cache-Control "public, max-age=31536000, immutable" always;
    }

    # SPA marshrutlari (/projects/42) — fayl yo‘q, index.html beriladi, router o‘zi ochadi
    location / {
        try_files $uri $uri/ /index.html;
        add_header Cache-Control "no-cache" always;   # index.html har safar tekshiriladi (ETag)
    }

    location ~ /\. { deny all; }                       # .env, .git — hech qachon
}
```

::: izoh
`gzip_static on;` :: Oldindan siqilgan fayl bo‘lsa, o‘shani beradi.
`location /assets/ {` :: Vite yasagan fayllar. Nomida maxsus belgi (hash) bor, shuning uchun hech qachon o‘zgarmaydi.
`max-age=31536000, immutable` :: Brauzer bir yil saqlasin va qayta so‘ramasin.
`try_files $uri $uri/ /index.html;` :: Shunday fayl bormi? Papka bormi? Bo‘lmasa — `index.html`.
`"no-cache" always;` :: `index.html` har safar tekshirilsin, u eskirib qolmasin.
`location ~ /\. { deny all; }` :: Nuqta bilan boshlanadigan fayllar (`.env`, `.git`) hech kimga berilmaydi.
:::

**Nega bunday kesh.** `index.html` ham uzoq saqlansa, yangi versiya chiqqach, brauzer eskisini ochadi va u yo‘q bo‘lgan fayllarni so‘raydi — oq ekran.

`root` va `alias` farqi: `root /srv/www;` da manzil to‘liq qo‘shiladi (`/srv/www/img/…`), `alias` da `location` qismi almashtiriladi.

## Reverse proxy: `proxy_pass`

::: api proxy_pass URL ¦ nginx
So‘rovni ichkaridagi dasturga uzatadi. **Oxiridagi chiziqcha muhim:** `http://api` — manzil o‘zgarmasdan ketadi (`/api/tasks` → `/api/tasks`); `http://api/` — `/api` qismi **kesiladi** (`/api/tasks` → `/tasks`).

```nginx
upstream taskflow_api {
    server api:3000;                    # Docker servis nomi
    server api-2:3000 backup;
    # nginx 1.29.7+ (1.30 stable): keepalive va HTTP/1.1 standart
}

location /api/ {
    proxy_pass http://taskflow_api;     # /api/tasks → /api/tasks (NestJS global prefiksi 'api')
    proxy_set_header Host              $host;
    proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Request-Id      $request_id;          # loglarda so‘rovni kuzatish (12-bob)
    proxy_connect_timeout 5s;
    proxy_read_timeout    30s;
    client_max_body_size  1m;                                # standart ham 1m; yuklash uchun location’da kattaroq
}
```

::: izoh
`upstream taskflow_api {` :: API serverlar ro‘yxati. `backup` — faqat birinchisi ishlamasa.
`proxy_set_header Host…` :: Odam qaysi domenni ochganini aytadi.
`proxy_set_header X-Forwarded-For…` :: Haqiqiy foydalanuvchining manzilini yozadi, aks holda API faqat nginx’ni ko‘radi.
`proxy_set_header X-Forwarded-Proto $scheme;` :: `https` bilan kelganini bildiradi.
`$request_id` :: So‘rovga raqam beradi, jurnalda shu bo‘yicha topasiz.
`client_max_body_size…` :: Yuborilgan ma’lumot 1 MB dan oshmasin, oshsa — `413`.
:::

NestJS’da `trust proxy` ni **faqat nginx manziliga** qo‘ying (2-tom): aks holda har kim boshqa manzil yozib yuborib, cheklovni aylanib o‘tadi.

**Tipik xato:** Docker ichida `proxy_pass http://localhost:3000`. `localhost` — nginx konteynerining o‘zi; API’ning nomini yozing: `http://api:3000`.
:::

### WebSocket va SSE

Jonli xabarlar uchun ulanish uzoq ochiq turadi. Nginx’ga buni alohida aytish kerak, aks holda u 60 soniyada uzadi:

```nginx
map $http_upgrade $connection_upgrade {         # http darajasida
    default upgrade;
    ''      close;
}

location /ws/ {
    proxy_pass http://taskflow_api;
    proxy_http_version 1.1;
    proxy_set_header Upgrade    $http_upgrade;
    proxy_set_header Connection $connection_upgrade;
    proxy_read_timeout 1h;                       # jim ulanish 60 s da uzilmasin
}

location /api/events {                           # Server-Sent Events
    proxy_pass http://taskflow_api;
    proxy_buffering off;                         # hodisalar darhol yetib borsin
    proxy_read_timeout 1h;
}
```

::: izoh
`proxy_set_header Upgrade…` :: “Oddiy HTTP’dan WebSocket’ga o‘tamiz” degan so‘rovni ichkariga ham uzatadi.
`proxy_read_timeout 1h;` :: Bir soat jim tursa ham uzmaydi.
`proxy_buffering off;` :: Xabarni to‘plab turmaydi, kelishi bilan uzatadi.
:::

API bir nechta bo‘lsa, jonli xabarlar ular orasida Redis orqali tarqatiladi (7-bob).

::: sim load-balancer | Bitta server sekin bo‘lganda usullarni solishtiring.
:::

## HTTPS va sertifikatlar

`https` ikki ish qiladi: yo‘lda hech kim o‘qiy olmaydi (**TLS** shifrlash) va bu haqiqatan sizning saytingiz ekanini tasdiqlaydi (**sertifikat**). Sertifikatni **Let’s Encrypt** bepul beradi, lekin qisqa muddatga. Uni **avtomatik** yangilab turish shart: muddatlar yildan yilga qisqaryapti, 2029-yilda 47 kun bo‘ladi.

```nginx
server {                                            # 80: faqat ACME va yo‘naltirish
    listen 80;
    server_name taskflow.uz;
    location /.well-known/acme-challenge/ { root /var/www/certbot; }
    location / { return 301 https://$host$request_uri; }
}

server {
    listen 443 ssl;
    listen 443 quic reuseport;                      # HTTP/3 (ixtiyoriy)
    http2 on;
    server_name taskflow.uz;

    ssl_certificate     /etc/letsencrypt/live/taskflow.uz/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/taskflow.uz/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;                  # TLS 1.0/1.1 — o‘chirilgan
    ssl_session_cache shared:SSL:10m;

    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header Alt-Svc 'h3=":443"; ma=86400' always;
    …
}
```

::: izoh
`location /.well-known/acme-challenge/…` :: Let’s Encrypt domen sizniki ekanini shu yerdan tekshiradi.
`return 301 https://$host$request_uri;` :: `http` bilan kelgan hammani `https` ga o‘tkazadi.
`listen 443 ssl;` :: Shifrlangan ulanish.
`ssl_protocols TLSv1.2 TLSv1.3;` :: Eski, xavfsiz bo‘lmagan usullar o‘chiq.
`Strict-Transport-Security…` :: Brauzer keyin ham bu saytga faqat `https` bilan kirsin.
:::

Sertifikatni qanday olish:

| Yo‘l | Qanday | Qachon |
|---|---|---|
| **Caddy** | Domenni yozasiz, qolganini o‘zi qiladi | Eng oson, kichik va o‘rta loyiha |
| **nginx’ning ACME moduli** (2025) | nginx o‘zi oladi va yangilaydi | nginx’da qolmoqchi bo‘lsangiz |
| **certbot** | Alohida dastur, vaqti-vaqti bilan ishlaydi | Eski, ko‘p tarqalgan usul |
| **Cloudflare yoki bulut** | Shifrlash ularda | Bulutdagi loyihalar |

```caddyfile
# deploy/Caddyfile (qo‘llanma repozitoriysidan): shu 3 qator — HTTPS, sertifikat va uni yangilash
{$DOMAIN} {
    reverse_proxy web:80
}
```

`Strict-Transport-Security` ga `includeSubDomains` va `preload` ni hamma subdomenlar `https` da ishlagandagina qo‘shing: orqaga qaytarish qiyin.

## Xavfsizlik header’lari va `add_header` tuzog‘i

**Himoya header’lari** — brauzerga “buni qilma” deydigan qisqa ko‘rsatmalar. Ularni nginx’da bir marta yozsangiz, hamma sahifaga qo‘shiladi. Lekin nginx’ning bitta odati ularni jimgina o‘chirib qo‘yadi.

```nginx
# snippets/security-headers.conf
add_header Content-Security-Policy "default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
add_header Strict-Transport-Security "max-age=31536000" always;
```

**Tuzoq.** `server` da 5 ta himoya headeri yozilgan. `location /assets/` ichida esa bitta `add_header Cache-Control …` bor. Natijada `/assets/` da **faqat** `Cache-Control` qoladi, beshtasi yo‘qoladi. Yechimi:

1. Himoya headerlarini alohida faylga yozib, har shunday `location` ga `include` qilish.
2. nginx 1.29.3 dan boshlab `add_header_inherit merge;` deb bir marta yozish: ichkaridagisi tashqaridagilarga **qo‘shiladi**.

`always` so‘zi header xato javoblarida ham (404, 500) qo‘yilishi uchun kerak.

## Chekkadagi himoya

So‘rovlarni dasturga yetib bormasdan, shu yerning o‘zida cheklash:

```nginx
# http darajasida: IP bo‘yicha xotira zonasi
limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;

location = /api/auth/login {
    limit_req zone=login burst=3 nodelay;    # 3 tagacha portlash, keyin 429
    limit_req_status 429;
    proxy_pass http://taskflow_api;
}
```

::: izoh
`limit_req_zone $binary_remote_addr…` :: Har IP manzil alohida sanaladi: daqiqada 5 ta.
`limit_req zone=login burst=3 nodelay;` :: Birdan 3 tagacha ruxsat, keyin rad.
`limit_req_status 429;` :: Rad javobi — “juda ko‘p so‘rov”.
:::

Bu yerdagi cheklov qo‘pol hujumni to‘xtatadi, dasturdagisi (7-bob) esa har foydalanuvchi bo‘yicha aniqroq sanaydi. Ikkalasi birga kerak. Yana: `server_tokens off;` — versiyani yashiradi.

::: rare
- **`proxy_cache`** — javoblarni nginx’da keshlash (mikro-kesh: 1–5 soniya ham yuklamani keskin kamaytiradi), `proxy_cache_use_stale` — backend ishlamaganda eski javob.
- **`auth_request`** — har so‘rovni avval auth servisiga tekshirtirish.
- **`split_clients`** — A/B test uchun trafikni bo‘lish; **`mirror`** — trafik nusxasini yangi versiyaga yuborish.
- **`stream` moduli** — TCP/UDP proxy (PostgreSQL, Redis oldida).
- **njs** — nginx ichida JavaScript.
- **Predicate location’lar** (1.31.5) — `location $o‘zgaruvchi { … }`: o‘zgaruvchi bo‘sh/`0` bo‘lmasa mos keladi; **`ngx_http_json_module`** va control API ham 1.31 da.
- **HTTP/3 (QUIC)** — `listen 443 quic`, mobil tarmoqlarda tezroq ulanish.
:::

## Muqobillar

| Vosita | Qachon |
|---|---|
| **Caddy** | `https` o‘zi sozlanadi, juda sodda |
| **Traefik** | Docker va Kubernetes’da xizmatlarni o‘zi topadi |
| **HAProxy** | Juda katta yuk, aniq taqsimlash |
| **Envoy** | Ko‘p xizmatli katta tizimlar |
| **Angie, FreeNGINX** | nginx’dan ajralib chiqqan, sozlamasi bir xil |
| **Cloudflare / CDN** | Butun dunyo bo‘ylab kesh, hujumdan himoya |
| **Bulutning o‘zi** (AWS ALB) | Tayyor, o‘zi kattalashadi |

## Tipik xatolar

1. **`try_files … /index.html` yo‘q** — sahifani yangilaganda 404.
2. **`index.html` uzoq keshlangan** — yangi versiyadan keyin oq ekran.
3. **`proxy_pass` dagi chiziqcha** — `/api` kutilmaganda kesiladi.
4. **`location /api`** chiziqchasiz.
5. **Ichkarida `add_header`** — himoya headerlari yo‘qoladi.
6. **Konteynerda `localhost`.**
7. **WebSocket uchun `Upgrade` yozilmagan.**
8. **`X-Forwarded-For` ga hammadan ishonish.**
9. **`nginx -t` siz qayta yuklash** — xato bo‘lsa, sayt to‘xtaydi.
10. **Sertifikatni qo‘lda yangilash** — bir kuni unutiladi.

## Xavfsizlik

- **Tashqariga faqat 80 va 443**; API, baza, Redis ichki tarmoqda.
- **TLS 1.2 va yangisi**, HSTS yoqilgan.
- **Himoya headerlari** har javobda bor, meros tuzog‘ini tekshiring.
- **Yashirin fayllar** (`.env`, `.git`, `*.bak`) yopiq.
- **Kirish, parolni tiklash, ro‘yxatdan o‘tish** cheklangan.
- **nginx’ni yangilab turing:** 2026-noyabrda 1.30.8 va 1.31.9 da bir qator teshiklar yopildi.
- **Noma’lum domenga** sayt ko‘rsatilmaydi (`return 444`).

::: new nginx, Caddy va TLS 2025–2026
- **nginx 1.30** (2026-aprel; hozir 1.30.8): ichkariga ulanishlar tezlashdi; `add_header_inherit`; foydalanuvchini bitta serverga bog‘lash (`sticky`) bepul versiyada.
- **nginx 1.31** (sinov tarmog‘i): boshqaruv API’si, yangi taqsimlash usuli (`least_time`).
- **nginx ACME moduli** (2025-avgust): sertifikatni nginx o‘zi oladi.
- **Sertifikat muddatlari qisqaryapti:** 2026-martdan ko‘pi bilan 200 kun, 2027-martdan 100, 2029-martdan 47 kun. Let’s Encrypt 90 kundan 45 kunga o‘tadi (2028-yilgacha). Yangilashni avtomatlashtiring.
- **Caddy 2.11**, **Traefik 3.8** (2026).
:::

## Mashqlar

Mashqlarda **nginx sozlamasini** yozasiz. Sahifa uni o‘qiydi, testlar esa nginx qoidalari bo‘yicha hisoblaydi: falon manzil qaysi `location` ga tushadi va javobda qaysi headerlar bo‘ladi. `;` yoki `}` unutilsa, qaysi qatorda ekani ko‘rsatiladi.

:::: ex oson | SPA’ni berish
Vue ilovasi uchun `server`: `listen 80`, `root /usr/share/nginx/html`, `gzip on`; `/assets/` — `try_files $uri =404` va `Cache-Control "public, max-age=31536000, immutable"`; qolgan hammasi (`/`) — `try_files $uri $uri/ /index.html` va `Cache-Control "no-cache"`. Ikkala header ham `always` bilan.
::: ans
```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;
    gzip on;

    location /assets/ {
        try_files $uri =404;
        add_header Cache-Control "public, max-age=31536000, immutable" always;
    }

    location / {
        try_files $uri $uri/ /index.html;
        add_header Cache-Control "no-cache" always;
    }
}
```
:::
::::

:::: ex o‘rta | /api’ni proxy qilish
Starter’dagi `location /api { proxy_pass http://localhost:3000/; }` uchta xatoga ega. Tuzating: `upstream taskflow_api { server api:3000; }`; `location /api/` → `proxy_pass http://taskflow_api;` (URI o‘zgarmasin), header’lar: `Host $host`, `X-Forwarded-For $proxy_add_x_forwarded_for`, `X-Forwarded-Proto $scheme`, `X-Request-Id $request_id`; `proxy_read_timeout 30s`. SPA qismi saqlansin.
::: ans
```nginx
upstream taskflow_api {
    server api:3000;
}

server {
    listen 80;
    root /usr/share/nginx/html;

    location /api/ {
        proxy_pass http://taskflow_api;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Request-Id $request_id;
        proxy_read_timeout 30s;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```
Uch xato: `localhost` — nginx konteynerining o‘zi; `…:3000/` dagi slash `/api` prefiksini kesadi (`/api/tasks` → `/tasks`); `location /api` `/apiary` ni ham ushlaydi.
:::
::::

:::: ex o‘rta | Yo‘qolgan xavfsizlik header’lari
Starter’da `server` darajasida 3 ta xavfsizlik header’i bor, lekin `/assets/` va `/` location’larida `Cache-Control` qo‘shilgani uchun ular u yerda **yo‘qoladi**. Hamma javoblarda (`/`, `/assets/…`, `/api/…`) uchala xavfsizlik header’i va location’ning `Cache-Control`’i bo‘lsin. Eng qisqa yo‘l — nginx 1.29.3+ direktivasi.
::: ans
```nginx
server {
    listen 80;
    root /usr/share/nginx/html;

    add_header_inherit merge;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Content-Security-Policy "default-src 'self'; frame-ancestors 'none'" always;

    location /assets/ {
        add_header Cache-Control "public, max-age=31536000, immutable" always;
    }

    location / {
        try_files $uri $uri/ /index.html;
        add_header Cache-Control "no-cache" always;
    }

    location /api/ {
        proxy_pass http://api:3000;
    }
}
```
Eski nginx’da — header’larni `snippets/security-headers.conf` ga chiqarib, har location’da `include` qilish.
:::
::::

:::: ex o‘rta | HTTPS
Ikki `server`: 80-port — `/.well-known/acme-challenge/` fayllari `root /var/www/certbot` dan, qolgan hammasi `301` bilan `https://$host$request_uri` ga; 443 — `listen 443 ssl`, `http2 on`, `server_name taskflow.uz`, sertifikat va kalit (`/etc/letsencrypt/live/taskflow.uz/…`), `ssl_protocols TLSv1.2 TLSv1.3`, HSTS kamida bir yil, `location /` da SPA.
::: ans
```nginx
server {
    listen 80;
    server_name taskflow.uz;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    location / {
        return 301 https://$host$request_uri;
    }
}

server {
    listen 443 ssl;
    http2 on;
    server_name taskflow.uz;

    ssl_certificate     /etc/letsencrypt/live/taskflow.uz/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/taskflow.uz/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    add_header Strict-Transport-Security "max-age=31536000" always;

    root /usr/share/nginx/html;
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```
:::
::::

:::: ex qiyin | Login limiti, yuklash va WebSocket
Bitta Nginx sozlamasida uchta alohida holatni yozing. Hamma so‘rovlar `upstream taskflow_api` ga boradi.

- **Kirish sahifasi** (`location = /api/auth/login`) — parolni taxmin qilishga qarshi chegara: `limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m`, `limit_req zone=login burst=3 nodelay`, `limit_req_status 429`.
- **Fayl yuklash** (`location /api/uploads/`) — katta fayllarga ruxsat: `client_max_body_size 10m`.
- **Jonli aloqa** (`location /ws/`) — WebSocket: `map $http_upgrade $connection_upgrade`, `proxy_http_version 1.1`, `Upgrade` va `Connection` header’lari, `proxy_read_timeout 1h`.
- Qolgan `/api/` — oddiy proxy.
::: ans
```nginx
upstream taskflow_api {
    server api:3000;
}

map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}

limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;

server {
    listen 80;

    location = /api/auth/login {
        limit_req zone=login burst=3 nodelay;
        limit_req_status 429;
        proxy_pass http://taskflow_api;
    }

    location /api/uploads/ {
        client_max_body_size 10m;
        proxy_pass http://taskflow_api;
    }

    location /api/ {
        proxy_pass http://taskflow_api;
    }

    location /ws/ {
        proxy_pass http://taskflow_api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_read_timeout 1h;
    }
}
```
:::
::::

:::: ex o‘rta | 502, 504, 413 va oq ekran
Production’dagi to‘rt holat:

1. deploy’dan keyin bir necha soniya `502 Bad Gateway`
2. eksport endpoint’i ~60 soniyadan keyin `504 Gateway Timeout`
3. 3 MB rasm yuklashda `413`
4. deploy’dan keyin ba’zi foydalanuvchilarda oq ekran, konsolda `Failed to fetch dynamically imported module /assets/ProjectView-8c1f.js`

Har biriga sabab va tuzatish.
::: ans
1) API konteyneri qayta ishga tushayotganda upstream’da tirik server yo‘q. Tuzatish: rolling deploy (yangi nusxa sog‘lom bo‘lgach eskisi o‘chiriladi — 11-bob), Compose’da healthcheck + `depends_on`, nginx’da `proxy_next_upstream` va bir nechta upstream server. 2) `proxy_read_timeout` standart 60 s; lekin yechim — uzoq ishni navbatga o‘tkazish (8-bob: `202` + progress), timeout’ni oshirish emas. 3) `client_max_body_size` standart 1 MB — yuklash location’ida `10m`, ilovada ham chegara. 4) `index.html` keshlangan (yoki eski tab ochiq) va yangi deploy eski hash’li fayllarni o‘chirgan: `index.html` — `no-cache`; eski `assets` fayllarini bir necha deploy saqlash (yoki CDN’da); frontend’da dinamik import xatosida sahifani bir marta qayta yuklash.
:::
::::

::: q
1. Reverse proxy qanday vazifalarni bajaradi va nega ular ilova kodida emas?
   = TLS’ni ochish, statik fayl berish, yo‘l bo‘yicha API va SPA’ga taqsimlash, siqish, kesh, sekin mijozlarni bufer bilan ushlab turish, rate limit, bir nechta nusxa orasida yuk taqsimlash. Ilova kodida emas, chunki bular har servisda takrorlanadi, C’da yozilgan nginx ularni ancha arzon bajaradi va ilovani qayta chiqarmasdan o‘zgartirish mumkin. [So‘rov yo‘li](#lab-nginx-proxy) · [yuk taqsimlash](#lab-load-balancer)
2. `location` tanlash tartibi: `=`, `^~`, regex va eng uzun prefiks.
   = 1. `=` aniq moslik — topilsa darhol shu.
   2. Prefikslar ichidan **eng uzuni** eslab qolinadi; unda `^~` bo‘lsa — qidiruv tugadi.
   3. Regex’lar (`~`, `~*`) faylda yozilgan tartibda: birinchi mos kelgani.
   4. Regex topilmasa — eslab qolingan eng uzun prefiks.

   Ya’ni faylda prefikslar tartibi ahamiyatsiz, regex’larniki muhim.
3. SPA uchun `try_files` va to‘g‘ri kesh strategiyasi.
   = `try_files $uri $uri/ /index.html` — `/projects/42` degan fayl yo‘q, `index.html` beriladi va router sahifani o‘zi ochadi; usiz sahifani yangilaganda 404. Kesh: hash’li `/assets/*` — bir yil, `immutable`; `index.html` — `no-cache`. Aks holda deploy’dan keyin eski `index.html` o‘chib ketgan JS fayllarni so‘raydi va oq sahifa chiqadi.
4. `proxy_pass` dagi slash qoidasi.
   = `proxy_pass http://api;` — yo‘l yozilmagan: URI o‘zgarmay o‘tadi (`/api/tasks` → `/api/tasks`). `proxy_pass http://api/;` — yo‘l bor (hatto bitta `/`): `location` prefiksi shu yo‘l bilan almashtiriladi (`/api/tasks` → `/tasks`). Bitta slash sababli 404 — eng ko‘p uchraydigan xatolardan.
5. `X-Forwarded-For` va `trust proxy`: nega ehtiyotkorlik kerak?
   = Header’ni mijoz ham o‘zi yozib yuborishi mumkin. Birinchi ishonchli proxy (nginx) haqiqiy manzilni `$remote_addr` dan yozishi, ilova esa faqat **shu proxy’ga** ishonishi kerak: `trust proxy: 1` yoki aniq manzil. `true` qilinsa, hujumchi har so‘rovda yangi IP ko‘rsatib rate limit’ni aylanib o‘tadi va loglarni buzadi.
6. WebSocket va SSE uchun qanday sozlamalar kerak?
   = **WebSocket:** `proxy_http_version 1.1`, `Upgrade` va `Connection` header’larini uzatish, uzun `proxy_read_timeout` (standart 60 soniyada jim ulanish uziladi) yoki ping. **SSE:** `proxy_buffering off` — aks holda hodisalar buferda to‘planib qoladi, siqishni o‘chirish va yana uzun `proxy_read_timeout`.
7. Sertifikatlar qanday avtomatlashtiriladi va nega bu majburiy?
   = ACME protokoli: Certbot, `acme.sh`, Caddy yoki nginx’ning ACME moduli domen sizniki ekanini isbotlab, sertifikat oladi va muddatidan oldin o‘zi yangilaydi. Qo‘lda qilish endi real emas: ommaviy sertifikatlar muddati 200 kundan 2029-yilda 47 kunga tushadi, Let’s Encrypt’niki 90 dan 45 kunga. Yangilanish ishlayotganini kuzatuvchi alert ham kerak.
8. `add_header` meros tuzog‘i va uning ikki yechimi.
   = Ichki blokda bitta `add_header` bo‘lsa, tashqi blokdagi **hamma** header’lar meros olinmaydi: `/assets/` ga `Cache-Control` qo‘shsangiz, u yerda CSP va HSTS yo‘qoladi. Yechim: umumiy header’larni alohida faylga chiqarib har blokda `include` qilish yoki nginx 1.29.3+ da `add_header_inherit merge;`.
9. Chekkadagi va ilovadagi rate limit farqi.
   = Nginx’dagi — ilovaga yetmasdan, IP bo‘yicha, juda arzon: portlash va oddiy suiiste’moldan himoya. Ilovadagi — foydalanuvchi, tashkilot, tarif yoki amal bo‘yicha: “Pro tarifda daqiqada 300”, “login — e-pochtaga 5 urinish”. Birinchisi kimligini bilmaydi, ikkinchisi esa ilova resursini sarflaydi, shuning uchun ikkalasi birga ishlatiladi.
:::

::: src
- [nginx: Beginner’s Guide](https://nginx.org/en/docs/beginners_guide.html)
- [nginx: location](https://nginx.org/en/docs/http/ngx_http_core_module.html#location)
- [nginx: proxy module](https://nginx.org/en/docs/http/ngx_http_proxy_module.html)
- [nginx: add_header_inherit](https://nginx.org/en/docs/http/ngx_http_headers_module.html#add_header_inherit)
- [nginx CHANGES](https://nginx.org/en/CHANGES)
- [nginx-acme module](https://github.com/nginx/nginx-acme)
- [Mozilla SSL Configuration Generator](https://ssl-config.mozilla.org/)
- [Let’s Encrypt: From 90 to 45 days](https://letsencrypt.org/2025/12/02/from-90-to-45)
- [Caddy: Automatic HTTPS](https://caddyserver.com/docs/automatic-https)
:::
