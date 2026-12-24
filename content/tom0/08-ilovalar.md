---
num: 8
title: Ilovalar: lug‘at, shpargalkalar va yakuniy loyiha
short: Ilovalar
en: Appendices — glossary, cheat sheets, final project
zone: navy
zonename: Ma’lumotnoma
roadmap: doimiy
time: 3–4 soat (+ loyiha 1 hafta)
versions: bash · Git 2.98 · HTML/CSS Baseline 2026
lead: Yodlab olish shart emas — shu sahifani ochib qo‘ying. Lug‘at, har kuni kerak bo‘ladigan buyruqlar, tekshiruv ro‘yxatlari va poydevorni sinovdan o‘tkazadigan loyiha: o‘z sahifangizni yozib, internetga chiqarasiz.
---

## A. Lug‘at

| Atama | Inglizcha | Ma’nosi | Bob |
|---|---|---|---|
| Shell | shell | Buyruqlarni o‘qib bajaradigan dastur (bash, zsh) | 1 |
| Quvur | pipe | Bir dastur natijasini ikkinchisiga uzatish: `a \| b` | 1 |
| Oqim | stream | stdin, stdout, stderr | 1 |
| Chiqish kodi | exit code | 0 — muvaffaqiyat, qolgani — xato | 1 |
| Muhit o‘zgaruvchisi | environment variable | Dasturga tashqaridan beriladigan sozlama | 1 |
| Jarayon | process | Ishlab turgan dastur, raqami — PID | 1 |
| Signal | signal | Jarayonga xabar: SIGTERM, SIGKILL | 1 |
| Index | index, staging area | Keyingi commit loyihasi | 2 |
| Commit | commit | Loyihaning surati va ota commit’ga ishora | 2 |
| Branch | branch | Commit’ga ko‘rsatkich | 2 |
| Konflikt | merge conflict | Ikki tomon bir qatorni har xil o‘zgartirgan | 2 |
| Rebase | rebase | Commit’larni yangi asos ustida qayta yaratish | 2 |
| PR | pull request | “Shu branch’ni qo‘shaylik” taklifi | 2 |
| Prefiks | CIDR prefix | Manzilning tarmoqqa tegishli bitlari: `/24` | 3 |
| NAT | network address translation | Ko‘p qurilmani bitta ochiq manzil ortiga yashirish | 3 |
| Qo‘l siqish | handshake | Ulanish oldidan kelishuv (TCP, TLS) | 3 |
| RTT | round-trip time | Paketning borib-kelish vaqti | 3 |
| Sertifikat | certificate | Domen egaligini CA tasdiqlagan hujjat | 3 |
| Kod nuqta | code point | Belgining Unicode’dagi raqami | 4 |
| Xesh | hash | Ma’lumotning qisqa barmoq izi | 4 |
| HMAC | HMAC | Umumiy sir bilan hisoblangan xesh — imzo | 4 |
| Normalizatsiya | normalization | Bir xil matnning turli yozuvini bittaga keltirish | 4 |
| Semantik teg | semantic element | Ma’noni bildiradigan HTML element | 5 |
| Qulaylik | accessibility, a11y | Hamma foydalana oladigan interfeys | 5 |
| Landmark | landmark | Sahifa belgisi: `main`, `nav` | 5 |
| Kaskad | cascade | Qaysi CSS qoida yutishini tanlash tartibi | 6 |
| Aniqlik | specificity | Selektor kuchi: `(id, sinf, teg)` | 6 |
| Quti modeli | box model | Mazmun + padding + border + margin | 6 |
| Konteyner so‘rovi | container query | Ota element kengligiga qarab uslub | 6 |
| Big-O | Big-O | Ma’lumot o‘sganda ish qancha ko‘payishi | 7 |
| Hash jadval | hash table | Kalitdan manzilni hisoblab topish | 7 |
| Stek, navbat, uyum | stack, queue, heap | LIFO, FIFO, eng muhimi birinchi | 7 |
| Memoizatsiya | memoization | Hisoblangan natijani saqlab qo‘yish | 7 |

## B. Terminal shpargalkasi

