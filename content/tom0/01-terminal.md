---
num: 1
title: Terminal va shell: buyruqlar, quvurlar, jarayonlar
short: Terminal
en: The command line — files, pipes, permissions, processes, scripts
zone: blue
zonename: Kundalik asboblar
roadmap: Boshlashdan oldin
time: 6–8 soat
versions: bash 5.3 · zsh 5.9 · GNU coreutils · Ubuntu 26.04
lead: Serverda oyna va sichqoncha yo‘q. Docker, CI, Git, npm, Claude Code — hammasi matn bilan boshqariladi. Terminal — o‘sha matnli boshqaruv: bir marta o‘rganasiz, qirq yil ishlatasiz. Bu bobda siz uni o‘qib emas, **yozib** o‘rganasiz: sahifada virtual kompyuter bor, uni buzib bo‘lmaydi.
---

::: oddiy odam / Siz / aytasiz | laptop / Terminal / tushunadi va bajaradi | hujjat / Fayllar / o‘zgaradi
Restoranda ikki xil buyurtma berasiz: rasmli menyudan barmoq bilan ko‘rsatib yoki ofitsiantga gapirib. Sichqoncha — rasmli menyu: faqat chizilgan tugmani bosasiz. Terminal — gapirish: “shu papkadagi hamma rasmni kichraytir” desangiz, yuzta faylga bir gap yetadi. Serverda esa menyu umuman yo‘q, faqat gapirasiz.
- Papkalarda yurasiz, fayl yaratasiz va qidirasiz
- Log ichidan kerakli qatorni topasiz
- Serverga ulanib, dasturni ishga tushirasiz
:::

## Terminal, shell va buyruq

**Nima bu.** Terminal — kompyuterga sichqoncha bilan emas, matn yozib buyruq beradigan oyna. Masalan, papka ochish uchun belgisini bosmaysiz, `cd loyiha` deb yozasiz.

**Nega kerak.** Dasturchining ko‘p asboblarida tugma yo‘q: serverlar, Git, Docker, npm faqat buyruq bilan boshqariladi. Buyruqni yozib qo‘yish, takrorlash va faylga yig‘ib avtomatik bajartirish mumkin, sichqoncha harakatini esa — yo‘q.

Uch so‘z ko‘pincha aralashtiriladi:

- **Terminal** — oynaning o‘zi. U matnni ko‘rsatadi va siz yozganingizni ichidagi dasturga uzatadi (Windows Terminal, iTerm, VS Code ichidagi panel).
- **Shell** — oyna ichida ishlaydigan dastur. Siz yozgan qatorni o‘qiydi, tushunadi va kerakli dasturni ishga tushiradi. Linux serverlarda bu **bash**, macOS’da **zsh**. Bobdagi hamma narsa ikkalasida ham ishlaydi.
- **Buyruq** — siz yozadigan qator. U dasturni ishga tushiradi (`ls`, `git`, `node`) yoki shell’ning o‘z ishini bajaradi (`cd`, `export`).

Shell yangi buyruqni kutayotganini **prompt** bilan bildiradi. Bu — qator boshida turadigan yozuv: `aziz@dev:~/loyiha$`.

| Qismi | Nimani bildiradi |
|---|---|
| `aziz` | Foydalanuvchi nomi |
| `dev` | Kompyuter nomi |
| `~/loyiha` | Hozir turgan papkangiz |
| `$` | Oddiy foydalanuvchi. `#` bo‘lsa — **root**, ya’ni hech narsa taqiqlanmagan bosh foydalanuvchi |

Hujjatlarda `$ npm run dev` deb yozilgan bo‘lsa, `$` ni **ko‘chirmaysiz**: u faqat “bu — terminal buyrug‘i” degan belgi.

::: sim buyruq-qismlari | Uzun buyruqni bo‘laklab o‘qing: har bo‘lakni bosing.
:::

**Bayroqlar qanday yoziladi.** Bayroq — buyruqning ishlashini o‘zgartiradigan sozlama. Qisqasi bitta chiziqcha va bitta harfdan iborat, ularni birlashtirish mumkin: `ls -l -a` bilan `ls -la` bir xil. Uzuni ikki chiziqcha va to‘liq so‘z: `--all`.

**Buyruqni bilmasangiz.** `ls --help` — qisqa yordam, `man ls` — to‘liq qo‘llanma (undan chiqish uchun `q` ni bosing).

## Fayl tizimi: daraxt va yo‘llar

**Nima bu.** Kompyuterdagi hamma fayl papkalar daraxtida turadi: papka ichida papka, uning ichida fayl. **Yo‘l** (path) — faylning shu daraxtdagi manzili, xuddi uy manzili kabi: `/home/aziz/loyiha/app.js`.

**Ikki xil yo‘l bor.** **Mutlaq** yo‘l `/` dan boshlanadi va qayerda turganingizdan qat’i nazar bitta joyni bildiradi. **Nisbiy** yo‘l siz hozir turgan papkadan hisoblanadi: `../docs` — “bir papka yuqoriga chiq, keyin `docs` ga kir”.

| Yozuv | Ma’nosi | Misol |
|---|---|---|
| `/` | Daraxt ildizi | `/etc/hosts` — **mutlaq** yo‘l, qayerda turganingizga bog‘liq emas |
| `~` | Uy papkangiz | `~/loyiha` = `/home/aziz/loyiha` |
| `.` | Shu papka | `./deploy.sh` |
| `..` | Bitta yuqori | `../docs` — **nisbiy** yo‘l, siz turgan joydan hisoblanadi |
| `-` | Oldingi papka (faqat `cd` da) | `cd -` |

**Katta va kichik harf.** Linux’da `App.vue` va `app.vue` — ikki xil fayl. macOS va Windows’da odatda bitta fayl deb hisoblanadi. Shuning uchun “kompyuterimda ishlaydi, serverda fayl topilmadi” degan xatoning ko‘p uchraydigan sababi — `import` da fayl nomining harfi noto‘g‘ri yozilgani.

::: sim terminal-asos | Sakkiz topshiriq: papkalar, fayllar, nusxa, o‘chirish, ruxsat. Daraxt har buyruqdan keyin o‘zgaradi.
:::

::: api pwd · cd <papka> · ls [-la] ¦ navigatsiya
**Nima bu.** Terminal har doim bitta papkaning “ichida” turadi. Uch buyruq shu bilan ishlaydi: `pwd` — qayerda turganimni ko‘rsat (print working directory), `cd` — boshqa papkaga o‘t (change directory), `ls` — bu yerda nima bor (list).

