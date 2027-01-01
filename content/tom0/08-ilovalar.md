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
lead: Bu bobni yodlash shart emas — kerak bo‘lganda ochib qarang. Unda atamalar lug‘ati, har kuni ishlatiladigan buyruqlar, tekshiruv ro‘yxatlari va yakuniy loyiha bor: o‘z sahifangizni yozib, internetga chiqarasiz.
---

::: oddiy hujjat / Shpargalka / ochib qaraysiz | laptop / Sahifangiz / yozasiz | globus / Internet / hamma ko‘radi
Haydovchining mashinasida yo‘l xaritasi turadi: uni yodlamaydi, kerak bo‘lganda qaraydi. Bu bob shunday xarita. Oxirida esa imtihon emas, birinchi haqiqiy ish: o‘z sahifangizni internetga chiqarasiz va do‘stingizga havolasini yuborasiz.
- Buyruq va qoidalarni tez topasiz
- Birinchi sahifangizni hammaga ko‘rsatasiz
- 1-tomga tayyormisiz — tekshirasiz
:::

## A. Lug‘at

| Atama | Inglizcha | Ma’nosi | Bob |
|---|---|---|---|
| Terminal | terminal | Kompyuterga matn yozib buyruq beriladigan oyna | 1 |
| Shell | shell | Terminal ichida ishlab, yozgan buyrug‘ingizni o‘qiydigan va bajaradigan dastur: bash, zsh | 1 |
| Quvur | pipe | Bir dastur natijasini keyingi dasturga uzatadigan `\|` belgisi | 1 |
| Oqim | stream | Dasturga ma’lumot kiradigan va chiqadigan yo‘l: stdin — kirish, stdout — natija, stderr — xatolar | 1 |
| Chiqish kodi | exit code | Dastur tugaganda qaytaradigan son: `0` — muvaffaqiyat, boshqasi — xato | 1 |
| Muhit o‘zgaruvchisi | environment variable | Dasturga tashqaridan beriladigan sozlama: baza manzili, port, API kaliti | 1 |
| Jarayon | process | Hozir ishlab turgan dastur. Har birining raqami bor — PID | 1 |
| Signal | signal | Jarayonga yuboriladigan xabar. SIGTERM — “ishingni tugat”, SIGKILL — darhol o‘chirish | 1 |
| root | root | Linux’dagi hech qanday cheklovi yo‘q bosh foydalanuvchi | 1 |
| sudo | sudo | Bitta buyruqni root nomidan bajaradigan dastur | 1 |
| SSH | secure shell | Boshqa kompyuterdagi terminalga shifrlangan ulanish orqali kirish | 1 |
| Skript | script | Ketma-ket bajariladigan buyruqlar yozilgan fayl | 1 |
| Log | log | Dasturning ish yozuvlari: qachon nima bo‘lgani va qanday xato chiqqani | 1 |
| Regex | regular expression | Matn qidirish naqshi: `[0-9]{4}` — to‘rtta raqam | 1 |
| Repo | repository | Git kuzatadigan loyiha papkasi, butun tarixi bilan birga | 2 |
| Commit | commit | Loyihaning izoh bilan saqlangan holati. Unga istalgan payt qaytish mumkin | 2 |
| Index | index, staging area | Keyingi commit’ga tanlab qo‘yilgan o‘zgarishlar turadigan joy | 2 |
| Branch | branch | Alohida ish yo‘nalishi: undagi commit’lar asosiysiga ta’sir qilmaydi | 2 |
| Merge | merge | Bir branch’dagi ishni boshqasiga qo‘shish | 2 |
| Konflikt | merge conflict | Ikki kishi bir qatorni har xil o‘zgartirgan holat: qaysi biri qolishini odam hal qiladi | 2 |
| Rebase | rebase | O‘z commit’laringizni boshqa branch’ning eng yangi holati ustiga qaytadan yozish | 2 |
| Push, pull | push, pull | `push` — commit’larni GitHub’ga yuborish, `pull` — u yerdagi yangi commit’larni olish | 2 |
| PR | pull request | “Shu o‘zgarishlarimni asosiy kodga qo‘shaylik” degan taklif. Hamkasb ko‘rib, tasdiqlaydi | 2 |
| CI | continuous integration | Kod yuborilganda testlarni avtomatik ishga tushiradigan xizmat | 2 |
| Server | server | So‘rovlarga javob beradigan dastur yoki shu dastur ishlab turgan kompyuter | 3 |
| Protokol | protocol | Ikki dastur bir-birini tushunishi uchun kelishilgan qoidalar | 3 |
| IP manzil | IP address | Tarmoqdagi kompyuterning manzili: `203.0.113.10` | 3 |
| Port | port | Kompyuterdagi qaysi dasturga murojaat qilinayotganini bildiradigan raqam: 443 — HTTPS | 3 |
| Domen | domain | Saytning so‘z bilan yozilgan manzili: `app.uz` | 3 |
| DNS | domain name system | Domen nomini IP manzilga aylantirib beradigan xizmat | 3 |
| TTL | time to live | Ma’lumot necha soniya eslab turilishi mumkinligi. Vaqti tugasa, qaytadan so‘raladi | 3 |
| Prefiks | CIDR prefix | Manzilning qancha qismi tarmoqqa tegishli ekanini bildiradigan son: `/24` | 3 |
| Router | router | Tarmoqlar orasida paketni manziliga qarab uzatadigan qurilma | 3 |
| NAT | network address translation | Uydagi hamma qurilmani internetga bitta ochiq manzil bilan chiqaradigan usul | 3 |
| Firewall | firewall | Ruxsat berilmagan ulanishlarni to‘sadigan dastur yoki qurilma | 3 |
| TCP | transmission control protocol | Ma’lumotni tartib bilan va yo‘qotmasdan yetkazadigan ulanish turi | 3 |
| UDP | user datagram protocol | Yetib borganini tekshirmaydigan, lekin tez uzatish usuli | 3 |
| Qo‘l siqish | handshake | Ma’lumot yuborishdan oldingi qisqa kelishuv: ikki tomon tayyorligini bildiradi | 3 |
| RTT | round-trip time | Paket serverga borib, javobi qaytguncha o‘tgan vaqt | 3 |
| Kechikish | latency | So‘rov yuborilganidan javob kelguncha kutilgan vaqt | 3 |
| TLS | transport layer security | Ulanishni shifrlaydigan protokol. `https://` dagi “s” shuni bildiradi | 3 |
| Sertifikat | certificate | “Bu kalit shu domenniki” deb ishonchli tashkilot bergan hujjat | 3 |
| CDN | content delivery network | Fayllar nusxasini dunyo bo‘ylab serverlarda saqlab, foydalanuvchiga eng yaqinidan beradigan xizmat | 3 |
| Proxy | proxy | Mijoz va server orasida turib, so‘rovni o‘zi orqali o‘tkazadigan server | 3 |
| Kod nuqta | code point | Belgining Unicode jadvalidagi raqami | 4 |
| UTF-8 | UTF-8 | Belgilarni baytlarga aylantirish qoidasi: lotin harfi 1 bayt, emoji 4 bayt | 4 |
| Base64 | base64 | Baytlarni oddiy harflar bilan yozish usuli. Himoya emas: uni istalgan odam qaytarib o‘qiydi | 4 |
| Xesh | hash | Ma’lumotdan hisoblanadigan qisqa kod, uning “barmoq izi”. Bitta harf o‘zgarsa, kod butunlay o‘zgaradi | 4 |
| HMAC | HMAC | Maxfiy kalit bilan hisoblangan xesh: xabarni kalit egasi yuborganini isbotlaydi | 4 |
| Shifrlash | encryption | Ma’lumotni faqat kaliti bor odam o‘qiy oladigan holga keltirish | 4 |
| Normalizatsiya | normalization | Bir xil ma’noli, lekin har xil yozilgan matnni bitta ko‘rinishga keltirish | 4 |
| UTC | coordinated universal time | Butun dunyo uchun umumiy hisob vaqti. Toshkent vaqti undan 5 soat oldinda | 4 |
| Teg | tag | HTML’da element turini bildiradigan yozuv: `<a>` — havola, `<button>` — tugma | 5 |
| Atribut | attribute | Tegga yoziladigan sozlama: `href="/tasks"` | 5 |
| DOM | document object model | Sahifaning brauzer xotirasidagi ko‘rinishi. JavaScript sahifani shu orqali o‘zgartiradi | 5 |
| Semantik teg | semantic element | Vazifasi nomidan bilinadigan teg: `<nav>` — menyu, `<main>` — asosiy mazmun | 5 |
| Ekran o‘quvchi | screen reader | Ko‘zi ojiz odamga sahifani ovoz chiqarib o‘qib beradigan dastur | 5 |
| Qulaylik | accessibility, a11y | Saytdan har xil imkoniyatdagi odam foydalana olishi | 5 |
| ARIA | accessible rich internet applications | Ekran o‘quvchiga qo‘shimcha ma’lumot beradigan `aria-…` atributlari | 5 |
| Landmark | landmark | Sahifaning katta qismini bildiradigan teg: `<header>`, `<nav>`, `<main>`, `<footer>` | 5 |
| Fokus | focus | Klaviatura hozir qaysi elementda turgani. Tab bosilsa, keyingisiga o‘tadi | 5 |
| Selektor | selector | CSS qoidasi qaysi elementlarga tegishli ekanini ko‘rsatadigan yozuv: `.card` | 6 |
| Kaskad | cascade | Bitta elementga bir nechta CSS qoida to‘g‘ri kelganda qaysi biri ishlashini tanlash tartibi | 6 |
| Aniqlik | specificity | Selektor kuchi: `#id` sinfdan, sinf tegdan kuchli | 6 |
| Quti modeli | box model | Element o‘lchami qanday yig‘ilishi: matn, padding, chegara va margin | 6 |
| Flexbox | flexbox | Elementlarni bitta qatorga yoki ustunga joylash usuli | 6 |
| Grid | CSS grid | Elementlarni ustun va qatorlarga bo‘lingan kataklarga joylash usuli | 6 |
| Media so‘rovi | media query | Ekran kengligiga qarab ishlaydigan CSS qoidasi: `@media (width >= 768px)` | 6 |
| Konteyner so‘rovi | container query | Ekranga emas, element turgan joyning kengligiga qarab ishlaydigan CSS qoidasi | 6 |
| Big-O | Big-O | Ma’lumot ko‘payganda ish qancha ko‘payishini yozish usuli: `O(n)`, `O(n²)` | 7 |
| Massiv | array | Tartib bilan turgan qiymatlar ro‘yxati | 7 |
| Hash jadval | hash table | Qiymatni kaliti bo‘yicha darhol topadigan tuzilma: `Map`, `Set`, obyekt | 7 |
| Ikkilik qidiruv | binary search | Saralangan ro‘yxatda har qadamda yarmini tashlab qidirish | 7 |
| Stek, navbat, uyum | stack, queue, heap | Stek — oxirgi kirgan birinchi chiqadi, navbat — birinchi kirgan birinchi, uyum — eng muhimi birinchi | 7 |
| Rekursiya | recursion | Funksiyaning o‘zini o‘zi chaqirishi. To‘xtash sharti bo‘lishi shart | 7 |
| Graf | graph | Nuqtalar va ular orasidagi bog‘lanishlar: do‘stlar, yo‘llar, kutubxonalar bog‘liqligi | 7 |
| Memoizatsiya | memoization | Hisoblangan natijani saqlab qo‘yib, keyingi safar tayyorini berish | 7 |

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