| Vazifa | Buyruq |
|---|---|
| Qayerdaman, nima bor | `pwd` · `ls -la` |
| Papka yaratib ichiga kirish | `mkdir -p a/b && cd a/b` |
| Matn qidirish | `grep -rn "matn" src` · `rg matn` |
| Fayl qidirish | `find . -name "*.vue" -not -path "*/node_modules/*"` |
| Ommaviy almashtirish | `grep -rl eski src \| xargs sed -i 's/eski/yangi/g'` |
| Eng ko‘p takrorlangan | `sort \| uniq -c \| sort -rn \| head` |
| Port kimda | `lsof -i :3000` · `ss -tlnp` |
| To‘xtatish | `Ctrl+C` · `kill PID` · `kill -9 PID` |
| Disk to‘ldi | `df -h` · `du -sh * \| sort -h` |
| Jonli log | `tail -f app.log \| grep --line-buffered ERROR` |
| JSON o‘qish | `curl -s url \| jq '.items[].name'` |
| Serverga fayl | `rsync -avz dist/ prod:/var/www/app/` |
| Arxiv | `tar -czf a.tar.gz papka` · `tar -xzf a.tar.gz` |

**Klaviatura.** `Tab` — to‘ldirish, `Ctrl+R` — tarixdan qidirish, `Ctrl+A` / `Ctrl+E` — qator boshi va oxiri, `Ctrl+W` — so‘zni o‘chirish, `Ctrl+L` — tozalash, `!!` — oldingi buyruq (`sudo !!`).

## C. Git shpargalkasi

| Vazifa | Buyruq |
|---|---|
| Yangi ish boshlash | `git switch main && git pull && git switch -c feature/nom` |
| Nima o‘zgardi | `git status -sb` · `git diff` · `git diff --staged` |
| Bo‘laklab qo‘shish | `git add -p` |
| Yuborish va PR | `git push -u origin HEAD && gh pr create --fill` |
| `main` dagi yangiliklarni olish | `git fetch && git rebase origin/main` |
| Oxirgi commit’ni tuzatish | `git commit --amend` |
| Push qilinganini bekor qilish | `git revert xesh` |
| Fayldagi o‘zgarishni tashlash | `git restore fayl` |
| Yo‘qolganini topish | `git reflog` |
| Ishni chetga olib turish | `git stash -u` · `git stash pop` |
| Kim va nega yozgan | `git blame -L 10,20 fayl` · `git log -S "matn"` |
| Buzgan commit’ni topish | `git bisect start` · `bad` · `good v1.0` |
| Birlashtirilgan branch’larni tozalash | `git fetch -p` · `git branch --merged` |

## D. Tarmoq va HTTP

| Vazifa | Buyruq |
|---|---|
| Nom → manzil | `dig nom +short` · `dig @1.1.1.1 nom` |
| Port ochiqmi | `nc -zv host 5432` |
| Sarlavhalar | `curl -I url` |
| JSON yuborish | `curl -X POST url -H 'Content-Type: application/json' -d '{"a":1}'` |
| Qaysi bosqich sekin | `curl -so /dev/null -w '%{time_connect} %{time_starttransfer} %{time_total}\n' url` |
| Sertifikat muddati | `echo \| openssl s_client -connect host:443 2>/dev/null \| openssl x509 -noout -dates` |
| Yo‘l | `traceroute host` · `mtr host` |

**Xato → qatlam:** `ENOTFOUND` — DNS; `ECONNREFUSED` — dastur yoki port; `ETIMEDOUT` — firewall yoki manzil; `CERT_…` — sertifikat; `502` — proxy orqasidagi dastur yo‘q; `504` — dastur sekin.

## E. HTML va CSS qoliplari

```css
/* har loyihaning boshi */
*, *::before, *::after { box-sizing: border-box }
body { margin: 0; font: 16px/1.6 system-ui, sans-serif }
img, video, svg { max-width: 100%; height: auto; display: block }
button, input, select, textarea { font: inherit }

.markaz { display: grid; place-items: center }
.ustun  { width: min(100% - 32px, 720px); margin-inline: auto }
.katalog { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)) }
.kesik  { overflow: hidden; text-overflow: ellipsis; white-space: nowrap }
.uch-qator { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden }
.faqat-oquvchi { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap }
```