```bash
pwd                 # /home/aziz/loyiha
ls -la              # hamma fayl, yashirinlari bilan, batafsil
ls -lt | head -5    # oxirgi o‘zgargan beshtasi
cd ../docs          # qo‘shni papkaga
cd                  # argumentsiz — uy papkasiga
```

::: izoh
`pwd` :: Hozir turgan papkangizning to‘liq yo‘lini chiqaradi: `/home/aziz/loyiha`.
`ls -la` :: Papkadagi hamma narsani ko‘rsatadi. `-l` — har birining egasi, hajmi, sanasi bilan; `-a` — yashirin fayllar ham.
`ls -lt | head -5` :: `-t` — oxirgi o‘zgarganlari tepada tursin; `| head -5` — faqat birinchi 5 qatorni qoldir.
`cd ../docs` :: Bir papka yuqoriga chiqib, yonidagi `docs` ga kiradi.
`cd` :: Manzil yozilmasa, uy papkangizga (`~`) qaytaradi.
:::

**Yashirin fayl.** Nomi nuqtadan boshlangan fayl (`.env`, `.gitignore`, `.git`) oddiy `ls` da ko‘rinmaydi. Ularni ko‘rish uchun `-a` qo‘shiladi.
:::

::: api mkdir -p · touch · cp -r · mv · rm -r ¦ fayl amallari
**Nima bu.** Papka va fayllarni yaratish, nusxalash, ko‘chirish va o‘chirish buyruqlari.

| Buyruq | Nima qiladi | Ehtiyot bo‘ling |
|---|---|---|
| `mkdir -p src/ui/forms` | Oradagi papkalar bilan yaratadi | `-p` siz ota papka bo‘lmasa xato |
| `touch a.txt` | Bo‘sh fayl | Bor faylni o‘chirmaydi, vaqtini yangilaydi |
| `cp a.txt b.txt` · `cp -r src src2` | Nusxa | Papkaga `-r` shart |
| `mv eski.js yangi.js` · `mv a.js src/` | Nom o‘zgartirish yoki ko‘chirish | Manzilda shu nomli fayl bo‘lsa — **ustiga yozadi** |
| `rm a.txt` · `rm -r dist` | O‘chirish | Savat yo‘q. `rm -rf` hech narsa so‘ramaydi |

**Ko‘p uchraydigan xavfli xato.** Skriptda `rm -rf $PAPKA/` deb yozilgan. `PAPKA` o‘zgaruvchisi bo‘sh bo‘lib qolsa, buyruq `rm -rf /` ga aylanadi — butun diskni o‘chirish. Buning oldini olish uchun `"${PAPKA:?}"` yozing: o‘zgaruvchi bo‘sh bo‘lsa, skript o‘chirishga yetmasdan to‘xtaydi.
:::

::: api cat · less · head · tail -f ¦ faylni o‘qish
**Nima bu.** Faylni muharrirda ochmasdan, mazmunini terminalda ko‘rish buyruqlari. Farqi — qancha qismini va qanday ko‘rsatishida.

```bash
cat package.json          # butun fayl
less server.log           # varaqlab: bo‘sh joy — pastga, / — qidirish, q — chiqish
head -n 20 server.log     # birinchi 20 qator
tail -n 50 server.log     # oxirgi 50 qator
tail -f server.log        # yangi qatorlarni kutib turadi (Ctrl+C — to‘xtatish)
```

**Qaysi birini tanlash.** Kichik fayl — `cat`. Katta fayl — `less`. Dastur ishlayotganda yozilayotgan log (dasturning ish yozuvlari) — `tail -f`: yangi qator qo‘shilishi bilan ko‘rsatadi. Bir necha gigabaytli faylni `cat` qilsangiz, terminal uni oxirigacha chiqarguncha band bo‘lib turadi.
:::

**Naqsh (glob) nima.** Bir nechta faylni bitta yozuv bilan ko‘rsatish: `*.js` — “nomi `.js` bilan tugagan hamma fayl”. Naqshni ro‘yxatga dastur emas, **shell** aylantiradi: siz `rm *.log` deb yozasiz, `rm` esa `a.log b.log` ni oladi. Shuning uchun o‘chirishdan oldin xuddi shu naqshni xavfsiz buyruqda tekshiring: `ls *.log`.

| Naqsh | Mos keladi |
|---|---|
| `*.js` | shu papkadagi `.js` fayllar (yashirinlari kirmaydi) |
| `test?.js` | `test1.js`, `testA.js` — aynan bitta belgi |
| `{a,b}.txt` | `a.txt` va `b.txt` — fayl bo‘lmasa ham yoyiladi |
| `img{1..3}.png` | `img1.png img2.png img3.png` |

## Oqimlar va quvurlar

**Nima bu.** Terminaldagi har dasturning uchta “yo‘li” bor, ular **oqim** deyiladi:

| Oqim | Raqami | Vazifasi |
|---|---|---|
| **stdin** | 0 | Dasturga ma’lumot kiradigan yo‘l (odatda klaviatura) |
| **stdout** | 1 | Natija chiqadigan yo‘l (odatda ekran) |
| **stderr** | 2 | Xato xabarlari chiqadigan alohida yo‘l (bu ham ekran) |

**Quvur** (`|`) bir dasturning natijasini ekranga chiqarmasdan, keyingi dasturga kirish qilib beradi. Shu tarzda bir nechta oddiy dastur ulanib, murakkab ishni bajaradi: biri qidiradi, ikkinchisi saralaydi, uchinchisi sanaydi.

::: sim oqimlar | Uch ssenariy: quvur, xato chiqqani va faylga yo‘naltirish.
:::

| Yozuv | Ma’nosi |
|---|---|
| `buyruq > fayl` | Natijani faylga, **eskisi o‘chadi** |
| `buyruq >> fayl` | Fayl oxiriga qo‘shadi |
| `buyruq < fayl` | Fayl — kirish |
| `buyruq 2> xato.log` | Faqat xatolar faylga |
| `buyruq > hammasi.log 2>&1` | Natija ham, xato ham (tartib muhim: `2>&1` oxirida) |
| `buyruq 2>/dev/null` | Xatolarni tashlab yuborish |
| `a \| b` | `a` natijasi `b` ga |

::: sim terminal-matn | Sayt yiqildi, qo‘lingizda faqat log bor. To‘qqiz topshiriq.
:::

::: api grep [-rniEv] <naqsh> [fayl…] ¦ qidirish
**Nima bu.** Fayl ichidan matn qidiradigan dastur. Butun faylni emas, faqat o‘sha matn bor **qatorlarni** chiqaradi.

