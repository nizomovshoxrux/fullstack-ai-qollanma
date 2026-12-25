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
lead: Git — loyihaning vaqt mashinasi: istalgan paytga qaytasiz, bir vaqtda bir nechta yo‘nalishda ishlaysiz va hamkasbingiz bilan bitta faylni bir-biringizga xalaqit bermay o‘zgartirasiz. Ko‘pchilik beshta buyruqni yodlab oladi va bir narsa noto‘g‘ri ketganda papkani o‘chirib qayta yuklaydi. Bu bob Git’ni **ichidan** tushuntiradi: shundan keyin yodlash shart bo‘lmaydi.
---

## Git nima qiladi

**Vazifasi.** Loyihaning har holatini saqlash, o‘zgarishlarni solishtirish va bir necha odamning ishini birlashtirish.

- **Git** — kompyuteringizda ishlaydigan dastur. Internet shart emas, butun tarix `.git` papkasida.
- **GitHub**, GitLab, Bitbucket — Git tarixini saqlaydigan va uning ustiga pull request, review, CI qo‘shadigan **xizmat**.

Birinchi sozlash — bir marta, har commit’ga muallif shu yerdan yoziladi:

```bash
git config --global user.name "Aziz Karimov"
git config --global user.email "aziz@app.uz"
git config --global init.defaultBranch main
git config --global pull.rebase true          # pull’da keraksiz merge commit chiqmasin
git config --global push.autoSetupRemote true # yangi branch’da -u yozish shart emas
```

::: sim git-joylar | “Oldinga” va “Orqaga”: har buyruq o‘zgarishni bir joydan ikkinchisiga o‘tkazadi.
:::

Git buyruqlarining deyarli hammasi shu to‘rt joy orasidagi ko‘chirish. Chalkashsangiz, bitta savol yordam beradi: “O‘zgarishim **hozir qaysi joyda** va uni **qayerga** o‘tkazmoqchiman?”

::: sim git-asos | Birinchi commit’dan `.gitignore` gacha: fayllar uch joy orasida ko‘chishini ko‘ring.
:::

## Kundalik aylana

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

**`git add .` haqida.** Qulay, lekin nimani qo‘shayotganingizni ko‘rmay qolasiz: `.env`, katta video, vaqtinchalik fayl shu yo‘l bilan tarixga tushadi. Commit’dan oldin `git diff --staged` ni bir ko‘rib chiqing.
:::

**Index (staging) nega kerak?** Bir soatlik ishda ikki mavzu aralashgan bo‘ladi: xatoni tuzatdingiz va yo‘l-yo‘lakay nomlarni o‘zgartirdingiz. Index ularni **ikkita alohida commit** qilishga imkon beradi — keyin bittasini qaytarish oson.

### Yaxshi commit

| Qoida | Yomon | Yaxshi |
|---|---|---|
| Bitta commit — bitta mavzu | “Har xil o‘zgarishlar” | “Vazifa sanasi noto‘g‘ri zonada chiqishi tuzatildi” |
| Xabar **nega** ekanini aytadi | “fix” | “Safari’da forma ikki marta yuborilardi: tugma bloklandi” |
| Loyiha har commit’da ishlaydi | “Yarmi bo‘ldi” | Yarim ish — branch’da, birlashtirishda squash |