| Kerak | Teg yoki atribut |
|---|---|
| Amal | `<button type="button">` |
| Manzil | `<a href>` |
| Oyna | `<dialog>` + `commandfor` / `command="show-modal"` |
| Menyu, tooltip | `popover` + `popovertarget` |
| Ochilib-yopiladigan | `<details name>` |
| SMS-kod | `inputmode="numeric" autocomplete="one-time-code"` |
| Telefon | `type="tel" autocomplete="tel"` |

## F. Naqsh tanlash

| Savolda shu so‘z bo‘lsa | Sinab ko‘ring |
|---|---|
| “bormi”, “takror”, “nechta” | `Map` / `Set` |
| “saralangan”, “chegara”, “eng kichik … yetadi” | ikkilik qidiruv |
| “ketma-ket bo‘lak”, “oxirgi N soniya” | sirpanuvchi oyna |
| “ichma-ich”, “ochilgan-yopilgan” | stek, rekursiya |
| “eng qisqa”, “qatlam” | BFS |
| “oldin-keyin”, “bog‘liq” | topologik tartiblash |
| “eng katta k ta” | uyum |
| “necha xil usulda”, “eng arzon to‘plam” | dinamik dasturlash |

## G. 1-tomga o‘tishdan oldin

Har bandga “ha” deya olsangiz — tayyorsiz:

- [ ] Terminalda papka yaratib, fayl tahrirlab, log ichidan kerakli qatorni topa olaman.
- [ ] Branch ochib, commit qilib, konfliktni hal qilib, PR ochganman.
- [ ] `reset --hard` dan keyin ham commit’ni qaytara olaman.
- [ ] `ECONNREFUSED` va `ETIMEDOUT` ni ko‘rganda nimani tekshirishni bilaman.
- [ ] Pulni nega `float` da saqlamaslikni tushuntira olaman.
- [ ] Formani faqat klaviatura bilan to‘ldirib, yuborib bo‘lishini tekshirganman.
- [ ] Kartochkalar ro‘yxatini media query’siz moslashadigan qilib yoza olaman.
- [ ] Kodimdagi yashirin O(n²) ni topib, `Map` bilan tuzata olaman.

## H. Yakuniy loyiha: o‘z sahifangiz internetda

**Maqsad.** Poydevordagi hamma narsani bitta haqiqiy natijaga ulash: o‘zingiz haqingizdagi bir sahifali sayt, manzili `ismingiz.github.io`.

**Talablar:**

1. **Repo.** GitHub’da `ismingiz.github.io` nomli ochiq repo. Har bo‘lim — alohida branch va PR, kamida 6 ta mazmunli commit.
2. **HTML.** Ma’noli teglar, bitta `h1`, “Men haqimda”, “Ko‘nikmalar”, “Loyihalar” (kamida 3 kartochka), aloqa formasi yoki havolalar.
3. **CSS.** Freymvorksiz. 320px dan 1440px gacha surishsiz; yorug‘ va qorong‘i mavzu (`color-scheme`, `light-dark()`); klaviatura fokusi ko‘rinadi.
4. **Tezlik va qulaylik.** Lighthouse’da to‘rtala ko‘rsatkich 95 dan yuqori. Rasmlar o‘lcham va `alt` bilan.
5. **Skript.** `tekshir.sh`: HTML’da `alt` siz rasm yoki `href="#"` qolgan bo‘lsa, `1` kodi bilan chiqsin. Uni GitHub Actions har PR’da ishlatsin.
6. **Deploy.** Settings → Pages → GitHub Actions. `main` ga birlashgan zahoti sayt yangilansin.

**Baholash (100 ball):** ishlaydi va ochiladi — 25; HTML ma’nosi va qulaylik — 20; moslashuvchanlik — 20; Git tarixi va PR’lar — 15; avtomatik tekshiruv — 10; Lighthouse — 10.