```bash
grep -n "TODO" src/app.js              # qator raqami bilan
grep -rn "useAuth" src --include='*.vue'
grep -i "error" server.log | grep -v "favicon"     # bor, lekin bunisi yo‘q
grep -E "4[0-9]{2}|5[0-9]{2}" access.log            # kengaytirilgan regex
grep -c "500" access.log                            # faqat soni
```

::: izoh
`grep -n "TODO" src/app.js` :: `app.js` dan `TODO` so‘zi bor qatorlarni topadi, `-n` har qatorning raqamini ham yozadi.
`grep -rn "useAuth" src --include='*.vue'` :: `-r` — `src` papkasi va uning ichidagi hamma papkalardan qidiradi, `--include` — faqat `.vue` fayllardan.
`grep -i "error" server.log | grep -v "favicon"` :: `-i` — katta-kichik harfga qaramaydi. Ikkinchi `grep` dagi `-v` teskari ishlaydi: `favicon` so‘zi **yo‘q** qatorlarni qoldiradi.
`grep -E "4[0-9]{2}|5[0-9]{2}" access.log` :: `-E` — naqsh bilan qidirish (regex). Bu yerda: 4 yoki 5 bilan boshlanadigan uch xonali son, ya’ni xato kodlari.
`grep -c "500" access.log` :: `-c` — qatorlarni emas, ularning **sonini** chiqaradi.
:::

**Skriptda ishlatish.** `grep` biror narsa topsa, `0` kodi bilan tugaydi, topmasa — `1`. Shuning uchun uni shart sifatida yozish mumkin: `if grep -q "x" fayl; then …`. `-q` — ekranga hech narsa chiqarma.

**Muqobil:** `rg` (ripgrep) — `.gitignore` ni hisobga oladi va bir necha baravar tez.
:::

::: api sort · uniq -c · cut · wc -l ¦ sanash va tartiblash
**Nima bu.** Qatorlar bilan ishlaydigan to‘rt dastur: `sort` — saralaydi, `uniq` — takrorlarni birlashtiradi (`-c` — nechta bo‘lganini yozadi), `cut` — qatordan kerakli ustunni kesib oladi, `wc -l` — qatorlarni sanaydi.

Ular birga “eng ko‘p uchragan N ta” degan savolga javob beradi. Masalan, saytga qaysi uch IP manzildan eng ko‘p so‘rov kelgan:

```bash
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -3
#    IP ustuni                yonma-yon  sanash  ko‘pidan    uchtasi
```

::: izoh
`awk '{print $1}' access.log` :: Har qatordan birinchi ustunni — IP manzilni — oladi.
`sort` :: Bir xil IP’larni yonma-yon qo‘yadi. Bu shart: `uniq` faqat **yonma-yon** turgan takrorni ko‘radi.
`uniq -c` :: Yonma-yon turgan bir xil qatorlarni bittaga birlashtirib, oldiga sonini yozadi: `42 10.0.0.7`.
`sort -rn` :: Son bo‘yicha saralaydi (`-n`), eng kattasi tepada (`-r`). `-n` bo‘lmasa, matn sifatida solishtiradi va `10` ni `9` dan kichik deb hisoblaydi.
`head -3` :: Birinchi uchtasini qoldiradi.
= Uch qator: so‘rovlar soni va IP manzil.
:::

`cut -d, -f2` — vergul bilan ajratilgan (`-d,`) faylning ikkinchi ustunini (`-f2`) oladi.
:::

::: api sed 's/eski/yangi/g' · awk '{print $2}' ¦ matnni o‘zgartirish
**Nima bu.** `sed` — matndagi so‘zni boshqasiga almashtiradigan dastur. `awk` — ustunlarga bo‘lingan matn (log, CSV) bilan ishlaydigan dastur: keraklisini chiqaradi, shart tekshiradi, yig‘indi hisoblaydi.

```bash
sed 's/http:/https:/g' config.js        # natijani ko‘rsatadi, faylga tegmaydi
sed -i 's/http:/https:/g' config.js     # faylning o‘zini o‘zgartiradi
sed -n '10,20p' server.log              # 10–20-qatorlar
awk -F, '{s += $3} END {print s}' sotuv.csv     # uchinchi ustun yig‘indisi
awk '$9 >= 500 {print $7}' access.log           # shart va amal
```

::: izoh
`s/http:/https:/g` :: “`http:` ni `https:` ga almashtir” degan ko‘rsatma. `g` — qatordagi hammasini, usiz faqat birinchisini almashtiradi.
`sed -i` :: `-i` siz natija faqat ekranga chiqadi. `-i` bilan faylning o‘zi o‘zgaradi.
`sed -n '10,20p' server.log` :: Faqat 10-qatordan 20-qatorgacha chiqaradi.
`awk -F, '{s += $3} END {print s}'` :: `-F,` — ustunlar vergul bilan ajratilgan. Har qatorda uchinchi ustun (`$3`) `s` ga qo‘shib boriladi, fayl tugagach (`END`) yig‘indi chiqadi.
`$9 >= 500 {print $7}` :: 9-ustun (javob kodi) 500 yoki undan katta bo‘lgan qatorlarda 7-ustunni (manzil) chiqaradi.
:::

**Qaysi birini tanlash.** So‘z almashtirish — `sed`. Ustunlar va hisob-kitob — `awk`. Bundan murakkabroq ish bo‘lsa, Node yoki Python’da skript yozing: uni keyin o‘qib tushunish osonroq.

**Tipik xato.** macOS’dagi `sed -i` boshqacha: `sed -i '' 's/…/…/'`. Skript ikkalasida ham ishlashi kerak bo‘lsa — `sed … fayl > yangi && mv yangi fayl`.
:::

::: api find <qayerda> [shartlar] · xargs ¦ fayllarni topish
**Nima bu.** `find` — fayllarni nomi, hajmi yoki sanasi bo‘yicha qidiradi (`grep` esa fayl **ichidan** qidiradi). `xargs` — oldingi buyruq topgan ro‘yxatni keyingi buyruqqa argument qilib beradi.

```bash
find . -name "*.test.js" -not -path "*/node_modules/*"
find . -type f -size +10M                       # 10 MB dan katta
find logs -name "*.log" -mtime +30 -delete      # 30 kundan eski
find src -name "*.js" | xargs grep -l "http:"   # topilganlar ichidan qidirish
find . -name "*.png" -exec cp {} rasmlar/ \;    # har biriga buyruq
```