**Klaviatura.** Shularni o‘rgansangiz, terminalda ikki baravar tez ishlaysiz:

| Tugma | Nima qiladi |
|---|---|
| `Tab` | Nomni o‘zi to‘ldiradi |
| `Ctrl+R` | Oldingi buyruqlardan qidiradi |
| `Ctrl+A` / `Ctrl+E` | Qator boshiga / oxiriga o‘tadi |
| `Ctrl+W` | Oxirgi so‘zni o‘chiradi |
| `Ctrl+L` | Ekranni tozalaydi |
| `!!` | Oldingi buyruq: `sudo !!` — uni admin huquqida takrorlash |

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

**Xato matnidan sababga:**

| Yozuv | Sababi |
|---|---|
| `ENOTFOUND` | DNS bunday nomni topmadi |
| `ECONNREFUSED` | Kompyuter bor, lekin o‘sha portda dastur ishlamayapti |
| `ETIMEDOUT` | Firewall to‘sgan yoki manzil noto‘g‘ri |
| `CERT_…` | Sertifikat muammosi |
| `502` | Oldingi server ishlayapti, orqasidagi dastur yo‘q |
| `504` | Dastur javob berishga ulgurmadi |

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

::: izoh
`.markaz` :: Ichidagi narsani aynan o‘rtaga qo‘yadi.
`.ustun` :: Matn ustuni: markazda turadi, 720px dan kengaymaydi, telefonda chetlardan 16px qoladi.
`.katalog` :: Kartochkalar: ekranga nechta sig‘sa, shuncha ustun chiqadi.
`.kesik` :: Uzun matnni bitta qatorda `…` bilan kesadi.
`.uch-qator` :: Matnni uch qatordan keyin `…` bilan kesadi.
`.faqat-oquvchi` :: Ekranda ko‘rinmaydi, lekin ekran o‘quvchi o‘qiydi. Belgi tugmalarga nom berishda kerak bo‘ladi.
:::

