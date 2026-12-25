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

## Terminal, shell va buyruq

**Vazifasi.** Kompyuterga aniq, takrorlanadigan va avtomatlashtiriladigan buyruq berish.

Uch so‘z ko‘pincha aralashadi:

- **Terminal** — oyna: matnni ko‘rsatadi va klaviaturani uzatadi (Windows Terminal, iTerm, VS Code ichidagi panel).
- **Shell** — oyna ichida ishlaydigan dastur: siz yozgan qatorni o‘qiydi, tushunadi va kerakli dasturni ishga tushiradi. Linux serverlarda — **bash**, macOS’da standart — **zsh**. Bu bobdagi hamma narsa ikkalasida ham ishlaydi.
- **Buyruq** — ishga tushadigan dastur (`ls`, `git`, `node`) yoki shell’ning o‘z amali (`cd`, `export`).

Shell ishga tayyorligini **prompt** bilan bildiradi: `aziz@dev:~/loyiha$`. Bu yerda `aziz` — foydalanuvchi, `dev` — kompyuter, `~/loyiha` — joriy papka, `$` — oddiy foydalanuvchi (`#` bo‘lsa — root). Hujjatlardagi `$ npm run dev` yozuvida `$` ni **ko‘chirmaysiz**.

::: sim buyruq-qismlari | Uzun buyruqni bo‘laklab o‘qing: har bo‘lakni bosing.
:::

Qisqa bayroqlar bitta chiziqcha bilan yoziladi va birlashadi: `ls -l -a` = `ls -la`. Uzunlari ikki chiziqcha bilan: `--all`. Buyruqni bilmasangiz: `man ls` (to‘liq qo‘llanma, chiqish — `q`), `ls --help` (qisqa).

## Fayl tizimi: daraxt va yo‘llar

**Vazifasi.** Har fayl daraxtning aniq joyida turadi. Yo‘l (path) — o‘sha joyning manzili.

| Yozuv | Ma’nosi | Misol |
|---|---|---|
| `/` | Daraxt ildizi | `/etc/hosts` — **mutlaq** yo‘l, qayerda turganingizga bog‘liq emas |
| `~` | Uy papkangiz | `~/loyiha` = `/home/aziz/loyiha` |
| `.` | Shu papka | `./deploy.sh` |
| `..` | Bitta yuqori | `../docs` — **nisbiy** yo‘l, siz turgan joydan hisoblanadi |
| `-` | Oldingi papka (faqat `cd` da) | `cd -` |

Linux’da katta va kichik harf **farqlanadi**: `App.vue` va `app.vue` — ikki xil fayl. macOS va Windows’da odatda farqlanmaydi, shuning uchun “menda ishlaydi, serverda yo‘q” xatolarining eng mashhuri — noto‘g‘ri harfli `import`.

::: sim terminal-asos | Sakkiz topshiriq: papkalar, fayllar, nusxa, o‘chirish, ruxsat. Daraxt har buyruqdan keyin o‘zgaradi.
:::

::: api pwd · cd <papka> · ls [-la] ¦ navigatsiya
`pwd` — qayerdaman, `cd` — boshqa joyga o‘tish, `ls` — bu yerda nima bor.

```bash
pwd                 # /home/aziz/loyiha
ls -la              # hamma fayl, yashirinlari bilan, batafsil
ls -lt | head -5    # oxirgi o‘zgargan beshtasi
cd ../docs          # qo‘shni papkaga
cd                  # argumentsiz — uy papkasiga
```

**Eslab qoling.** Nomi nuqtadan boshlangan fayl yashirin: `.env`, `.gitignore`, `.git`. Ularni faqat `-a` ko‘rsatadi.
:::

::: api mkdir -p · touch · cp -r · mv · rm -r ¦ fayl amallari
| Buyruq | Nima qiladi | Ehtiyot bo‘ling |
|---|---|---|
| `mkdir -p src/ui/forms` | Oradagi papkalar bilan yaratadi | `-p` siz ota papka bo‘lmasa xato |
| `touch a.txt` | Bo‘sh fayl | Bor faylni o‘chirmaydi, vaqtini yangilaydi |
| `cp a.txt b.txt` · `cp -r src src2` | Nusxa | Papkaga `-r` shart |
| `mv eski.js yangi.js` · `mv a.js src/` | Nom o‘zgartirish yoki ko‘chirish | Manzilda shu nomli fayl bo‘lsa — **ustiga yozadi** |
| `rm a.txt` · `rm -r dist` | O‘chirish | Savat yo‘q. `rm -rf` hech narsa so‘ramaydi |