::: izoh
`-name "*.test.js"` :: Nomi shu naqshga mos fayllar. Naqsh qo‘shtirnoqda bo‘lsin, aks holda uni `find` dan oldin shell ochib yuboradi.
`-not -path "*/node_modules/*"` :: `node_modules` ichidagilarni hisobga olma.
`-type f -size +10M` :: Faqat fayllar (papka emas), hajmi 10 megabaytdan katta.
`-mtime +30 -delete` :: 30 kundan beri o‘zgarmagan fayllarni topib, o‘chiradi. Avval `-delete` siz ishga tushirib, ro‘yxatni ko‘ring.
`xargs grep -l "http:"` :: Topilgan har faylning ichidan `http:` ni qidiradi, `-l` — faqat fayl nomini chiqaradi.
`-exec cp {} rasmlar/ \;` :: Topilgan har fayl uchun `cp` ni ishga tushiradi. `{}` o‘rniga fayl nomi qo‘yiladi, `\;` — buyruq shu yerda tugadi.
:::

Fayl nomida bo‘shliq bo‘lsa, `xargs` uni ikki faylga bo‘lib yuboradi. Bunday holatda nomlarni maxsus belgi bilan ajratadigan juftlik ishlatiladi: `find … -print0 | xargs -0 …`.
:::

## Ruxsatlar va root

**Nima bu.** Linux’da har faylning egasi bor va uch xil ruxsat belgilanadi: **o‘qish** (`r`, read), **yozish** (`w`, write), **bajarish** (`x`, execute — dastur sifatida ishga tushirish). Ruxsat uch guruhga alohida beriladi: fayl egasiga, uning guruhiga va qolgan hammaga.

**Raqam qayerdan chiqadi.** `r` = 4, `w` = 2, `x` = 1. Yig‘indisi bitta raqam bo‘ladi: `rw` = 4 + 2 = 6. Uch guruh uchun uchta raqam yoziladi: `600` — egasi o‘qiydi va yozadi, qolganlarga hech narsa.

::: sim chmod | To‘qqizta kubni bosib ko‘ring: raqam va kim nima qila olishi darhol o‘zgaradi.
:::

```bash
chmod +x deploy.sh        # hammaga bajarish ruxsati
chmod 600 .env            # faqat egasi o‘qiydi va yozadi
chmod -R u=rwX,go=rX docs # papkalarga x, oddiy fayllarga emas
sudo chown -R aziz:aziz . # egasini almashtirish (root kerak)
```

::: izoh
`chmod +x deploy.sh` :: `chmod` ruxsatni o‘zgartiradi. `+x` — bajarish ruxsatini qo‘sh. Shundan keyin `./deploy.sh` ishga tushadi.
`chmod 600 .env` :: Maxfiy kalitlar turgan faylni faqat egasi o‘qiy olsin.
`chmod -R u=rwX,go=rX docs` :: `-R` — papka va ichidagi hamma narsa uchun. Katta `X` — bajarish ruxsatini faqat papkalarga ber (papkada `x` “ichiga kirish” degani).
`sudo chown -R aziz:aziz .` :: `chown` fayl **egasini** o‘zgartiradi: shu papkadagi hamma narsa `aziz` niki bo‘ladi.
:::

**root va sudo.** `root` — hech qanday cheklovi yo‘q bosh foydalanuvchi. `sudo buyruq` bitta buyruqni root nomidan bajaradi. “Permission denied” (ruxsat yo‘q) chiqsa, darhol `sudo` yozmang, avval nega ruxsat yo‘qligini aniqlang.

**Ko‘p uchraydigan xato** — `sudo npm install`. Yuklangan `node_modules` papkasining egasi root bo‘lib qoladi, keyin oddiy `npm install` unga yoza olmaydi va xato beradi. Tuzatish: yuqoridagi `chown`.

## Muhit o‘zgaruvchilari

**Nima bu.** Muhit o‘zgaruvchisi — dasturga tashqaridan beriladigan sozlama: nomi va qiymati bor (`PORT=4000`). Dastur ishga tushganda uni o‘qiydi.

**Nega kerak.** Baza manzili, API kaliti, port har joyda boshqa: sizning kompyuteringizda bitta, serverda boshqa. Ularni kod ichiga yozsangiz, har safar kodni o‘zgartirishga to‘g‘ri keladi va maxfiy kalit Git’ga tushib qoladi.

```bash
PORT=4000 node server.js            # faqat shu buyruq uchun
export DATABASE_URL=postgres://…    # shu terminaldagi keyingi hamma buyruqlar uchun
echo "$DATABASE_URL"                # qiymatini ko‘rish
printenv | grep -i node             # bor o‘zgaruvchilar
```

::: izoh
`PORT=4000 node server.js` :: O‘zgaruvchi faqat shu bitta buyruq uchun beriladi. Keyingi buyruqda u yo‘q.
`export DATABASE_URL=…` :: Shu terminal oynasida keyin ishga tushadigan hamma dasturlar uni ko‘radi. Oyna yopilsa, yo‘qoladi.
`echo "$DATABASE_URL"` :: Qiymatni ekranga chiqaradi. `$` — “shu nomli o‘zgaruvchining qiymati”.
`printenv | grep -i node` :: Hamma o‘zgaruvchilar ro‘yxatidan `node` so‘zi borlarini qoldiradi.
:::

**`x=5` va `export x=5` farqi.** Birinchisi faqat shell’ning o‘zida qoladi. `export` esa o‘zgaruvchini shu terminaldan ishga tushadigan dasturlarga ham nusxa qilib beradi. Teskarisi bo‘lmaydi: dastur o‘z ichida o‘zgartirsa, terminaldagi qiymat o‘zgarmaydi.

**PATH nima.** Shell dasturlarni qidiradigan papkalar ro‘yxati, u ham muhit o‘zgaruvchisi. `node` deb yozsangiz, shell shu papkalarni birma-bir ko‘rib, `node` faylini topadi. `command not found` chiqsa, ikki sababdan biri: dastur o‘rnatilmagan yoki uning papkasi `PATH` da yo‘q.

**Sozlamani doimiy qilish.** Terminal har ochilganda bitta faylni o‘qiydi: bash — `~/.bashrc`, zsh — `~/.zshrc`. Unga yozilgan narsa har safar ishlaydi. Faylni o‘zgartirgach, `source ~/.bashrc` deb yozing yoki yangi terminal oching.

```bash [~/.bashrc]
export EDITOR="code --wait"
alias gs="git status -sb"
alias ll="ls -lah"
export PATH="$HOME/.local/bin:$PATH"
```

::: izoh
`export EDITOR="code --wait"` :: Git va boshqa dasturlar matn yozdirmoqchi bo‘lsa, VS Code ochilsin.
`alias gs="git status -sb"` :: Taxallus: endi `gs` deb yozsangiz, o‘rniga `git status -sb` bajariladi.
`export PATH="$HOME/.local/bin:$PATH"` :: Dasturlar qidiriladigan ro‘yxat boshiga yangi papka qo‘shadi. Oxiridagi `$PATH` — eski ro‘yxat saqlanib qolsin.
:::