**Qo‘shimcha:** o‘z domeningizni ulang (DNS: `CNAME`), “Loyihalar” bo‘limini keyingi tomlardagi TaskFlow bilan to‘ldiring.

## Muqobillar: qayerda bepul joylash

| Xizmat | Qachon |
|---|---|
| **GitHub Pages** | Statik sayt, ochiq repo — eng oddiysi |
| **Cloudflare Pages / Workers** | Tez CDN, serversiz funksiyalar |
| **Vercel, Netlify** | Nuxt/Next, har PR uchun alohida manzil |
| **O‘z VPS’ingiz** | To‘liq nazorat — 3-tomda o‘rganasiz |

## Tipik xatolar

- **Sahifa `404`:** Pages manbasi tanlanmagan yoki fayl nomi `Index.html` (katta harf bilan).
- **Uslub yuklanmadi:** loyiha sayti `/repo-nomi/` ostida ochiladi, `/style.css` esa ildizga boradi. `./style.css` yozing.
- **O‘zbek yoki kirill harflari buzilgan:** `<meta charset="utf-8">` yo‘q.
- **Forma “ishlamayapti”:** statik saytda server yo‘q. Formspree kabi xizmat yoki `mailto:` havolasi kerak.

## Xavfsizlik

::: sec Ochiq repo va ochiq sahifa
- Repo ochiq — **tarixi ham** ochiq. Parol, token, shaxsiy hujjatni hech qachon commit qilmang.
- Telefon va uy manzilini sahifaga yozmang: botlar yig‘adi. Aloqa uchun alohida email yoki Telegram.
- GitHub Actions’dagi token huquqlarini cheklang: `permissions: contents: read`.
- Begona shablondagi analitika va skriptlarni olib tashlang.
:::

## Mashqlar

:::: ex o‘rta | Sayt tekshiruvi skripti
`tekshir.sh` yozing: joriy papka va uning ichidagi hamma `.html` fayllarni tekshirsin. `alt` atributi yo‘q `<img` yoki `href="#"` topilsa — har biri uchun `fayl:qator` chiqarib, `1` kodi bilan tugasin. Hammasi joyida bo‘lsa `OK` yozib, `0` bilan. (Har `<img>` bitta qatorda yozilgan deb hisoblang.)
::: ans
```bash
cat > tekshir.sh <<'EOF'
#!/usr/bin/env bash
set -uo pipefail
xato=0
while IFS= read -r f; do
  while IFS=: read -r n _; do echo "$f:$n rasmda alt yo‘q"; xato=1; done < <(grep -n '<img' "$f" | grep -v 'alt=')
  while IFS=: read -r n _; do echo "$f:$n bo‘sh havola"; xato=1; done < <(grep -n 'href="#"' "$f")
done < <(find . -name '*.html')
[ "$xato" -eq 0 ] && echo "OK"
exit "$xato"
EOF
chmod +x tekshir.sh
./tekshir.sh
```
`< <(…)` — jarayon almashtirish: sikl shu shell’da ishlaydi va `xato` o‘zgaruvchisi saqlanadi. `grep … | while` da sikl alohida jarayonda bo‘lib, `xato=1` yo‘qolardi.
:::
::::

:::: ex qiyin | To‘liq kun
Masofaviy repo o‘rnida `~/server.git` turibdi. Bitta skriptda bajaring: klonlang (`~/sayt` ga), `feature/alt` branch’ida `index.html` dagi rasmga `alt="Logo"` qo‘shing, mazmunli commit qiling, push qiling, keyin `main` ga **fast-forward** bilan birlashtirib, uni ham push qiling va mahalliy branch’ni o‘chiring.
::: ans
```bash
cd ~
git clone ~/server.git sayt
cd sayt
git switch -c feature/alt
sed -i 's|<img src="logo.svg">|<img src="logo.svg" alt="Logo">|' index.html
git diff
git commit -am "Logo rasmiga alt qo‘shildi"
git push -u origin feature/alt
git switch main
git merge --ff-only feature/alt
git push
git branch -d feature/alt
git log --oneline --graph --all
```
Haqiqiy jamoada `merge` ni GitHub’dagi PR bajaradi: kod ko‘rib chiqiladi va CI o‘tadi.
:::
::::