Ko‘p jamoalar [Conventional Commits](https://www.conventionalcommits.org) formatidan foydalanadi: `feat: …`, `fix: …`, `docs: …`, `refactor: …`. Foydasi — CHANGELOG va versiya raqami avtomatik chiqadi.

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

`.gitignore` faqat **hali kuzatilmayotgan** fayllarga ta’sir qiladi. Fayl allaqachon commit qilingan bo‘lsa, uni ro‘yxatdan chiqarish kerak: `git rm --cached .env` — fayl diskda qoladi, Git esa kuzatmay qo‘yadi.

## Ichida nima bor

**Vazifasi.** Commit — o‘zgarishlar ro‘yxati emas, loyihaning **to‘liq surati** (snapshot) va ota commit’ga ishora.

::: sim git-obyektlar | Branch’dan faylgacha: beshta qadam. Oxirgisida o‘zgarmagan fayl nima bo‘lishini ko‘ring.
:::

Bundan uchta muhim xulosa chiqadi:

1. **Branch — shunchaki ko‘rsatkich.** `main` — ichida bitta commit xeshi yozilgan fayl. Branch ochish — bir zumlik ish, loyiha nusxalanmaydi.
2. **HEAD — “siz shu yerdasiz”.** Odatda branch’ga ishora qiladi. To‘g‘ridan-to‘g‘ri commit’ga ishora qilsa — bu **detached HEAD**: yangi commit’lar hech bir branch’ga tegishli bo‘lmaydi. Chiqish: `git switch -c yangi-branch`.
3. **Commit o‘zgarmaydi.** Xesh mazmun, muallif, vaqt va otadan hisoblanadi. “O‘zgartirish” (`--amend`, `rebase`) aslida **yangi** commit yaratadi, eskisi reflog’da bir necha hafta turadi. Shuning uchun Git’da commit qilingan ishni yo‘qotish juda qiyin.

```bash
git cat-file -p HEAD          # commit ichini ko‘rish
git cat-file -p HEAD^{tree}   # papka tarkibi
cat .git/HEAD                 # ref: refs/heads/main
```

## Branch va birlashtirish

**Vazifasi.** Bir nechta ishni parallel yuritish: `main` ishlab turaveradi, yangi funksiya alohida o‘sadi.

```bash
git switch -c feature/login    # yaratish va o‘tish
git switch main                # qaytish
git merge feature/login        # joriy branch’ga qo‘shish
git branch -d feature/login    # birlashtirilganini o‘chirish
```

Eski darsliklarda `git checkout` uchraydi: u ham branch almashtiradi, ham fayl tiklaydi. 2019-yildan beri bu ikki ish ajratilgan: `git switch` va `git restore`.

::: sim git-birlashtirish | Bir xil ikki commit, to‘rt xil tarix. Har usulni alohida o‘ynating.
:::

| Usul | Natija | Qachon |
|---|---|---|
| **Fast-forward** | Ko‘rsatkich oldinga suriladi | `main` da yangi commit bo‘lmasa, o‘zi shunday bo‘ladi |
| **Merge commit** | Ikki otali commit, tarix aynan qanday bo‘lgan bo‘lsa | Uzun yashagan branch, umumiy ish |
| **Rebase** | Commit’laringiz `main` ustiga **qayta yoziladi**, tarix to‘g‘ri chiziq | O‘z branch’ingizni yangilash, push’dan oldin |
| **Squash merge** | Branch’dagi hamma commit bittaga aylanadi | PR’larni birlashtirish — ko‘p jamoalarning standarti |

::: warn Rebase’ning yagona qoidasi
Boshqalar foydalanayotgan branch’ni rebase qilmang. Rebase commit’larni yangi xesh bilan qayta yaratadi, hamkasbingizda esa eskilari qoladi va tarix ikkilanadi. O‘z branch’ingiz — bemalol; keyin `git push --force-with-lease` (u boshqa odam push qilgan bo‘lsa, to‘xtaydi; oddiy `--force` to‘xtamaydi).
:::

### Konflikt

Ikki branch **bir xil qatorlarni** har xil o‘zgartirsa, Git tanlay olmaydi va sizdan so‘raydi:

```text
<<<<<<< HEAD
const LIMIT = 50
=======
const LIMIT = 100
>>>>>>> feature/limit
```

Yuqorisi — siz turgan branch, pastkisi — qo‘shilayotgani. Ish tartibi:

1. `git status` — qaysi fayllar konfliktda.
2. Faylni ochib, **to‘g‘ri** holatini yozing (ba’zan ikkalasi ham kerak), uchala belgi qatorini o‘chiring.
3. Testlarni ishga tushiring.
4. `git add fayl`, keyin `git merge --continue` (rebase’da — `git rebase --continue`).

Adashsangiz — `git merge --abort`: hammasi merge’dan oldingi holatga qaytadi.

`git config --global merge.conflictStyle zdiff3` sozlamasi o‘rtaga **ota** variantni ham qo‘shadi: kim nimani o‘zgartirganini ko‘rib turasiz, qaror ancha osonlashadi.

::: sim git-branch | Branch, fast-forward, merge, konflikt va rebase: graf har buyruqda qayta chiziladi.
:::

## Xatoni qaytarish

Git’da “undo” tugmasi bitta emas, chunki savol ham bitta emas. Avval jadvaldan o‘z holatingizni toping:

| Holat | Buyruq | Xavfi |
|---|---|---|
| Fayldagi commit qilinmagan o‘zgarishni bekor qilish | `git restore app.js` | O‘zgarish **butunlay** yo‘qoladi |
| Index’dan chiqarish, o‘zgarish qolsin | `git restore --staged app.js` | Xavfsiz |
| Oxirgi commit xabarini yoki tarkibini tuzatish | `git commit --amend` | Push qilingan bo‘lsa — `--force-with-lease` kerak |
| Oxirgi commit’ni bekor qilish, o‘zgarishlar qolsin | `git reset --soft HEAD~1` | Xavfsiz (push qilinmagan bo‘lsa) |
| Oxirgi commit va o‘zgarishlarni tashlash | `git reset --hard HEAD~1` | Commit qilinmagan ish yo‘qoladi |
| **Push qilingan** commit’ni bekor qilish | `git revert <xesh>` | Xavfsiz: teskari commit qo‘shiladi |
| “Yo‘qolgan” commit’ni topish | `git reflog`, keyin `git branch qutqar <xesh>` | Xavfsiz |
| Ishni vaqtincha chetga olish | `git stash` · `git stash pop` | Stash’larni unutib qo‘ymang |

`reset` uch darajali: `--soft` faqat branch ko‘rsatkichini suradi, `--mixed` (standart) index’ni ham, `--hard` ish papkasini ham qaytaradi.

**Qoida.** Hali push qilinmagan bo‘lsa — `reset` yoki `amend`. Push qilingan bo‘lsa — `revert`.

::: sim git-qaytarish | Sakkiz falokat va ularning yechimi. `reset --hard` dan keyin commit’ni reflog orqali qaytaring.
:::

::: api git bisect start · bad · good ¦ xatoni kiritgan commit’ni topish
Oldin ishlagan, endi ishlamaydi, oradan 200 ta commit o‘tgan. `bisect` ikkilik qidiruv qiladi: 200 ta commit uchun 8 ta tekshiruv yetadi.

```bash
git bisect start
git bisect bad                 # hozir buzuq
git bisect good v1.4.0         # shu versiyada ishlagan
git bisect run npm test        # qolganini o‘zi topadi
git bisect reset
```
:::

::: api git blame · git log -S ¦ kod tarixini o‘qish
```bash
git blame -L 40,60 src/api.js        # har qatorni kim, qaysi commit’da yozgan
git log -S "RATE_LIMIT" --oneline    # shu matn qachon paydo bo‘lgan yoki yo‘qolgan
git log --oneline -- src/api.js      # bitta faylning tarixi
git show 9b21ca3                     # commit’ning o‘zi
```

Maqsad — aybdorni topish emas, **nega** shunday yozilganini tushunish: commit xabari va PR shu yerda javob beradi.
:::

## Masofaviy repo

**Vazifasi.** Tarixni hamkasblar va server bilan almashish. `origin` — masofaviy repo’ning odatiy nomi.

```bash
git clone git@github.com:jamoa/taskflow.git
git fetch                     # yangiliklarni olib keladi, ishingizga tegmaydi
git pull                      # fetch + merge (yoki rebase, sozlamaga qarab)
git push -u origin feature/login
git remote -v
```

`origin/main` — masofaviy branch’ning **siz oxirgi marta ko‘rgan** holati. `git fetch` uni yangilaydi, xolos. Shuning uchun xavfsiz tartib: `git fetch`, `git log main..origin/main` (nima yangi), keyin birlashtirish.

`! [rejected] main -> main (fetch first)` — masofada sizda yo‘q commit bor. Yechim: `git pull` (yoki `git pull --rebase`), konflikt bo‘lsa hal qilish, qayta `git push`. `--force` bilan “hal qilish” hamkasbingizning ishini o‘chiradi.

**Kirish.** GitHub parol bilan push’ni 2021-yildan beri qabul qilmaydi. Ikki yo‘l: **SSH kalit** (`ssh-keygen`, ochiq qismini GitHub → Settings → SSH keys) yoki `gh auth login` — brauzer orqali kirish va token.

## Jamoa bilan: GitHub Flow

::: sim github-flow | Odatdagi yo‘l va himoya ishlagan holat.
:::

```bash
git switch main && git pull
git switch -c feature/42-login
# … ish, bir nechta kichik commit …
git push -u origin HEAD
gh pr create --fill            # PR ochish (GitHub CLI)
```

**Pull request** — “mana shu branch’ni qo‘shaylik” degan taklif. Yaxshi PR:

- kichik: 300–400 qatordan oshmaydi. Kattasini hech kim diqqat bilan o‘qimaydi;
- tavsifida **nima**, **nega** va **qanday tekshirish** bor; UI o‘zgargan bo‘lsa skrinshot;
- CI yashil bo‘lgandan keyin review so‘raydi.

**Review** qilayotganda: avval to‘g‘rimi va xavfsizmi, keyin tushunarlimi, oxirida uslub (uslubni linter tekshirsin). Savol shaklida yozing: “Bu yerda bo‘sh ro‘yxat kelsa nima bo‘ladi?”

`main` ni himoyalash — GitHub’da **Settings → Rules → Rulesets**: to‘g‘ridan-to‘g‘ri push taqiqlansin, CI o‘tishi va kamida bitta ma’qullash shart bo‘lsin, force push yopilsin.

::: sim git-jamoa | Hamkasbingiz siz bilan bir vaqtda push qiladi: rad etilgan push, konflikt va PR.
:::

## Yangiliklar (2026)

::: new Git 2.54–2.98 va 3.0 ga tayyorgarlik
- **`git history`** — tarixni interaktiv rebase’siz tahrirlash: `reword` (xabarni o‘zgartirish), `split` (commit’ni bo‘lish), `fixup`, `drop`, `squash`. Hali eksperimental deb belgilangan.
- **Hook’lar sozlamada:** `[hook "lint"] event = pre-commit, command = npm run lint` — `.git/hooks` ga fayl ko‘chirish shart emas.
- **`git add --resolved`** faqat konflikti hal qilingan fayllarni qo‘shadi, **`git branch --delete-merged`** birlashtirilgan branch’larni tozalaydi.
- **`.git-blame-ignore-revs`** avtomatik o‘qiladi: ommaviy formatlash commit’lari `blame` ni buzmaydi.
- **Git 3.0** 2027-yil bahoriga rejalashtirilgan: yangi repo’larda SHA-256 xesh, `reftable` ombori va standart branch — `main`. Mavjud repo’lar o‘zgarmaydi. GitHub’ning SHA-256 repo’larni qo‘llashini tekshirmasdan o‘tmang.
:::

## Tipik xatolar

| Belgi | Sabab | Yechim |
|---|---|---|
| `nothing to commit`, lekin fayl o‘zgargan | Fayl `.gitignore` da yoki saqlanmagan | `git status --ignored`, `git check-ignore -v fayl` |
| `detached HEAD` | Commit yoki tag’ga `checkout` qilingan | `git switch -c nom` yoki `git switch main` |
| `fatal: refusing to merge unrelated histories` | Mahalliy va GitHub’dagi repo alohida `init` qilingan | Bo‘sh repo ochib, `git remote add` + `push` |
| Butun fayl o‘zgargan deb ko‘rinadi | Qator oxirlari (CRLF/LF) | `.gitattributes`: `* text=auto eol=lf` |
| Push juda sekin yoki `file exceeds 100 MB` | Katta fayl commit qilingan | `git reset --soft`, fayl — `.gitignore` ga; kerak bo‘lsa Git LFS |
| Commit noto‘g‘ri branch’da | `switch` esdan chiqqan | `git switch to‘g‘ri`, `git cherry-pick <xesh>`, eski branch’da `reset` |

## Xavfsizlik

::: sec Sir tarixga tushib qolsa
**Kalit yoki parol commit qilindimi — u oshkor bo‘ldi.** Keyingi commit’da o‘chirish yordam bermaydi: tarixda qoladi, ochiq repo’larni botlar bir necha soniyada topadi. Tartib:

1. Kalitni **darhol bekor qiling** va yangisini chiqaring. Bu yagona majburiy qadam.
2. Xizmat jurnalidan kalit ishlatilgan-ishlatilmaganini tekshiring.
3. Kerak bo‘lsa tarixni tozalang: `git filter-repo --path .env --invert-paths`, keyin jamoa bilan kelishib force push.

Oldini olish: `.env` — `.gitignore` da, namunasi — `.env.example`; GitHub’da **secret scanning** va **push protection** yoqilgan; `gitleaks` pre-commit yoki CI’da.

- **Commit muallifiga ishonmang:** `user.email` ga istalgan narsa yoziladi. Isbot kerak bo‘lsa — SSH kalit bilan imzolangan commit (`git config gpg.format ssh`, `commit.gpgsign true`).
- **Begona repo’dagi kod** `npm install` paytida bajarilishi mumkin (`postinstall`). Notanish loyihani konteynerda oching.
:::

## Muqobillar

| Vosita | Holati |
|---|---|
| **Git** | De-fakto standart, 90 % dan ortiq loyihalar |
| **Jujutsu (`jj`)** | Git ombori ustida ishlaydi: index yo‘q, har o‘zgarish avtomatik commit, `undo` bitta buyruq. Git’ni bilsangiz, bir kunda o‘rganasiz |
| **Mercurial, SVN** | Eski loyihalar |
| **Grafik klientlar** | VS Code, GitHub Desktop, Fork, `lazygit`. Diff va konfliktda qulay; nima bosayotganingizni bilish uchun buyruqlarini baribir bilish kerak |

Xizmat tanlash: **GitHub** — eng katta ekotizim; **GitLab** — o‘z serveringizga bepul o‘rnatiladi, CI ichida; **Forgejo/Gitea** — yengil, bitta binar.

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
