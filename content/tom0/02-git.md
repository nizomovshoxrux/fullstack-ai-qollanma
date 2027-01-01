---
num: 2
title: Git va GitHub: tarix, branch, jamoa ishi
short: Git va GitHub
en: Version control — commits, branches, undo, pull requests
zone: blue
zonename: Kundalik asboblar
roadmap: Boshlashdan oldin
time: 8–10 soat
versions: Git 2.98 · GitHub · GitLab
lead: Git loyihangizning har saqlangan holatini eslab qoladi: istalganiga qaytish, bir vaqtda ikki xil ish qilish va hamkasb bilan bitta faylni birga o‘zgartirish mumkin. Bu bobda har buyruq nima qilishini, xato qilganda qanday qaytarishni va GitHub’da jamoa bilan ishlashni o‘rganasiz.
---

::: oddiy laptop / Siz / kod yozasiz | hujjat / Commit / suratga olinadi | javon / GitHub / hammada bir xil | odam / Hamkasb / davom ettiradi
Kompyuter o‘yinida qiyin joydan oldin saqlab qo‘yasiz: yutqazsangiz, o‘sha joydan boshlaysiz. Git loyihangizni shunday saqlaydi, faqat hamma saqlangan joyni eslab qoladi va har biriga “nima qildim” deb yozib qo‘yasiz. Ikki kishi bir vaqtda o‘ynab, keyin natijani birlashtirsa ham bo‘ladi.
- O‘zgarishlarni saqlaysiz va istalganiga qaytasiz
- Alohida yo‘nalishda ishlab, keyin birlashtirasiz
- GitHub’da jamoa bilan ishlaysiz
:::

## Git nima qiladi

**Nima bu.** Git — fayllardagi o‘zgarishlar tarixini saqlaydigan dastur. Siz “shu holatni saqla” deysiz va unga izoh yozasiz. Keyin istalgan saqlangan holatni ko‘rish, solishtirish yoki qaytarish mumkin.

**Nega kerak.** Git’siz odamlar `loyiha_oxirgi`, `loyiha_oxirgi2` degan papkalar ochishadi. Nima o‘zgargani, kim o‘zgartirgani noma’lum bo‘lib qoladi. Git shu savollarga javob beradi va bir necha odamning ishini birlashtiradi.

**Git va GitHub — ikki xil narsa:**

- **Git** — kompyuteringizdagi dastur. Internetsiz ishlaydi, butun tarix loyiha ichidagi `.git` papkasida turadi.
- **GitHub** — shu tarixning nusxasi turadigan sayt. Hamkasblar kodni shu yerdan oladi, bir-birining ishini ko‘rib chiqadi. O‘xshash saytlar: GitLab, Bitbucket.

Bobda tez-tez uchraydigan so‘zlar:

| So‘z | Ma’nosi |
|---|---|
| **Repo** (repository) | Git kuzatadigan loyiha papkasi, tarixi bilan birga |
| **Commit** | Loyihaning izoh bilan saqlangan holati |
| **Branch** | Alohida ish yo‘nalishi. Undagi commit’lar asosiysiga ta’sir qilmaydi |
| **`main`** | Asosiy branch’ning odatdagi nomi |
| **Merge** | Bir branch’dagi ishni boshqasiga qo‘shish |

Git’ni o‘rnatgach, bir marta o‘zingizni tanishtirasiz. Har commit’ga muallif shu yerdan yoziladi:

```bash
git config --global user.name "Aziz Karimov"
git config --global user.email "aziz@app.uz"
git config --global init.defaultBranch main
git config --global pull.rebase true          # pull’da keraksiz merge commit chiqmasin
git config --global push.autoSetupRemote true # yangi branch’da -u yozish shart emas
```

::: izoh
`git config --global` :: Sozlamani yozadi. `--global` — shu kompyuterdagi hamma loyihalar uchun.
`user.name`, `user.email` :: Commit’da ko‘rinadigan ism va email. GitHub hisobingizdagi email bilan bir xil bo‘lsa, commit’lar profilingizga bog‘lanadi.
`init.defaultBranch main` :: Yangi loyihada birinchi branch `main` deb nomlansin.
`pull.rebase true` :: Hamkasb o‘zgarishlarini olganda tarix to‘g‘ri chiziqda qolsin. Bu nimani anglatishi — “Branch va birlashtirish” bo‘limida.
`push.autoSetupRemote true` :: Yangi branch’ni birinchi marta GitHub’ga yuborganda qo‘shimcha `-u` yozish shart bo‘lmaydi.
:::

::: sim git-joylar | “Oldinga” va “Orqaga”: har buyruq o‘zgarishni bir joydan ikkinchisiga o‘tkazadi.
:::

**Nega to‘rtta joy.** O‘zgarish darhol tarixga tushmaydi: avval uni tanlaysiz (index), keyin saqlaysiz (commit), keyin GitHub’ga yuborasiz (push). Shu tufayli keraksiz fayl tasodifan ketib qolmaydi. Qaysi buyruq kerakligini bilmasangiz, o‘zingizdan so‘rang: “O‘zgarishim **hozir qaysi joyda** va uni **qayerga** o‘tkazmoqchiman?”

::: sim git-asos | Birinchi commit’dan `.gitignore` gacha: fayllar uch joy orasida ko‘chishini ko‘ring.
:::

## Kundalik ish tartibi

Har kuni bir xil ketma-ketlik takrorlanadi: nima o‘zgarganini ko‘rasiz → keraklisini tanlaysiz → izoh yozib saqlaysiz.

::: api git status · git diff · git add · git commit ¦ har kuni