| Nima kerak | Qaysi teg yoki atribut |
|---|---|
| Bosilganda biror ish bajarsin | `<button type="button">` |
| Boshqa sahifaga o‘tsin | `<a href>` |
| Sahifa ustida oyna ochilsin | `<dialog>` va `commandfor` / `command="show-modal"` |
| Menyu yoki maslahat oynasi | `popover` va `popovertarget` |
| Ochilib-yopiladigan savol | `<details name>` |
| SMS-kod maydoni | `inputmode="numeric" autocomplete="one-time-code"` |
| Telefon raqami maydoni | `type="tel" autocomplete="tel"` |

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

**Maqsad.** Shu tomda o‘rganganlaringizni bitta haqiqiy natijaga birlashtirish: o‘zingiz haqingizdagi bir sahifali sayt. Manzili `ismingiz.github.io` bo‘ladi va uni istalgan odam ocha oladi.

**Talablar:**

1. **Repo.** GitHub’da `ismingiz.github.io` nomli ochiq repo oching. Har bo‘limni alohida branch’da yozib, PR orqali qo‘shing. Izohi tushunarli kamida 6 ta commit bo‘lsin.
2. **HTML.** Vazifasiga mos teglar, bitta `h1`. Bo‘limlar: “Men haqimda”, “Ko‘nikmalar”, “Loyihalar” (kamida 3 kartochka), aloqa formasi yoki havolalar.
3. **CSS.** Tayyor kutubxonasiz. 320px dan 1440px gacha sahifa yon tomonga surilmasin. Kunduzgi va tungi ko‘rinishi bo‘lsin (`color-scheme`, `light-dark()`). Tab bosilganda qaysi element tanlangani ko‘rinsin.
4. **Tezlik va qulaylik.** Lighthouse (Chrome’dagi tekshiruv vositasi) to‘rtala ko‘rsatkichda 95 dan yuqori bersin. Har rasmning o‘lchami va `alt` matni bo‘lsin.
5. **Skript.** `tekshir.sh` HTML’dan `alt` yozilmagan rasm yoki `href="#"` qolgan havolani qidirsin, topsa `1` kodi bilan tugasin. GitHub Actions uni har PR’da ishga tushirsin.
6. **Deploy** (saytni internetga chiqarish). Settings → Pages → GitHub Actions. `main` ga har qo‘shilgan o‘zgarish saytda o‘zi paydo bo‘lsin.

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
Yakuniy loyihaning kichik nusxasi: o‘zingiz haqingizda sahifa. HTML va CSS yozing.

**Ichida nima bo‘lsin:** `header` (ism — `h1`), `main` ichida “Loyihalar” (`h2`) va kamida 3 ta `article` kartochka, `footer`.

**Ko‘rinishi:**

- kartochkalar 900px ekranda kamida 3 ustun, 340px da bitta ustun;
- hech qayerda yon tomonga surish yo‘q;
- havola klaviatura bilan tanlanganda ko‘rinib tursin;
- `color-scheme` da `dark` ham bo‘lsin;
- mazmun 1100px dan kengaymasin va o‘rtada tursin.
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