:::: ex qiyin | Profil sahifasi
Yakuniy loyihaning kichik nusxasi. HTML va CSS yozing: `header` (ism — `h1`), `main` ichida “Loyihalar” (`h2`) va kamida 3 ta `article` kartochka, `footer`. Kartochkalar 900px da kamida 3 ustun, 340px da bitta. Hech qayerda gorizontal surish yo‘q, havolalar fokusi ko‘rinadi, `color-scheme` da `dark` ham bor, mazmun 1100px dan oshmaydi va o‘rtada turadi.
::: ans
```html
<!doctype html>
<html lang="uz">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Aziz Karimov — frontend dasturchi</title>
  <style>
    :root { color-scheme: light dark; --ink: light-dark(#0f1b2d, #e8eef7); --bg: light-dark(#fff, #0c1424); --card: light-dark(#f1f5fb, #16233b) }
    *, *::before, *::after { box-sizing: border-box }
    body { margin: 0; font: 16px/1.6 system-ui, sans-serif; color: var(--ink); background: var(--bg) }
    .wrap { width: min(100% - 32px, 1080px); margin-inline: auto }
    .cards { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)) }
    article { background: var(--card); border-radius: 14px; padding: 18px }
    a:focus-visible { outline: 3px solid currentColor; outline-offset: 3px }
  </style>
</head>
<body>
  <div class="wrap">
    <header><h1>Aziz Karimov</h1><p>Vue va Node.js bilan mahsulot quraman.</p></header>
    <main>
      <h2>Loyihalar</h2>
      <div class="cards">
        <article><h3>TaskFlow</h3><p>Jamoa uchun vazifalar.</p><a href="/taskflow">Ko‘rish</a></article>
        <article><h3>Do‘kon</h3><p>Kulolchilik mahsulotlari.</p><a href="/dokon">Ko‘rish</a></article>
        <article><h3>Ob-havo</h3><p>Kichik dashboard.</p><a href="/ob-havo">Ko‘rish</a></article>
      </div>
    </main>
    <footer><p>© 2026 Aziz Karimov</p></footer>
  </div>
</body>
</html>
```
Media query’siz: `min()`, `auto-fill` va `light-dark()` hammasini hal qildi.
:::
::::

::: q
1. Yangi loyihada birinchi soatda nimalarni sozlaysiz?
   = `git init`, `.gitignore` (`node_modules`, `.env`), `README` (nima, qanday ishga tushadi), `.env.example`, formatlash va lint, CI’da test. Keyin birinchi commit va himoyalangan `main`.
2. Sayt ochilmayapti. Pastdan yuqoriga qanday tekshirasiz?
   = Nom manzilga aylanyaptimi (`dig`) → port ochiqmi (`nc -zv`) → TLS joyidami (`curl -v`) → status kodi nima → dastur logi (`tail -f`, `docker logs`). Birinchi yiqilgan bosqich — muammo joyi.
3. Statik sayt va serverli ilova farqi nima? GitHub Pages qaysi biri uchun?
   = Statik — tayyor fayllar hamma uchun bir xil, server kodi yo‘q. Serverli ilova har so‘rovda kod bajaradi, bazaga murojaat qiladi. Pages faqat statik uchun: forma va hisoblar uchun API kerak bo‘ladi.
4. Bu tomdan keyin nima o‘rganiladi?
   = 1-tom: brauzer platformasi, zamonaviy JavaScript, TypeScript, Vue va Nuxt. Poydevordagi mavzular u yerda doim ishlatiladi, qayta tushuntirilmaydi.
:::

::: src
- [GitHub Pages hujjatlari](https://docs.github.com/en/pages)
- [Git shpargalkasi (rasmiy)](https://git-scm.com/cheat-sheet)
- [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview)
- [explainshell](https://explainshell.com/)
- [webstatus.dev — brauzer imkoniyatlari holati](https://webstatus.dev/)
:::