## Jarayonlar, signallar va portlar

**Nima bu.** **Jarayon** — hozir ishlab turgan dastur. Har birining raqami bor: **PID**. **Signal** — jarayonga yuboriladigan qisqa xabar, masalan “ishingni tugat”. **Port** — kompyuterdagi raqamli “eshik”: server shu raqamda so‘rov kutadi, bitta portda bir vaqtda faqat bitta dastur turadi.

**Qachon kerak.** Eng ko‘p uchraydigan holat: serverni ishga tushirsangiz, “`EADDRINUSE` — 3000-port band” deydi. Demak, shu portda boshqa jarayon ishlab turibdi: uni topib, to‘xtatish kerak.

| Amal | Buyruq |
|---|---|
| Oldingi plandagini to‘xtatish | `Ctrl+C` (SIGINT) |
| Fonda ishga tushirish | `npm run dev &` · ro‘yxat — `jobs` · to‘xtatish — `kill %1` |
| Jarayonni topish | `ps aux \| grep node` · `pgrep -a node` |
| Kim portni ushlab turibdi | `lsof -i :3000` yoki `ss -tlnp` |
| To‘xtatish | `kill 3187` (SIGTERM: xushmuomala) → javob bo‘lmasa `kill -9 3187` (SIGKILL) |