**Tipik xato.** `rm -rf $PAPKA/` — o‘zgaruvchi bo‘sh bo‘lsa, `rm -rf /` ga aylanadi. Skriptda doim `"${PAPKA:?}"` yozing: bo‘sh bo‘lsa skript to‘xtaydi.
:::

::: api cat · less · head · tail -f ¦ faylni o‘qish
```bash
cat package.json          # butun fayl
less server.log           # varaqlab: bo‘sh joy — pastga, / — qidirish, q — chiqish
head -n 20 server.log     # birinchi 20 qator
tail -n 50 server.log     # oxirgi 50 qator
tail -f server.log        # yangi qatorlarni kutib turadi (Ctrl+C — to‘xtatish)
```

**Qachon.** Kichik fayl — `cat`. Log — `tail -f` yoki `less`. Gigabaytlik logni `cat` qilsangiz, terminal bir necha daqiqa band bo‘ladi.
:::

**Naqshlar (glob).** `*.js` ni dastur emas, **shell** yoyadi: `rm *.log` aslida `rm a.log b.log` bo‘lib ishga tushadi. Shu sababli naqshni avval xavfsiz buyruq bilan sinang: `ls *.log`.

| Naqsh | Mos keladi |
|---|---|
| `*.js` | shu papkadagi `.js` fayllar (yashirinlari kirmaydi) |
| `test?.js` | `test1.js`, `testA.js` — aynan bitta belgi |
| `{a,b}.txt` | `a.txt` va `b.txt` — fayl bo‘lmasa ham yoyiladi |
| `img{1..3}.png` | `img1.png img2.png img3.png` |

## Oqimlar va quvurlar

**Vazifasi.** Kichik dasturlarni ulab, katta savolga bitta qatorda javob olish.

Har dasturda uchta oqim bor: **stdin** (0, kirish), **stdout** (1, natija), **stderr** (2, xato). Quvur `|` chapdagining stdout’ini o‘ngdagining stdin’iga ulaydi.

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
Naqshga mos **qatorlarni** chiqaradi.

```bash
grep -n "TODO" src/app.js              # qator raqami bilan
grep -rn "useAuth" src --include='*.vue'
grep -i "error" server.log | grep -v "favicon"     # bor, lekin bunisi yo‘q
grep -E "4[0-9]{2}|5[0-9]{2}" access.log            # kengaytirilgan regex
grep -c "500" access.log                            # faqat soni
```

**Chiqish kodi:** topilsa `0`, topilmasa `1`. Shuning uchun `if grep -q "x" fayl; then …` ishlaydi.

**Muqobil:** `rg` (ripgrep) — `.gitignore` ni hisobga oladi va bir necha baravar tez.
:::

::: api sort · uniq -c · cut · wc -l ¦ sanash va tartiblash
Loglardan “eng ko‘p uchragan N ta” savolining klassik quvuri:

```bash
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -3
#    IP ustuni                yonma-yon  sanash  ko‘pidan    uchtasi
```

`uniq` faqat **yonma-yon** takrorni ko‘radi — undan oldin `sort` shart. `sort -n` son sifatida saralaydi: usiz `10` `9` dan oldin turadi. `cut -d, -f2` — vergul bilan ajratilgan ikkinchi ustun.
:::

::: api sed 's/eski/yangi/g' · awk '{print $2}' ¦ matnni o‘zgartirish
```bash
sed 's/http:/https:/g' config.js        # natijani ko‘rsatadi, faylga tegmaydi
sed -i 's/http:/https:/g' config.js     # faylning o‘zini o‘zgartiradi
sed -n '10,20p' server.log              # 10–20-qatorlar
awk -F, '{s += $3} END {print s}' sotuv.csv     # uchinchi ustun yig‘indisi
awk '$9 >= 500 {print $7}' access.log           # shart va amal
```

**Qachon qaysi biri.** Almashtirish — `sed`. Ustunlar, sonlar, yig‘indi — `awk`. Undan murakkabi — Node yoki Python skripti: uch qatorli `awk` ni ertaga o‘zingiz ham o‘qiy olmaysiz.

**Tipik xato.** macOS’dagi `sed -i` boshqacha: `sed -i '' 's/…/…/'`. Skript ikkalasida ham ishlashi kerak bo‘lsa — `sed … fayl > yangi && mv yangi fayl`.
:::

::: api find <qayerda> [shartlar] · xargs ¦ fayllarni topish
```bash
find . -name "*.test.js" -not -path "*/node_modules/*"
find . -type f -size +10M                       # 10 MB dan katta
find logs -name "*.log" -mtime +30 -delete      # 30 kundan eski
find src -name "*.js" | xargs grep -l "http:"   # topilganlar ichidan qidirish
find . -name "*.png" -exec cp {} rasmlar/ \;    # har biriga buyruq
```