```bash
git status -sb            # qaysi branch, nima o‘zgargan (qisqa)
git diff                  # hali index’ga qo‘shilmaganlari
git diff --staged         # keyingi commit’ga kiradiganlari
git add src/api.js        # aniq fayl
git add -p                # o‘zgarishlarni bo‘laklab tanlash
git commit -m "Login formasiga tekshiruv qo‘shildi"
git log --oneline --graph --all
```

::: izoh
`git status -sb` :: Qaysi branch’dasiz va qaysi fayllar o‘zgargan. `-s` — qisqa ko‘rinishda, `-b` — branch nomi bilan.
`git diff` :: Fayllarda qaysi qatorlar o‘zgarganini ko‘rsatadi: qizil — o‘chirilgan, yashil — qo‘shilgan. Faqat hali tanlanmagan (index’ga qo‘shilmagan) o‘zgarishlar.
`git diff --staged` :: Xuddi shu, lekin keyingi commit’ga tanlab qo‘yilganlari uchun.
`git add src/api.js` :: Shu fayldagi o‘zgarishni keyingi commit’ga tanlaydi.
`git add -p` :: Har o‘zgarishni bo‘laklab ko‘rsatib, “qo‘shaymi?” deb so‘raydi (`y` — ha, `n` — yo‘q).
`git commit -m "…"` :: Tanlanganlarni shu izoh bilan tarixga yozadi.
`git log --oneline --graph --all` :: Hamma branch’lardagi commit’lar tarixi: har biri bitta qatorda, yonida shoxlari chizilgan.
:::

**`git add .` dan ehtiyot bo‘ling.** U papkadagi hamma o‘zgarishni birdan qo‘shadi. Parollar yozilgan `.env`, katta video yoki vaqtinchalik fayl shu yo‘l bilan tarixga tushib qoladi. Commit’dan oldin `git diff --staged` bilan nima ketayotganini ko‘rib chiqing.
:::

**Index nega kerak.** Bir soatda ikki ish qildingiz: xatoni tuzatdingiz va fayl nomlarini o‘zgartirdingiz. Index ularni **ikkita alohida commit** qilishga imkon beradi: avval birinchisiga tegishli fayllarni qo‘shib saqlaysiz, keyin ikkinchisini. Ertaga nom o‘zgarishini qaytarmoqchi bo‘lsangiz, xato tuzatilgani joyida qoladi.

### Yaxshi commit

| Qoida | Yomon izoh | Yaxshi izoh |
|---|---|---|
| Bitta commit — bitta ish | “Har xil o‘zgarishlar” | “Vazifa sanasi noto‘g‘ri vaqt zonasida chiqishi tuzatildi” |
| Izoh **nega** qilinganini aytadi | “fix” | “Safari’da forma ikki marta yuborilardi: birinchi bosishdan keyin tugma o‘chiriladi” |
| Har commit’da loyiha ishga tushadi | “Yarmi bo‘ldi” | Yarim ish o‘z branch’ingizda turadi, `main` ga tugagach qo‘shiladi |