**`kill` va `kill -9` farqi.** `kill` dasturga SIGTERM signalini yuboradi: “tugat, lekin ishingni saqlab ol”. Dastur faylni yozib bo‘ladi va chiqadi. `kill -9` (SIGKILL) uni darhol o‘chiradi: yozilayotgan fayl yarim qolishi mumkin. Shuning uchun avval oddiy `kill`, 5–10 soniyada to‘xtamasa — `kill -9`. Docker va Kubernetes ham shu tartibda ishlaydi. Server SIGTERM kelganda nima qilishi kerakligi [2-tomda](#t2-bob-1).

::: sim terminal-jarayon | Band port, export, fon jarayoni, curl, SSH kaliti.
:::

## Skriptlar

**Nima bu.** Skript — buyruqlar yozilgan matnli fayl. Uni ishga tushirsangiz, buyruqlar tartib bilan bajariladi. Har kuni bir xil besh buyruqni terayotgan bo‘lsangiz, ularni skriptga yozasiz va bitta buyruq qoladi.

Quyidagi skript berilgan papkadan zaxira nusxa oladi va nomiga bugungi sanani qo‘yadi:

```bash [zaxira.sh]
#!/usr/bin/env bash
set -euo pipefail                        # xatoda to‘xta, yo‘q o‘zgaruvchi — xato, quvurdagi xato ham hisobda

manba="${1:?Foydalanish: ./zaxira.sh <papka>}"
[ -d "$manba" ] || { echo "Papka yo‘q: $manba" >&2; exit 1; }

nom="zaxira-$(date +%F).tar.gz"
tar -czf "$nom" "$manba"
echo "Tayyor: $nom"
```

::: izoh
`#!/usr/bin/env bash` :: Birinchi qator (shebang): “bu faylni bash bajarsin”.
`set -euo pipefail` :: Xavfsizlik sozlamasi. `-e` — biror buyruq xato bersa, to‘xta. `-u` — yaratilmagan o‘zgaruvchi ishlatilsa, xato ber. `pipefail` — quvur ichidagi xato ham hisobga olinsin. Bu qator bo‘lmasa, skript xatoga qaramay davom etaveradi.
`"${1:?Foydalanish: ./zaxira.sh <papka>}"` :: `$1` — skriptga berilgan birinchi argument. `:?` — berilmagan bo‘lsa, shu xabarni chiqarib to‘xta.
`[ -d "$manba" ] || {…` :: `-d` — “bunday papka bormi?”. `||` — bo‘lmasa, qavs ichidagini bajar: xabar chiqar va `exit 1` (xato kodi) bilan tugat. `>&2` — xabarni xatolar oqimiga yoz.
`$(date +%F)` :: `date +%F` buyrug‘ini bajarib, natijasini shu joyga qo‘yadi: `2026-12-25`.
`tar -czf "$nom" "$manba"` :: Papkani bitta siqilgan faylga yig‘adi: `c` — yarat, `z` — siq, `f` — fayl nomi.
= `./zaxira.sh rasmlar` deb ishga tushirilsa, `zaxira-2026-12-25.tar.gz` fayli paydo bo‘ladi.
:::

Skriptda ko‘p uchraydigan yozuvlar:

| Yozuv | Ma’nosi |
|---|---|
| `#!/usr/bin/env bash` | Shebang: faylni qaysi dastur bajaradi |
| `$1`, `$2`, `$@`, `$#` | Argumentlar, hammasi, soni |
| `$?` | Oxirgi buyruqning chiqish kodi: `0` — muvaffaqiyat, qolgani — xato |
| `a && b` · `a \|\| b` | `b` faqat `a` o‘tsa · faqat `a` yiqilsa |
| `$(buyruq)` | Buyruq natijasini matn qilib olish |
| `[ -f fayl ]`, `[ -d papka ]`, `[ -z "$x" ]` | Fayl bormi, papkami, bo‘shmi |

```bash
for f in src/*.js; do
  if grep -q "console.log" "$f"; then echo "tozalash kerak: $f"; fi
done

while read -r ism email; do echo "$ism → $email"; done < odamlar.txt
```

::: izoh
`for f in src/*.js; do` :: `src` papkasidagi har `.js` fayl uchun `do` va `done` orasidagini takrorlaydi. Har safar `f` ga navbatdagi fayl nomi tushadi.
`if grep -q "console.log" "$f"; then …` :: Fayl ichida `console.log` bo‘lsa, xabar chiqaradi. `fi` — `if` ning oxiri.
`while read -r ism email; do` :: Faylni qatorma-qator o‘qiydi: birinchi so‘z `ism` ga, qolgani `email` ga tushadi.
`done < odamlar.txt` :: Qatorlar shu fayldan olinadi.
:::

::: warn O‘zgaruvchini doim qo‘shtirnoqqa oling
`"$f"` deb yozing, `$f` emas. Qo‘shtirnoqsiz yozilsa, shell qiymatni bo‘sh joylardan bo‘lib yuboradi. Masalan, `f="muhim fayl.txt"` bo‘lsa, `rm $f` bitta faylni emas, `muhim` va `fayl.txt` degan ikki faylni o‘chirishga urinadi. Bitta tirnoq (`'…'`) ichida esa o‘zgaruvchi umuman almashtirilmaydi: `'$f'` — aynan shu ikki belgi.
:::

**Qachon bash’dan voz kechish kerak.** Skript 50 qatordan oshsa yoki ichida massiv, JSON va murakkab shart bo‘lsa, uni Node.js yoki Python’da yozing: o‘qish va xatosini topish osonroq.

## SSH: boshqa kompyuterda ishlash

**Nima bu.** SSH — boshqa kompyuterdagi (serverdagi) terminalga tarmoq orqali kirish. Siz o‘z klaviaturangizda yozasiz, buyruq esa serverda bajariladi. Hamma ma’lumot shifrlanadi: yo‘lda ushlab olgan odam o‘qiy olmaydi.

**Parol o‘rniga kalit.** Kalit ikki qismdan iborat. **Maxfiy** qismi faqat sizning kompyuteringizda turadi, **ochiq** qismi serverga qo‘yiladi. Server ochiq qism orqali maxfiysi sizda ekanini tekshiradi, lekin uni o‘zi ko‘rmaydi.

```bash
ssh-keygen -t ed25519 -C "aziz@app.uz"      # ~/.ssh/id_ed25519 va .pub
ssh-copy-id aziz@203.0.113.10               # ochiq qismni serverga qo‘yish
ssh aziz@203.0.113.10                       # kirish
ssh prod "docker ps"                        # bitta buyruq bajarib chiqish
rsync -avz dist/ prod:/var/www/app/         # faqat o‘zgargan fayllarni yuborish
```

```text [~/.ssh/config]
Host prod
  HostName 203.0.113.10
  User aziz
  IdentityFile ~/.ssh/id_ed25519
```

::: izoh
`ssh-keygen -t ed25519` :: Kalit juftligini yaratadi. `ed25519` — zamonaviy kalit turi. Natija: `id_ed25519` (maxfiy) va `id_ed25519.pub` (ochiq) fayllari.
`ssh-copy-id aziz@203.0.113.10` :: Ochiq qismni serverdagi ro‘yxatga qo‘shadi. Bir marta qilinadi.
`ssh aziz@203.0.113.10` :: Shu manzildagi serverga `aziz` foydalanuvchisi bo‘lib kiradi. Chiqish — `exit`.
`ssh prod "docker ps"` :: Serverga kirib, bitta buyruqni bajaradi va qaytadi. `prod` — pastdagi sozlama faylida berilgan qisqa nom.
`rsync -avz dist/ prod:/var/www/app/` :: Papkani serverga yuboradi. Faqat o‘zgargan fayllar uzatiladi, shuning uchun ikkinchi marta tez ishlaydi.
`Host prod` :: Shu fayl tufayli uzun manzil o‘rniga `ssh prod` deb yozish yetadi: manzil, foydalanuvchi va kalit fayldan olinadi.
:::

Ochiq va maxfiy kalit ichida nima borligi va imzo qanday ishlashi — [4-bobda](#t0-bob-4).

## Tipik xatolar

| Ekranda chiqadigan yozuv | Nima bo‘lgan | Nima qilish kerak |
|---|---|---|
| `command not found` | Dastur o‘rnatilmagan yoki uning papkasi `PATH` da yo‘q | `which nom` — qayerdaligini ko‘rsatadi, `echo "$PATH"` — ro‘yxatni |
| `Permission denied` (skriptda) | Faylni bajarishga ruxsat yo‘q | `chmod +x skript.sh` yoki `bash skript.sh` |
| `bad interpreter: …^M` | Fayl Windows’da yozilgan: qator oxirida Linux tushunmaydigan ortiqcha belgi bor (CRLF) | `sed -i 's/\r$//' skript.sh`. Muharrirda qator oxirini LF qilib qo‘ying |
| `EADDRINUSE` | Portni boshqa dastur egallagan | `lsof -i :3000` bilan toping, `kill` bilan to‘xtating |
| `No space left on device` | Disk to‘lgan | `df -h` — bo‘sh joy, `du -sh * \| sort -h` — qaysi papka katta, `docker system prune` — eski Docker fayllari |
| Skript xatoga qaramay davom etyapti | Oradagi buyruq yiqilgan, lekin skript to‘xtamagan | Boshiga `set -euo pipefail` |
| Fayl bo‘shab qoldi | `sort a.txt > a.txt`: shell `>` ni ko‘rib, `sort` o‘qishidan **oldin** faylni tozalagan | `sort -o a.txt a.txt` yoki natijani boshqa faylga yozing |

## Xavfsizlik

::: sec Hujum va himoya
- **`curl … | bash`** internetdan kelgan skriptni o‘qimasdan ishga tushiradi, u esa siz qila oladigan hamma narsani qila oladi. Faqat rasmiy saytdan oling. Shubha bo‘lsa, avval faylga yuklab, ichini o‘qing.
- **Maxfiy kalit buyruqlar tarixida qoladi.** `export API_KEY=…` deb yozsangiz, u `~/.bash_history` fayliga tushadi. Buyruq argumentida yozilgan kalitni esa `ps` orqali boshqa foydalanuvchilar ham ko‘rishi mumkin. Kalitni `600` ruxsatli `.env` faylda yoki maxsus saqlagichda (secret menejer) saqlang.
- **Buyruq injeksiyasi** — foydalanuvchi yozgan matn buyruqning bir qismiga aylanib ketishi. `exec("convert " + nom)` da `nom` o‘rniga `; rm -rf ~` kelsa, ikkinchi buyruq ham bajariladi. Node’da `execFile("convert", [nom])` yozing: matn doim argument bo‘lib qoladi.
- **Saytdan nusxalangan buyruqda** ko‘rinmas belgi yoki yangi qator yashiringan bo‘lishi mumkin: qo‘yishingiz bilan bajarilib ketadi. Shubhali buyruqni avval muharrirga qo‘yib ko‘ring.
- **Terminalda ishlaydigan AI agentlar** (5-tom) ham sizning ruxsatlaringiz bilan ishlaydi. Yaqinda `sudo` paroli kiritilgan terminalda ularni ishga tushirmang.
:::

## Muqobillar

| Shell | Qachon tanlanadi |
|---|---|
| **bash** | Skript va serverlar uchun: deyarli hamma Linux’da tayyor turadi |
| **zsh** | Kundalik ish uchun, macOS’da standart: buyruqni to‘ldirib berishi qulay, plaginlari ko‘p |
| **fish** | Sozlamasdan ham qulay, lekin unda yozilgan skript bash’da ishlamaydi |
| **PowerShell** | Windows’ni boshqarish uchun. Dasturlar orasida matn emas, tayyor obyekt uzatadi |

**Klassik buyruqlarning tezroq o‘rinbosarlari.** Avval klassiklarini o‘rganing: serverda ko‘pincha faqat ular bo‘ladi.

| Klassik | O‘rniga | Nimasi qulay |
|---|---|---|
| `grep` | `rg` | Ancha tez qidiradi |
| `find` | `fd` | Yozilishi qisqa |
| `cat` | `bat` | Kodni ranglab ko‘rsatadi |
| `ls` | `eza` | Ro‘yxati o‘qishga oson |
| `cd` | `zoxide` | Ko‘p kiradigan papkangizni eslab qoladi |
| — | `fzf` | Uzun ro‘yxatdan yozib tanlaysiz |
| — | `jq` | JSON ichidan kerakli maydonni oladi |

## Mashqlar

Buyruqlarni yozing va ishga tushiring: ular virtual kompyuterda bajariladi, testlar natijadagi fayllarni tekshiradi. Boshlang‘ich holat har safar yangidan tayyorlanadi.

:::: ex oson | Loyiha skeleti
`~/loyiha` ichida quyidagini yarating: `src/components` va `src/pages` papkalari, bo‘sh `src/pages/index.vue` fayli, ichida `node_modules/` va `.env` qatorlari bor `.gitignore`, ichida `# Do‘kon` qatori bor `README.md`.
::: ans
```bash
mkdir -p src/components src/pages
touch src/pages/index.vue
printf 'node_modules/\n.env\n' > .gitignore
echo '# Do‘kon' > README.md
```
`mkdir -p src/{components,pages}` ham bo‘ladi: qavslarni shell yoyadi.
:::
::::

:::: ex oson | Tartibsiz papka
`~/loyiha` da hamma narsa aralash yotibdi. Rasmlarni (`.png`, `.jpg`) `rasmlar/` ga, matnlarni (`.md`) `hujjatlar/` ga ko‘chiring, `.tmp` fayllarni o‘chiring. `index.js` joyida qolsin.
::: ans
```bash
mkdir -p rasmlar hujjatlar
mv *.png *.jpg rasmlar/
mv *.md hujjatlar/
rm *.tmp
ls -R
```
O‘chirishdan oldin `ls *.tmp` bilan tekshirish — yaxshi odat.
:::
::::

:::: ex o‘rta | Eng faol uchta IP
`access.log` dan eng ko‘p so‘rov yuborgan **3 ta** IP’ni toping va `top.txt` ga yozing — faqat IP’lar, har qatorda bittadan, eng faoli birinchi.
::: ans
```bash
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -3 | awk '{print $2}' > top.txt
cat top.txt
```
`uniq -c` son bilan IP chiqaradi, oxirgi `awk` faqat ikkinchi ustunni qoldiradi.
:::
::::

:::: ex o‘rta | Ommaviy almashtirish
`src` va uning ichki papkalaridagi **hamma `.js`** fayllarda `http://` ni `https://` ga almashtiring. `docs/eski.md` dagi misol o‘zgarmasin. Nechta faylda almashganini emas, natijani tekshiring: `http://` umuman qolmasin.
::: ans
```bash
find src -name '*.js' | xargs sed -i 's#http://#https://#g'
grep -rn 'http' src
```
`sed` da ajratkich `/` bo‘lishi shart emas: matnning o‘zida `/` ko‘p bo‘lsa, `#` qulayroq.
:::
::::

:::: ex o‘rta | Savdo hisoboti
`sotuv.csv` ustunlari: `sana,shahar,summa` (birinchi qator — sarlavha). Har shahar bo‘yicha jami summani hisoblab, kamayish tartibida `hisobot.txt` ga yozing. Qator ko‘rinishi: `Toshkent 450`.
::: ans
```bash
awk -F, 'NR > 1 { s[$2] += $3 } END { for (k in s) print k, s[k] }' sotuv.csv | sort -k2 -rn > hisobot.txt
cat hisobot.txt
```
`NR > 1` sarlavhani o‘tkazib yuboradi. `for (k in s)` tartibi kafolatlanmagan, shuning uchun `sort` shart.
:::
::::

:::: ex o‘rta | Ruxsatlarni tartibga solish
`scripts/` dagi hamma `.sh` fayllar egasi uchun bajariladigan bo‘lsin (`755`). `.env` va `kalitlar/` ichidagi fayllar faqat egasiga ko‘rinsin (`600`), `kalitlar` papkasining o‘zi `700`.
::: ans
```bash
chmod 755 scripts/*.sh
chmod 600 .env kalitlar/*
chmod 700 kalitlar
```
Papkaga `x` kerak: usiz ichiga kirib bo‘lmaydi. Shuning uchun papkaga `600` emas, `700`.
:::
::::

:::: ex qiyin | Zaxira skripti
`zaxira.sh` yozing. U bitta argument — papka nomini oladi va:

1. argument berilmasa — stderr’ga xabar yozib, `2` kodi bilan chiqadi;
2. papka yo‘q bo‘lsa — `1` kodi bilan chiqadi;
3. bor bo‘lsa — papkani `zaxira/<nom>` ga nusxalaydi (`zaxira` bo‘lmasa yaratadi) va `Tayyor: <nom>` deb yozadi.

Skriptni bajariladigan qiling.
::: ans
```bash
cat > zaxira.sh <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
if [ $# -lt 1 ]; then
  echo "Foydalanish: ./zaxira.sh <papka>" >&2
  exit 2
fi
if [ ! -d "$1" ]; then
  echo "Papka yo‘q: $1" >&2
  exit 1
fi
mkdir -p zaxira
rm -rf "zaxira/$(basename "$1")"
cp -r "$1" "zaxira/$(basename "$1")"
echo "Tayyor: $1"
EOF
chmod +x zaxira.sh
./zaxira.sh src
```
`rm -rf` siz ikkinchi ishga tushirishda `cp -r src zaxira/src` papkani `zaxira/src/src` ga qo‘yib yuborardi. Skript **takror** bajarilganda ham bir xil natija bersin.
:::
::::

:::: ex qiyin | Xavfsiz deploy
`deploy.sh` ni to‘ldiring:

1. biror buyruq yiqilsa darhol to‘xtasin
2. `API_URL` berilmagan bo‘lsa, nima kerakligini aytib yiqilsin
3. `./test.sh` o‘tmasa `./yubor.sh` **chaqirilmasin**

Boshqa fayllarga tegmang.
::: ans
```bash
cat > deploy.sh <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
: "${API_URL:?API_URL berilmagan}"
./test.sh
./yubor.sh "$API_URL"
echo "Deploy tugadi"
EOF
chmod +x deploy.sh
API_URL=https://api.app.uz ./deploy.sh
```
`: "${X:?xabar}"` — hech narsa qilmaydigan buyruq, lekin `X` bo‘sh bo‘lsa skriptni xabar bilan to‘xtatadi. `set -e` tufayli `./test.sh` yiqilsa keyingi qatorga o‘tilmaydi.
:::
::::

:::: ex oson | Nega ishlamadi?
Hamkasbingiz uchta savol bilan keldi. Har biriga sababi va yechimini yozing:

1. `sort natija.txt > natija.txt` dan keyin fayl bo‘shab qoldi.
2. `cd build` qiladigan `kir.sh` ni ishga tushirdim, lekin terminal papkasi o‘zgarmadi.
3. `for f in $(ls); do rm "$f"; done` “yillik hisobot.pdf” ni o‘chirmadi, xato berdi.
::: ans
1. Shell `>` ni ko‘rib faylni **buyruqdan oldin** bo‘shatadi, `sort` esa bo‘sh faylni o‘qiydi. Yechim: `sort -o natija.txt natija.txt`.
2. Skript alohida jarayonda ishlaydi: u o‘z papkasini o‘zgartirdi va tugadi. Shu shell’da bajarish uchun `source kir.sh` yoki `.bashrc` ga funksiya.
3. `$(ls)` natijasi bo‘shliq bo‘yicha bo‘linadi: `yillik` va `hisobot.pdf`. To‘g‘risi — `for f in *; do rm -- "$f"; done`: glob nomni butunligicha beradi.
:::
::::

::: q
1. Terminal, shell va buyruq farqi nima?
   = **Terminal** — matn oynasi, **shell** — unda ishlaydigan dastur (bash, zsh): qatorni o‘qiydi, naqsh va o‘zgaruvchilarni yoyadi, dasturni ishga tushiradi. **Buyruq** — o‘sha dastur (`ls`) yoki shell’ning o‘z amali (`cd`). VS Code’dagi panel — terminal, ichidagi bash — shell.
2. Mutlaq va nisbiy yo‘l nima? `~`, `.`, `..` nimani bildiradi?
   = Mutlaq yo‘l ildizdan boshlanadi (`/etc/hosts`) va hamma joyda bir xil ma’noda. Nisbiy — siz turgan papkadan (`../docs`). `~` — uy papkasi, `.` — shu papka, `..` — bitta yuqori. `./x.sh` dagi `./` “aynan shu papkadagi” degani: shell dasturni joriy papkadan o‘zi qidirmaydi.
3. stdin, stdout va stderr nima? Nega xatolar alohida oqimda?
   = Har dasturning uch oqimi: 0 — kirish, 1 — natija, 2 — xato. Quvur faqat 1 ni uzatadi. Alohida bo‘lgani uchun natijani faylga yo‘naltirsangiz ham, xato ekranda ko‘rinadi va keyingi dasturga aralashmaydi. Birlashtirish: `> fayl 2>&1`. [Simulyatsiya](#lab-terminal-matn)
4. `sort | uniq -c | sort -rn` quvurida nega ikki marta `sort` bor?
   = Birinchisi bir xil qatorlarni **yonma-yon** qiladi: `uniq` faqat qo‘shni takrorni ko‘radi. Ikkinchisi natijani son bo‘yicha (`-n`) kamayish tartibida (`-r`) joylashtiradi.
5. `chmod 755`, `644` va `600` nimani beradi va qachon ishlatiladi?
   = Uch raqam — egasi, guruh, qolganlar; `r=4, w=2, x=1`. **755** — skript va papkalar: hamma o‘qiydi va bajaradi, faqat egasi o‘zgartiradi. **644** — oddiy fayl. **600** — faqat egasi: `.env`, SSH maxfiy kaliti (aks holda `ssh` uni rad etadi).
6. `x=5` va `export x=5` farqi nima? Nega skript ichidagi `cd` terminalga ta’sir qilmaydi?
   = `x=5` faqat shu shell’da ko‘rinadi, `export` uni bola jarayonlarga nusxa qilib beradi. Skript — alohida bola jarayon: uning o‘zgaruvchilari va joriy papkasi o‘zi bilan tugaydi, otaga qaytmaydi. Shu shell’da bajarish — `source skript.sh`.
7. `kill` va `kill -9` farqi nima va nega avval birinchisi?
   = `kill` SIGTERM yuboradi: dastur uni ushlab, so‘rovlarni tugatadi, bazani yopadi. `kill -9` (SIGKILL) ni ushlab bo‘lmaydi: yadro jarayonni o‘sha zahoti uzadi, yarim yozilgan fayl va ochiq tranzaksiyalar qoladi. Avval SIGTERM, 5–10 soniyadan keyin — SIGKILL.
8. `set -euo pipefail` ning har qismi nima qiladi?
   = `-e` — buyruq yiqilsa skript to‘xtaydi. `-u` — mavjud bo‘lmagan o‘zgaruvchi xato hisoblanadi (yozuvdagi xatoni ushlaydi). `-o pipefail` — quvurdagi istalgan qism yiqilsa, butun quvur yiqilgan hisoblanadi; usiz faqat oxirgisi hisobga olinadi.
9. Nega o‘zgaruvchi doim qo‘sh tirnoqda yoziladi?
   = Tirnoqsiz `$f` bo‘shliq bo‘yicha bo‘linadi va undagi `*` fayl nomlariga yoyiladi. `rm $f` da nomida bo‘shliq bor fayl o‘rniga ikkita boshqa fayl o‘chishi mumkin. `"$f"` esa doim bitta argument. Bitta tirnoqda o‘zgaruvchi umuman yoyilmaydi.
10. Quyidagi buyruqlarda nima xavfli: `curl https://x.sh | bash`, `rm -rf "$DIR/"`, `export TOKEN=abc`?
   = 1. Begona kod o‘qilmasdan sizning huquqingiz bilan ishlaydi.
   2. `DIR` bo‘sh bo‘lsa — `rm -rf /`. Himoya: `"${DIR:?}"`.
   3. Sir shell tarixiga (`~/.bash_history`) yozilib qoladi. Sirlar `.env` faylda (`600`) yoki secret menejerda turadi.
:::

::: src
- [GNU Bash Reference Manual](https://www.gnu.org/software/bash/manual/bash.html)
- [GNU Coreutils](https://www.gnu.org/software/coreutils/manual/coreutils.html)
- [The Missing Semester of Your CS Education (MIT)](https://missing.csail.mit.edu/)
- [ShellCheck — skriptdagi xatolarni topuvchi](https://www.shellcheck.net/)
- [explainshell — buyruqni bo‘laklab tushuntiradi](https://explainshell.com/)
- [Google Shell Style Guide](https://google.github.io/styleguide/shellguide.html)
:::