Naqshni tirnoqqa oling: aks holda shell uni `find` dan oldin yoyib yuboradi. Nomida bo‘shliq bor fayllar uchun: `find … -print0 | xargs -0 …`.
:::

## Ruxsatlar va root

**Vazifasi.** Kim faylni o‘qiy, o‘zgartira va bajara olishini cheklash.

::: sim chmod | To‘qqizta kubni bosib ko‘ring: raqam va kim nima qila olishi darhol o‘zgaradi.
:::

```bash
chmod +x deploy.sh        # hammaga bajarish ruxsati
chmod 600 .env            # faqat egasi o‘qiydi va yozadi
chmod -R u=rwX,go=rX docs # papkalarga x, oddiy fayllarga emas
sudo chown -R aziz:aziz . # egasini almashtirish (root kerak)
```

**root** — cheklovsiz foydalanuvchi. `sudo buyruq` bitta buyruqni root nomidan bajaradi. “Permission denied” chiqsa, birinchi reaksiya `sudo` bo‘lmasin: avval **nega** ruxsat yo‘qligini tushuning. `sudo npm install` — klassik xato: `node_modules` root’niki bo‘lib qoladi va keyingi hamma buyruq yiqiladi.

## Muhit o‘zgaruvchilari

**Vazifasi.** Dasturga sozlamani koddan tashqarida berish: baza manzili, API kaliti, rejim.

```bash
PORT=4000 node server.js            # faqat shu buyruq uchun
export DATABASE_URL=postgres://…    # shu terminaldagi keyingi hamma buyruqlar uchun
echo "$DATABASE_URL"                # qiymatini ko‘rish
printenv | grep -i node             # bor o‘zgaruvchilar
```

`x=5` faqat shu shell’da yashaydi, `export x=5` esa undan ishga tushgan dasturlarga ham **nusxa** bo‘lib o‘tadi. Teskarisi ishlamaydi: bola jarayon otaning o‘zgaruvchisini o‘zgartira olmaydi.

**PATH** — shell dasturlarni qidiradigan papkalar ro‘yxati. `command not found` ikki narsani bildiradi: dastur o‘rnatilmagan **yoki** papkasi `PATH` da yo‘q.

Doimiy sozlamalar shell ishga tushganda o‘qiladigan faylda: bash — `~/.bashrc`, zsh — `~/.zshrc`. O‘zgartirgandan keyin `source ~/.bashrc` yoki yangi terminal.

```bash [~/.bashrc]
export EDITOR="code --wait"
alias gs="git status -sb"
alias ll="ls -lah"
export PATH="$HOME/.local/bin:$PATH"
```

## Jarayonlar, signallar va portlar

**Vazifasi.** Ishlayotgan dasturlarni ko‘rish, to‘xtatish va “port band” muammosini yechish.

| Amal | Buyruq |
|---|---|
| Oldingi plandagini to‘xtatish | `Ctrl+C` (SIGINT) |
| Fonda ishga tushirish | `npm run dev &` · ro‘yxat — `jobs` · to‘xtatish — `kill %1` |
| Jarayonni topish | `ps aux \| grep node` · `pgrep -a node` |
| Kim portni ushlab turibdi | `lsof -i :3000` yoki `ss -tlnp` |
| To‘xtatish | `kill 3187` (SIGTERM: xushmuomala) → javob bo‘lmasa `kill -9 3187` (SIGKILL) |