Ko‘p jamoalar izohni [Conventional Commits](https://www.conventionalcommits.org) qolipida yozadi: `feat: …` — yangi imkoniyat, `fix: …` — xato tuzatildi, `docs: …` — hujjat, `refactor: …` — kod tartibga keltirildi, ishlashi o‘zgarmadi. Shu qolip bo‘lsa, “bu versiyada nima yangi” ro‘yxatini va versiya raqamini dastur o‘zi chiqaradi.

### `.gitignore`

```text [.gitignore]
node_modules/
dist/
.env
.env.*
!.env.example
*.log
.DS_Store
```

::: izoh
Bu fayldagi har qator — Git e’tibor bermaydigan fayl yoki papka. Ular `git status` da ko‘rinmaydi va `git add .` ga tushmaydi.
`node_modules/` :: Yuklab olingan kutubxonalar: `npm install` ularni istalgan payt qaytadan yuklaydi, tarixda saqlash shart emas.
`dist/` :: Loyihani yig‘ganda hosil bo‘ladigan tayyor fayllar.
`.env`, `.env.*` :: Parol va kalitlar turadigan sozlama fayllari — hech qachon GitHub’ga tushmasin.
`!.env.example` :: `!` — istisno: namuna fayl kuzatilsin. Unda haqiqiy parol emas, faqat o‘zgaruvchi nomlari turadi.
`*.log`, `.DS_Store` :: Log fayllar va macOS papkalarda yaratadigan xizmat fayli.
:::

**Fayl allaqachon commit qilingan bo‘lsa**, `.gitignore` ga yozish yetmaydi: u faqat hali kuzatilmayotgan fayllarga ta’sir qiladi. Avval kuzatuvdan chiqaring: `git rm --cached .env`. Fayl diskda qoladi, Git esa uni boshqa kuzatmaydi.

## Ichida nima bor

**Nega ichini bilish kerak.** Commit, branch va HEAD aslida nima ekanini bilsangiz, “rebase”, “reset” kabi buyruqlar tushunarli bo‘ladi va xato qilganda nima qilishni bilasiz.

**Asosiy fikr.** Commit o‘zgarishlar ro‘yxatini emas, loyihaning o‘sha paytdagi **to‘liq holatini** bildiradi. Har commit o‘zidan oldingisini (ota commit) eslab qoladi, shuning uchun tarix zanjir bo‘ladi.

::: sim git-obyektlar | Branch’dan faylgacha: beshta qadam. Oxirgisida o‘zgarmagan fayl nima bo‘lishini ko‘ring.
:::

Bundan uchta amaliy xulosa chiqadi:

1. **Branch — commit’ga qo‘yilgan belgi.** `main` — ichida bitta commit’ning xeshi yozilgan kichkina fayl. Yangi branch ochganda loyiha nusxalanmaydi, faqat yangi belgi qo‘yiladi. Shuning uchun branch ochishdan tortinmang.
2. **HEAD — “siz hozir shu yerdasiz” belgisi.** Odatda u biror branch’ni ko‘rsatadi. Branch’ni emas, to‘g‘ridan-to‘g‘ri commit’ni ko‘rsatib qolsa, bu **detached HEAD** deyiladi: yozgan yangi commit’laringiz hech qaysi branch’ga tegishli bo‘lmaydi. Chiqish: `git switch -c yangi-branch` — shu joydan branch ochadi.
3. **Commit o‘zgarmaydi.** Xesh commit’ning mazmunidan hisoblanadi. Uni “o‘zgartiradigan” buyruqlar (`--amend`, `rebase`) aslida **yangi** commit yaratadi. Eskisi esa bir necha hafta saqlanadi va uni `git reflog` orqali topish mumkin. Shuning uchun commit qilingan ishni yo‘qotib qo‘yish qiyin.

```bash
git cat-file -p HEAD          # commit ichini ko‘rish
git cat-file -p HEAD^{tree}   # papka tarkibi
cat .git/HEAD                 # ref: refs/heads/main
```

::: izoh
`git cat-file -p HEAD` :: Hozirgi commit’ning ichini ko‘rsatadi: papka xeshi, ota commit, muallif, izoh.
`HEAD^{tree}` :: Shu commit’dagi loyiha papkasi: fayl nomlari va ularning xeshlari.
`cat .git/HEAD` :: HEAD — oddiy matnli fayl. Ichida qaysi branch’da turganingiz yozilgan.
:::

## Branch va birlashtirish

**Nima bu.** Branch — asosiy koddan ajratilgan ish yo‘nalishi. Unda bemalol tajriba qilasiz: `main` dagi kod o‘zgarmaydi va ishlab turaveradi. Ish tugagach, uni `main` ga qo‘shasiz.

**Qachon ochiladi.** Har yangi vazifa yoki xato uchun bitta branch: `feature/login`, `fix/sana-xatosi`.

```bash
git switch -c feature/login    # yaratish va o‘tish
git switch main                # qaytish
git merge feature/login        # joriy branch’ga qo‘shish
git branch -d feature/login    # birlashtirilganini o‘chirish
```

::: izoh
`git switch -c feature/login` :: Yangi branch yaratadi (`-c`, create) va unga o‘tadi. Keyingi commit’lar shu branch’ga yoziladi.
`git switch main` :: `main` ga qaytadi. Papkadagi fayllar ham `main` dagi holatiga almashadi.
`git merge feature/login` :: `feature/login` dagi ishni **siz turgan** branch’ga (bu yerda `main` ga) qo‘shadi.
`git branch -d feature/login` :: Ishi tugagan branch’ni o‘chiradi. Hali qo‘shilmagan bo‘lsa, Git ogohlantirib, rad etadi.
:::

Eski darsliklarda `git checkout` uchraydi. U ikki xil ish qilardi: branch almashtirardi va fayl tiklardi. Hozir ular ajratilgan: `git switch` — branch uchun, `git restore` — fayl uchun.

::: sim git-birlashtirish | Bir xil ikki commit, to‘rt xil tarix. Har usulni alohida o‘ynating.
:::

| Usul | Tarixda nima bo‘ladi | Qachon ishlatiladi |
|---|---|---|
| **Fast-forward** | Yangi commit yaratilmaydi, `main` belgisi oldinga suriladi | `main` da yangi commit bo‘lmasa, Git o‘zi shunday qiladi |
| **Merge commit** | Ikki yo‘nalishni birlashtiradigan qo‘shimcha commit paydo bo‘ladi | Bir necha odam uzoq ishlagan branch |
| **Rebase** | Commit’laringiz yangi `main` ustiga **qaytadan yoziladi**, tarix to‘g‘ri chiziq bo‘ladi | O‘z branch’ingizni yangilash uchun |
| **Squash merge** | Branch’dagi hamma commit bittaga birlashadi | Pull request’ni `main` ga qo‘shish. Ko‘p jamoalar shuni tanlaydi |

::: warn Boshqalar ishlatayotgan branch’ni rebase qilmang
Rebase commit’larni yangi xesh bilan qaytadan yaratadi. Hamkasbingizning kompyuterida esa eskilari qoladi, natijada bitta ish tarixda ikki marta ko‘rinadi.

O‘zingiz ishlayotgan branch’ni bemalol rebase qiling. Keyin uni GitHub’ga `git push --force-with-lease` bilan yuboring. Bu buyruq avval “o‘rtada boshqa odam ham commit yubormadimi?” deb tekshiradi. Oddiy `--force` tekshirmaydi va hamkasbingizning ishini o‘chirib yuborishi mumkin.
:::

### Konflikt

**Nima bu.** Ikki branch **bir xil qatorni** har xil o‘zgartirsa, Git qaysi birini qoldirishni bilmaydi. U faylga ikkala variantni yozib, qarorni sizga qoldiradi. Bu xato emas, oddiy savol:

```text
<<<<<<< HEAD
const LIMIT = 50
=======
const LIMIT = 100
>>>>>>> feature/limit
```

::: izoh
`<<<<<<< HEAD` :: Shu qatordan boshlab — siz turgan branch’dagi variant: `LIMIT = 50`.
`=======` :: Ikki variant orasidagi chegara.
`>>>>>>> feature/limit` :: Shu qatorgacha — qo‘shilayotgan branch’dagi variant: `LIMIT = 100`.
:::

Yechish tartibi:

1. `git status` — qaysi fayllarda konflikt borligini ko‘rsatadi.
2. Faylni ochib, qatorni **to‘g‘ri** holatda yozing: birinchisi, ikkinchisi yoki ikkalasining birlashmasi. Uchala belgi qatorini (`<<<`, `===`, `>>>`) o‘chiring.
3. Testlarni ishga tushirib, kod ishlashini tekshiring.
4. `git add fayl` — “bu fayl hal bo‘ldi” degani. Keyin `git merge --continue` (rebase paytida `git rebase --continue`).

Chalkashib ketsangiz, `git merge --abort` hammasini merge’dan oldingi holatga qaytaradi.

**Foydali sozlama.** `git config --global merge.conflictStyle zdiff3` yozsangiz, konfliktda uchinchi variant — ikkalangiz o‘zgartirishdan **oldingi** holat ham ko‘rinadi. Shunda kim nimani o‘zgartirgani bilinadi va qaror qilish osonlashadi.

::: sim git-branch | Branch, fast-forward, merge, konflikt va rebase: graf har buyruqda qayta chiziladi.
:::

## Xatoni qaytarish

**Nega bitta “orqaga” tugmasi yo‘q.** Xato har xil bosqichda bo‘ladi: fayl hali saqlanmagan, commit qilingan yoki GitHub’ga yuborilgan. Har biriga o‘z buyrug‘i bor. Jadvaldan o‘z holatingizni toping:

| Nima qilmoqchisiz | Buyruq | Xavfi |
|---|---|---|
|---|---|---|
| Fayldagi hali commit qilinmagan o‘zgarishdan voz kechish | `git restore app.js` | Yozganingiz **butunlay** yo‘qoladi |
| Faylni index’dan chiqarish, o‘zgarish qolsin | `git restore --staged app.js` | Xavfsiz |
| Oxirgi commit’ning izohini yoki fayllarini tuzatish | `git commit --amend` | GitHub’ga yuborilgan bo‘lsa, `--force-with-lease` kerak bo‘ladi |
| Oxirgi commit’ni bekor qilish, o‘zgarishlar qolsin | `git reset --soft HEAD~1` | Xavfsiz (hali yuborilmagan bo‘lsa) |
| Oxirgi commit’ni ham, o‘zgarishlarni ham tashlab yuborish | `git reset --hard HEAD~1` | Commit qilinmagan ish yo‘qoladi |
| **GitHub’ga yuborilgan** commit’ni bekor qilish | `git revert <xesh>` | Xavfsiz: teskari o‘zgarish yozilgan yangi commit qo‘shiladi |
| “Yo‘qolgan” commit’ni topish | `git reflog`, keyin `git branch qutqar <xesh>` | Xavfsiz |
| Tugallanmagan ishni vaqtincha chetga olib qo‘yish | `git stash`, qaytarish — `git stash pop` | Chetga olinganini unutib qo‘ymang |

**`HEAD~1`** — “hozirgidan bitta oldingi commit”. `HEAD~2` — ikkita oldingi.

**`reset` ning uch turi.** Uchalasi ham branch’ni oldingi commit’ga qaytaradi, farqi — o‘zgarishlaringiz qayerda qolishida:

- `--soft` — index’da qoladi, darhol qayta commit qilish mumkin;
- `--mixed` (hech narsa yozilmasa, shu ishlaydi) — faqat fayllarda qoladi;
- `--hard` — hech qayerda qolmaydi, fayllar ham eski holatiga qaytadi.

**Qoida.** Commit hali yuborilmagan bo‘lsa — `reset` yoki `amend`. Yuborilgan bo‘lsa — `revert`, chunki u boshqalardagi tarixni buzmaydi.

::: sim git-qaytarish | Sakkiz falokat va ularning yechimi. `reset --hard` dan keyin commit’ni reflog orqali qaytaring.
:::

::: api git bisect start · bad · good ¦ xatoni kiritgan commit’ni topish
**Nima bu.** “Ikki hafta oldin ishlardi, hozir ishlamaydi” degan holatda aybdor commit’ni topadigan buyruq. U oradagi commit’larni teng ikkiga bo‘ladi, o‘rtadagisini tekshiradi va xato bo‘lmagan yarmini tashlab yuboradi. Shu tarzda 200 ta commit uchun 8 ta tekshiruv yetadi.

```bash
git bisect start
git bisect bad                 # hozir buzuq
git bisect good v1.4.0         # shu versiyada ishlagan
git bisect run npm test        # qolganini o‘zi topadi
git bisect reset
```

::: izoh
`git bisect start` :: Qidiruvni boshlaydi.
`git bisect bad` :: “Hozirgi holatda xato bor”.
`git bisect good v1.4.0` :: “Shu versiyada xato yo‘q edi”. Endi Git qidiradigan oraliqni biladi.
`git bisect run npm test` :: Har tekshiruvda `npm test` ni o‘zi ishga tushiradi: o‘tsa — yaxshi, yiqilsa — yomon.
`git bisect reset` :: Qidiruvni tugatib, avvalgi branch’ga qaytaradi.
= Oxirida “`3fa91c… is the first bad commit`” deb aybdor commit ko‘rsatiladi.
:::
:::

::: api git blame · git log -S ¦ kod tarixini o‘qish
**Nima bu.** “Bu qatorni kim, qachon va nega yozgan?” degan savolga javob beradigan buyruqlar.

```bash
git blame -L 40,60 src/api.js        # har qatorni kim, qaysi commit’da yozgan
git log -S "RATE_LIMIT" --oneline    # shu matn qachon paydo bo‘lgan yoki yo‘qolgan
git log --oneline -- src/api.js      # bitta faylning tarixi
git show 9b21ca3                     # commit’ning o‘zi
```

::: izoh
`git blame -L 40,60 src/api.js` :: 40–60-qatorlarning har biri yonida oxirgi marta kim va qaysi commit’da o‘zgartirgani yoziladi.
`git log -S "RATE_LIMIT" --oneline` :: `RATE_LIMIT` so‘zi qo‘shilgan yoki o‘chirilgan commit’larni topadi.
`git log --oneline -- src/api.js` :: Faqat shu fayl o‘zgargan commit’lar.
`git show 9b21ca3` :: Bitta commit’ning izohi va hamma o‘zgarishi.
:::

Maqsad aybdorni topish emas, kod **nega** shunday yozilganini tushunish. Javob ko‘pincha commit izohida yoki pull request muhokamasida bo‘ladi.
:::

## Masofaviy repo

**Nima bu.** Masofaviy repo — loyihaning GitHub’dagi nusxasi. Mahalliy va masofaviy nusxa o‘zi sinxronlanmaydi: siz `push` bilan yuborasiz, `fetch` yoki `pull` bilan olasiz. `origin` — masofaviy nusxaning odatdagi nomi.

```bash
git clone git@github.com:jamoa/taskflow.git
git fetch                     # yangiliklarni olib keladi, ishingizga tegmaydi
git pull                      # fetch + merge (yoki rebase, sozlamaga qarab)
git push -u origin feature/login
git remote -v
```

::: izoh
`git clone …` :: GitHub’dagi loyihani butun tarixi bilan kompyuteringizga yuklab oladi. Bir marta qilinadi.
`git fetch` :: Yangi commit’larni yuklaydi, lekin fayllaringizga tegmaydi.
`git pull` :: `fetch` qiladi va kelgan ishni darhol sizning branch’ingizga qo‘shadi.
`git push -u origin feature/login` :: Branch’ingizni GitHub’ga yuboradi. `-u` — keyingi safar oddiy `git push` yozish yetadi.
`git remote -v` :: Loyiha qaysi manzilga ulanganini ko‘rsatadi.
:::

**`origin/main` nima.** GitHub’dagi `main` ning siz **oxirgi marta olgan** holati. U o‘zi yangilanmaydi, faqat `git fetch` yangilaydi. Ehtiyotkor tartib: `git fetch` → `git log main..origin/main` (kelgan yangi commit’larni ko‘rish) → keyin birlashtirish.

**Push rad etilsa:** `! [rejected] main -> main (fetch first)`. Bu GitHub’da sizda yo‘q commit borligini bildiradi: hamkasbingiz oldinroq yuborgan. Yechim: `git pull`, konflikt bo‘lsa hal qilish, keyin yana `git push`. `--force` bilan majburlasangiz, hamkasbingizning ishi o‘chib ketadi.

**GitHub’ga kirish.** `push` uchun oddiy parol ishlamaydi. Ikki yo‘l bor: **SSH kalit** (`ssh-keygen` bilan yaratiladi, ochiq qismi GitHub → Settings → SSH keys ga qo‘yiladi) yoki `gh auth login` — brauzer orqali kirish.

## Jamoa bilan: GitHub Flow

**Nima bu.** GitHub Flow — jamoada ishlashning eng ko‘p ishlatiladigan tartibi: `main` ga hech kim to‘g‘ridan-to‘g‘ri yozmaydi. Har ish alohida branch’da qilinadi, hamkasb ko‘rib chiqadi, testlar o‘tadi va shundan keyin qo‘shiladi.

::: sim github-flow | Birinchi ssenariy — odatdagi yo‘l, ikkinchisi — himoya xatoni to‘xtatgan holat.
:::

```bash
git switch main && git pull
git switch -c feature/42-login
# … ish, bir nechta kichik commit …
git push -u origin HEAD
gh pr create --fill            # PR ochish (GitHub CLI)
```

::: izoh
`git switch main && git pull` :: `main` ga o‘tib, uning eng yangi holatini oladi. Yangi branch shu holatdan boshlansin.
`git switch -c feature/42-login` :: 42-vazifa uchun yangi branch ochadi.
`git push -u origin HEAD` :: Hozirgi branch’ni o‘z nomi bilan GitHub’ga yuboradi.
`gh pr create --fill` :: GitHub’ning terminal dasturi (`gh`) orqali pull request ochadi. `--fill` — sarlavha va tavsif commit izohlaridan olinsin.
:::

**Pull request (PR)** — “mana shu branch’dagi ishni `main` ga qo‘shaylik” degan taklif. Hamkasblar o‘zgargan qatorlarni ko‘radi va izoh yozadi. Yaxshi PR:

- kichik: 300–400 qatordan oshmaydi, kattasini hech kim diqqat bilan o‘qimaydi;
- tavsifida nima qilingani, nega va qanday tekshirish yozilgan; ko‘rinish o‘zgargan bo‘lsa, rasmi bor;
- avtomatik testlar (CI) o‘tgandan keyin hamkasbga yuboriladi.

**Hamkasb kodini ko‘rib chiqish (review).** Tartib: avval kod to‘g‘ri va xavfsizmi, keyin tushunarlimi. Bo‘sh joy va qator uzunligi kabi mayda narsalarni dastur (linter) tekshirsin. Izohni savol qilib yozing: “Bu yerda bo‘sh ro‘yxat kelsa nima bo‘ladi?”

**`main` ni himoyalash.** GitHub’da **Settings → Rules → Rulesets** bo‘limida belgilang: to‘g‘ridan-to‘g‘ri push taqiqlansin, CI o‘tishi va kamida bitta tasdiq shart bo‘lsin, force push yopilsin.

::: sim git-jamoa | Hamkasbingiz siz bilan bir vaqtda push qiladi: rad etilgan push, konflikt va PR.
:::

## Yangiliklar (2026)

::: new Git 2.54–2.98 va 3.0 ga tayyorgarlik
- **`git history`** — commit’larni oson tahrirlash: `reword` — izohni o‘zgartirish, `split` — bitta commit’ni ikkiga bo‘lish, `drop` — o‘chirish, `fixup` va `squash` — birlashtirish. Hali sinov holatida.
- **Hook’lar sozlama faylida.** Hook — commit’dan oldin o‘zi ishga tushadigan buyruq, masalan kodni tekshirish. Endi uni sozlamaga yozish yetadi: `[hook "lint"] event = pre-commit, command = npm run lint`.
- **`git add --resolved`** — faqat konflikti hal qilingan fayllarni qo‘shadi. **`git branch --delete-merged`** — `main` ga qo‘shilib bo‘lgan branch’larni o‘chiradi.
- **`.git-blame-ignore-revs`** — bu faylga yozilgan commit’lar `git blame` da ko‘rinmaydi. Butun loyiha formatlangan commit “hamma qatorni shu odam yozgan” deb ko‘rsatib qo‘ymaydi.
- **Git 3.0** 2027-yil bahoriga rejalashtirilgan: yangi loyihalarda xavfsizroq xesh (SHA-256), tezroq saqlash usuli (`reftable`) va standart branch nomi `main` bo‘ladi. Mavjud loyihalar o‘zgarmaydi. SHA-256’ga o‘tishdan oldin GitHub uni qo‘llashini tekshiring.
:::

## Tipik xatolar

| Ekranda ko‘ringan holat | Nima bo‘lgan | Nima qilish kerak |
|---|---|---|
| `nothing to commit`, lekin fayl o‘zgargan | Fayl `.gitignore` da yozilgan yoki muharrirda saqlanmagan | `git check-ignore -v fayl` — qaysi qoida ushlab turganini ko‘rsatadi |
| `detached HEAD` | Branch’ga emas, aniq commit yoki tag’ga o‘tib qolgansiz | Ishni saqlash: `git switch -c nom`. Qaytish: `git switch main` |
| `refusing to merge unrelated histories` | Kompyuterda ham, GitHub’da ham alohida yangi repo yaratilgan | GitHub’da bo‘sh repo oching, keyin `git remote add` va `push` |
| Bitta qator tahrirlandi, butun fayl o‘zgargan ko‘rinadi | Qator oxirlari almashgan (Windows — CRLF, Linux — LF) | `.gitattributes` fayliga `* text=auto eol=lf` yozing |
| `file exceeds 100 MB` | Juda katta fayl commit qilingan | `git reset --soft HEAD~1`, faylni `.gitignore` ga yozing. Kerak bo‘lsa Git LFS — katta fayllar uchun alohida ombor |
| Commit noto‘g‘ri branch’ga yozildi | Boshqa branch’ga o‘tish esdan chiqqan | `git switch to‘g‘ri`, `git cherry-pick <xesh>`, keyin eski branch’da `reset` |

## Xavfsizlik

::: sec Sir tarixga tushib qolsa
**Kalit yoki parol GitHub’ga tushdimi — uni oshkor bo‘lgan deb hisoblang.** Keyingi commit’da o‘chirish yordam bermaydi: u tarixda qoladi. Ochiq repo’larni maxsus dasturlar doim kuzatadi va kalitni bir necha soniyada topadi. Shunday qiling:

1. Kalitni bergan xizmatda uni **darhol bekor qiling** va yangisini oling. Eng muhim qadam shu.
2. Xizmatning ish yozuvlaridan kalitni begona odam ishlatgan-ishlatmaganini tekshiring.
3. Kerak bo‘lsa, faylni tarixdan butunlay o‘chiring: `git filter-repo --path .env --invert-paths`. Bu hamma commit’ni qayta yaratadi, shuning uchun avval jamoa bilan kelishing.

**Oldini olish:** `.env` `.gitignore` da tursin, o‘rniga qiymatsiz `.env.example` ni saqlang. GitHub’da **secret scanning** (kalit qidirish) va **push protection** (kalit bor push’ni to‘xtatish) ni yoqing.

- **Commit muallifiga ko‘r-ko‘rona ishonmang.** `user.email` ga istalgan manzilni yozish mumkin. Muallifni isbotlash uchun commit SSH kalit bilan imzolanadi: `git config gpg.format ssh`, `commit.gpgsign true`.
- **Begona loyihada `npm install` ham xavfli bo‘lishi mumkin:** kutubxona o‘rnatilayotganda o‘z skriptini ishga tushira oladi (`postinstall`). Notanish loyihani alohida konteynerda oching.
:::

## Muqobillar

| Vosita | Qisqacha |
|---|---|
| **Git** | Amalda standart: loyihalarning 90 % dan ko‘pi |
| **Jujutsu (`jj`)** | Git tarixi ustida ishlaydi, lekin index yo‘q: har o‘zgarish o‘zi saqlanadi, bitta `undo` buyrug‘i bilan qaytariladi |
| **Mercurial, SVN** | Eski loyihalarda uchraydi |
| **Tugmali dasturlar** | VS Code, GitHub Desktop, Fork, `lazygit`. O‘zgarishni ko‘rish va konfliktda qulay, lekin tugma ortidagi buyruqni bilish baribir kerak |

**Sayt tanlash.** GitHub — eng ko‘p odam va loyiha shu yerda. GitLab — o‘z serveringizga bepul o‘rnatish mumkin. Forgejo va Gitea — juda yengil, kichik serverga ham sig‘adi.

## Mashqlar

Har mashq tayyor repo bilan boshlanadi. Buyruqlarni yozing, testlar tarix grafini va fayllarni tekshiradi.

:::: ex oson | Ikki mavzu — ikki commit
Repo’da ikkita bir-biriga aloqasiz o‘zgarish turibdi: `login.js` dagi tuzatish va `README.md` dagi matn. Ularni **ikkita alohida** commit qiling: avval `login.js`, keyin `README.md`. Xabarlar mazmunli bo‘lsin (kamida 10 belgi).
::: ans
```bash
git status -s
git add login.js
git commit -m "Bo‘sh parol bilan kirish yopildi"
git add README.md
git commit -m "README: o‘rnatish bo‘limi qo‘shildi"
git log --oneline
```
`git commit -am` hammasini bittaga qo‘shib yuborardi.
:::
::::

:::: ex oson | .env tarixga tushibdi
`.env` commit qilingan. Uni Git kuzatmaydigan qiling: fayl diskda **qolsin**, `.gitignore` ga qo‘shilsin va o‘zgarish commit qilinsin.
::: ans
```bash
echo '.env' >> .gitignore
git rm --cached .env
git add .gitignore
git commit -m ".env kuzatuvdan chiqarildi"
git ls-files
```
Kalit **eski commit’da qoldi**: haqiqiy loyihada birinchi ish — uni bekor qilib, yangisini chiqarish.
:::
::::

:::: ex oson | Funksiyani qo‘shish
`feature/search` branch’i tayyor. Uni `main` ga birlashtiring (merge commit bilan, `--no-ff`) va branch’ni o‘chiring.
::: ans
```bash
git switch main
git merge --no-ff feature/search -m "Qidiruv qo‘shildi"
git branch -d feature/search
git log --oneline --graph
```
`-d` faqat birlashtirilgan branch’ni o‘chiradi. `-D` tekshirmasdan o‘chiradi.
:::
::::

:::: ex o‘rta | Konfliktni hal qilish
`feature/limit` ni `main` ga qo‘shing. `config.js` da konflikt chiqadi: `LIMIT` `main` dagidek **50** bo‘lsin, `TIMEOUT` esa branch’dagidek **3000**. Konflikt belgilari qolmasin, merge tugallansin.
::: ans
```bash
git merge feature/limit
cat config.js
cat > config.js <<'EOF'
export const LIMIT = 50
export const TIMEOUT = 3000
EOF
git add config.js
git commit -m "feature/limit qo‘shildi"
git log --oneline --graph
```
Muharrirda qo‘lda tahrirlash bilan bir xil. Muhimi — natija ikkala tomonning **niyatini** saqlashi.
:::
::::

:::: ex o‘rta | Tarixni to‘g‘ri chiziqqa keltirish
Siz `feature/export` dasiz, bu orada `main` oldinga ketgan. Branch’ni `main` ustiga rebase qiling, keyin `main` ga fast-forward bilan qo‘shing. Tarixda merge commit bo‘lmasin.
::: ans
```bash
git switch feature/export
git rebase main
git switch main
git merge --ff-only feature/export
git log --oneline --graph
```
`--ff-only` fast-forward imkoni bo‘lmasa xato beradi — kutilmagan merge commit chiqmaydi.
:::
::::

:::: ex o‘rta | Push qilingan xato
`main` dagi “Narx hisobi o‘zgartirildi” commit’i xato, lekin u allaqachon push qilingan va undan keyin yana ikkita commit bor. Uni hamkasblarga xalaqit bermay bekor qiling va push qiling.
::: ans
```bash
git log --oneline
git revert --no-edit $(git log --format=%h --grep="Narx hisobi")
git push
```
`reset` tarixni qayta yozardi: hamkasblarda eski commit’lar qolib, keyingi push’da ular qaytib kelardi.
:::
::::

:::: ex o‘rta | Yo‘qolgan ish
Kimdir `git reset --hard HEAD~2` qilibdi va oxirgi ikki commit g‘oyib bo‘ldi. Ularni `qutqar` nomli branch’ga tiklang. `main` hozirgi joyida qolsin.
::: ans
```bash
git reflog
git branch qutqar HEAD@{1}
git log --oneline --all --graph
```
`HEAD@{1}` — HEAD’ning bitta oldingi holati, ya’ni `reset` dan avvalgi. Reflog faqat sizning kompyuteringizda va yozuvlar standart bo‘yicha 30–90 kun saqlanadi.
:::
::::

:::: ex qiyin | Beshta “wip” o‘rniga bitta commit
`feature/chat` da beshta mayda commit bor (“wip”, “tuzatish”, …). `main` ga ularni **bitta** commit qilib qo‘shing: xabari `Chat moduli qo‘shildi`. `main` da merge commit bo‘lmasin, hamma fayl joyida bo‘lsin.
::: ans
```bash
git switch main
git merge --squash feature/chat
git commit -m "Chat moduli qo‘shildi"
git log --oneline
```
GitHub’dagi **Squash and merge** tugmasi aynan shuni qiladi. Muqobili: branch’da `git reset --soft main && git commit`.
:::
::::

:::: ex qiyin | Rad etilgan push
Siz commit qildingiz, lekin `git push` rad etildi: hamkasbingiz oldinroq push qilgan. Uning ishini saqlab, o‘zingiznikini ustiga qo‘yib yuboring. `--force` ishlatmang, tarix to‘g‘ri chiziq bo‘lsin.
::: ans
```bash
git push
git pull --rebase
git push
git log --oneline --graph --all
```
`pull --rebase` = `fetch` + sizning commit’laringizni `origin/main` ustiga ko‘chirish. Konflikt bo‘lsa: tuzatish, `git add`, `git rebase --continue`.
:::
::::

::: q
1. Git’dagi to‘rt joy qaysilar va `add`, `commit`, `push`, `fetch` ular orasida nima qiladi?
   = Ish papkasi, index (staging), mahalliy repo, masofaviy repo. `add` — ish papkasidan index’ga, `commit` — index’dan mahalliy repo’ga, `push` — masofaga, `fetch` — masofadan mahalliy repo’ga (ish papkasiga tegmaydi).
2. Branch nima? Nega uni ochish tez va “bepul”?
   = Branch — bitta commit xeshi yozilgan ko‘rsatkich fayl. Ochganda loyiha nusxalanmaydi, faqat yangi ko‘rsatkich paydo bo‘ladi. Commit qilsangiz, joriy branch ko‘rsatkichi yangi commit’ga suriladi.
3. Merge va rebase farqi nima? Rebase qachon mumkin emas?
   = Merge ikki tarixni ikki otali commit bilan birlashtiradi va hech narsani o‘zgartirmaydi. Rebase commit’laringizni yangi asos ustida **qaytadan yaratadi** — tarix to‘g‘ri chiziq bo‘ladi, xeshlar o‘zgaradi. Boshqalar ishlatayotgan branch’ni rebase qilib bo‘lmaydi: ularda eski commit’lar qoladi. [Simulyatsiya](#lab-git-branch)
4. `git reset --soft`, `--mixed` va `--hard` farqi nima?
   = Uchalasi ham branch ko‘rsatkichini suradi. `--soft` shu bilan to‘xtaydi (o‘zgarishlar index’da). `--mixed` index’ni ham tozalaydi (o‘zgarishlar faqat fayllarda). `--hard` fayllarni ham qaytaradi: commit qilinmagan ish yo‘qoladi.
5. Push qilingan xato commit’ni qanday bekor qilasiz va nega `reset` emas?
   = `git revert <xesh>`: teskari o‘zgarishli yangi commit qo‘shadi, tarix saqlanadi va hamma oddiy `pull` bilan oladi. `reset` + force push tarixni qayta yozadi: hamkasblarda eski commit’lar qoladi va keyin qaytib keladi.
6. `reset --hard` dan keyin commit’ni qaytarib bo‘ladimi?
   = Ha, commit qilingan bo‘lsa. `git reflog` HEAD’ning hamma harakatini ko‘rsatadi: kerakli xeshni topib, `git branch qutqar <xesh>` yoki `git reset --hard <xesh>`. **Commit qilinmagan** o‘zgarishlar esa tiklanmaydi.
7. Konflikt nega chiqadi va uni qanday hal qilasiz?
   = Ikki tomon bir xil qatorlarni har xil o‘zgartirsa. `git status` bilan fayllarni toping, ikkala niyatni saqlaydigan to‘g‘ri variantni yozing, belgilarni o‘chiring, testni ishga tushiring, `git add`, `git merge --continue`. Voz kechish — `git merge --abort`.
8. `git fetch` va `git pull` farqi nima?
   = `fetch` masofadagi commit’larni yuklab, `origin/…` ko‘rsatkichlarini yangilaydi, sizning branch’ingizga tegmaydi. `pull` = `fetch` + darhol merge (yoki `pull.rebase` yoqilgan bo‘lsa rebase).
9. API kaliti ochiq repo’ga push qilindi. Birinchi navbatda nima qilasiz?
   = Kalitni **bekor qilib**, yangisini chiqarasiz. Tarixni tozalash ikkinchi darajali: botlar kalitni soniyalar ichida topadi, fork va keshlarda ham qoladi. Keyin jurnalni tekshirish, `.env` ni `.gitignore` ga qo‘yish, push protection yoqish.
10. `--force` va `--force-with-lease` farqi nima?
   = `--force` masofadagi tarixni so‘zsiz sizniki bilan almashtiradi: hamkasb push qilgan bo‘lsa, ishi yo‘qoladi. `--force-with-lease` avval masofadagi branch siz oxirgi ko‘rgan holatdami — shuni tekshiradi, boshqacha bo‘lsa to‘xtaydi.
11. Yaxshi pull request qanday bo‘ladi?
   = Bitta mavzu, 300–400 qatordan kam, tavsifida nima, nega va qanday tekshirish yozilgan, CI yashil, UI bo‘lsa skrinshot bor. Kichik PR tezroq va chuqurroq tekshiriladi, xato bo‘lsa qaytarish oson.
:::

::: src
- [Pro Git (bepul kitob)](https://git-scm.com/book/en/v2)
- [Git reference](https://git-scm.com/docs)
- [What’s new in Git 2.98](https://about.gitlab.com/blog/whats-new-in-git-2-98-0/)
- [Highlights from Git 2.54](https://blog.github.com/open-source/git/highlights-from-git-2-54/)
- [Highlights from Git 2.56](https://blog.github.com/open-source/git/highlights-from-git-2-56/)
- [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow)
- [GitHub: removing sensitive data](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
- [Oh Shit, Git!?!](https://ohshitgit.com/)
:::