`kill -9` dasturga tozalanish imkonini bermaydi: ochiq tranzaksiya, yozilayotgan fayl yarim yo‘lda qoladi. Docker va Kubernetes ham avval SIGTERM yuboradi, bir necha soniyadan keyin SIGKILL — server SIGTERM’ni qanday kutib olishi kerakligi [2-tomda](#t2-bob-1).

::: sim terminal-jarayon | Band port, export, fon jarayoni, curl, SSH kaliti.
:::

## Skriptlar

**Vazifasi.** Ketma-ket yoziladigan buyruqlarni bitta faylga yig‘ish: deploy, zaxira, tekshiruv.

```bash [zaxira.sh]
#!/usr/bin/env bash
set -euo pipefail                        # xatoda to‘xta, yo‘q o‘zgaruvchi — xato, quvurdagi xato ham hisobda

manba="${1:?Foydalanish: ./zaxira.sh <papka>}"
[ -d "$manba" ] || { echo "Papka yo‘q: $manba" >&2; exit 1; }

nom="zaxira-$(date +%F).tar.gz"
tar -czf "$nom" "$manba"
echo "Tayyor: $nom"
```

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

::: warn Tirnoqlar haqida bitta qoida
O‘zgaruvchini **doim** qo‘sh tirnoqqa oling: `"$f"`. Tirnoqsiz `$f` bo‘shliq bo‘yicha bo‘linadi va `*` lar yoyiladi. `rm $f` da `f="muhim fayl.txt"` bo‘lsa, `muhim` va `fayl.txt` degan ikki fayl o‘chiriladi. Bitta tirnoq `'…'` ichida hech narsa yoyilmaydi.
:::

Skript 50 qatordan oshsa yoki ichida massiv, JSON, murakkab shart paydo bo‘lsa — Node.js yoki Python’da yozing.

## SSH: boshqa kompyuterda ishlash

**Vazifasi.** Serverga shifrlangan kanal orqali kirish va fayl uzatish. Parol o‘rniga — kalit juftligi: maxfiy qismi sizda, ochiq qismi serverda.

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

Kalit qanday ishlashi (imzo, ochiq va maxfiy qism) — [4-bobda](#t0-bob-4).

## Tipik xatolar

| Belgi | Sabab | Yechim |
|---|---|---|
| `command not found` | O‘rnatilmagan yoki `PATH` da yo‘q | `which nom`, `echo "$PATH"` |
| `Permission denied` skriptda | `x` ruxsati yo‘q | `chmod +x`, yoki `bash skript.sh` |
| `bad interpreter: …^M` | Fayl Windows qator oxirlari (CRLF) bilan | `sed -i 's/\r$//' skript.sh`, muharrirda LF |
| `EADDRINUSE` | Port band | `lsof -i :3000`, `kill` |
| `No space left on device` | Disk to‘lgan | `df -h`, `du -sh * \| sort -h`, `docker system prune` |
| Skript “jim” davom etyapti | Oradagi xato e’tiborsiz qolgan | Boshiga `set -euo pipefail` |
| `>` faylni bo‘shatib qo‘ydi | `sort a.txt > a.txt`: shell faylni **oldin** tozalaydi | `sort -o a.txt a.txt` yoki vaqtinchalik fayl |

## Xavfsizlik

::: sec Hujum va himoya
- **`curl … | bash`** begona kodni sizning huquqingiz bilan bajaradi. Rasmiy manbadan oling, shubha bo‘lsa avval faylga yuklab o‘qing.
- **Sirlar tarixda qoladi.** `export API_KEY=…` `~/.bash_history` ga yoziladi va `ps` da argumentlar hammaga ko‘rinadi. Sirni `.env` faylda (`600`) yoki secret menejerda saqlang.
- **Buyruq injeksiyasi.** Foydalanuvchi kiritgan matnni shell qatoriga qo‘shmang: `; rm -rf ~` oddiy matn bo‘lib kelishi mumkin. Node’da `exec("convert " + nom)` emas, `execFile("convert", [nom])`.
- **Ko‘chirib qo‘yish hujumi.** Sahifadan nusxalangan matnda ko‘rinmas belgilar yoki yangi qator bo‘lishi mumkin. Shubhali buyruqni avval muharrirga qo‘yib ko‘ring.
- **Terminal agentlari** (5-tom) ham aynan shu huquqlar bilan ishlaydi. `sudo` parolini saqlab qo‘ygan terminalda ularni ishga tushirmang.
:::

## Muqobillar

| Shell | Qachon |
|---|---|
| **bash** | Skriptlar va serverlar: hamma joyda bor |
| **zsh** | Kundalik interaktiv ish, macOS standarti: yaxshi to‘ldirish, plaginlar |
| **fish** | Sozlamasiz qulay, lekin skript sintaksisi bash’ga mos emas |
| **PowerShell** | Windows boshqaruvi: matn emas, obyektlar uzatadi |

Klassik asboblarning tezroq avlodi: `rg` (grep), `fd` (find), `bat` (cat), `eza` (ls), `fzf` (interaktiv tanlash), `zoxide` (`cd` o‘rniga), `jq` (JSON). Avval klassiklarini o‘rganing: serverda faqat ular bo‘ladi.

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
`deploy.sh` ni to‘ldiring: (1) biror buyruq yiqilsa darhol to‘xtasin; (2) `API_URL` berilmagan bo‘lsa, nima kerakligini aytib yiqilsin; (3) `./test.sh` o‘tmasa `./yubor.sh` **chaqirilmasin**. Boshqa fayllarga tegmang.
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
