---
num: 0
title: 0-tom haqida: poydevor
short: Kirish
en: Foundations — how this volume works
zone: blue
zonename: Kirish
roadmap: Boshlashdan oldin
time: 30 daqiqa
versions: Git 2.98 · Node.js 26 LTS · Ubuntu 26.04 · HTTP/3 · Baseline 2026
lead: Qolgan tomlar ba’zi narsalarni “bilasiz” deb hisoblaydi — terminalda papkadan papkaga o‘tishni, commit nimaligini, port nima ekanini, `flex` va `grid` ni. Aynan shu joyda ko‘pchilik qoqiladi va javobni boshqa saytlardan qidirib ketadi. Bu tom o‘sha bo‘shliqni to‘ldiradi. Terminal ham, Git ham shu sahifaning o‘zida ishlaydi — hech narsa o‘rnatmasdan boshlaysiz.
---

::: oddiy laptop / Kompyuter / buyruq yozasiz | hujjat / Fayllar / ish saqlanadi | router / Tarmoq / yo‘l topadi | server / Server / saytni ko‘rsatadi
Uy qurishdan oldin poydevor quyiladi. Uni hech kim ko‘rmaydi, lekin u qiyshiq bo‘lsa, devor ham qiyshiq chiqadi. Dasturlashda poydevor — terminal, Git, tarmoq, HTML va CSS. Ularni chetlab o‘tgan odam keyin har kuni “nega ishlamayapti?” deb qidiradi.
- Qaysi bobdan boshlashni o‘zingiz tanlaysiz
- Kompyuteringizni ishga tayyorlaysiz
- Har bobni qanday o‘qish kerakligini bilasiz
:::

## Bu tom kimga kerak

Uch xil o‘quvchi bor, har biri uchun yo‘l boshqa:

| Siz | Tavsiya |
|---|---|
| Dasturlashni endi boshlayapsiz | Hamma bobni ketma-ket o‘qing, topshiriqlarni bajaring. 3–4 hafta, kuniga bir-ikki soat |
| JavaScript yozasiz, lekin terminal, Git yoki tarmoq “ko‘p savolli” | Pastdagi tekshiruvdan o‘ting, faqat yiqilgan boblarni o‘qing |
| Tajribali dasturchi | Boblarning oxiridagi nazorat savollariga javob bering. Hammasini bilsangiz — [1-tomga](#tom-1) |

### Besh daqiqalik tekshiruv

Har savolga ovoz chiqarib javob bering. Ikkilansangiz — o‘sha bob sizga kerak.

| Savol | Bob |
|---|---|
| Log faylidan eng ko‘p uchragan 3 ta IP’ni bitta qatorli buyruq bilan qanday topasiz? | [1 · Terminal](#t0-bob-1) |
| `git reset --hard` dan keyin yo‘qolgan commit’ni qanday qaytarasiz? | [2 · Git](#t0-bob-2) |
| `ECONNREFUSED` va `ETIMEDOUT` nimasi bilan farq qiladi? | [3 · Tarmoq](#t0-bob-3) |
| Nega `0.1 + 0.2 !== 0.3` va pulni qanday saqlaysiz? | [4 · Baytlar](#t0-bob-4) |
| `<div onclick>` o‘rniga `<button>` ishlatish nimani beradi? | [5 · HTML](#t0-bob-5) |
| Uzun matn flex elementini nega “yorib” yuboradi? | [6 · CSS](#t0-bob-6) |
| `array.includes` ni sikl ichida chaqirish qachon muammo bo‘ladi? | [7 · Algoritmlar](#t0-bob-7) |

::: sim poydevor-xarita | Kartochkani bosing: bu bilim keyingi tomlarda qayerda kerak bo‘lishi orqasida yozilgan.
:::

## Qanday o‘rganamiz: ko‘r, qil, eslab qol

Butun qo‘llanma bitta aylanaga qurilgan. Undan tashqariga chiqish shart emas:

1. **Ko‘r.** Bob matni va interaktiv simulyatsiya. Simulyatsiyada tugmalarni bosing, sozlamani o‘zgartiring, **buzib ko‘ring**: tushunish aynan shu yerda paydo bo‘ladi. Kod misolida **▶ Sinab ko‘rish** tugmasi bo‘lsa, uni bosib, kodni shu yerning o‘zida o‘zgartirib ishga tushirasiz.
2. **Qil.** Mashqlarning hammasi shu yerda tekshiriladi. Ikki turi bor: **Kod** — siz yozasiz, testlar tekshiradi (terminal va Git virtual kompyuterda, HTML va CSS brauzer oynasida, JavaScript, SQL va boshqalar sandbox’da ishlaydi); **Savollar** — variantni tanlaysiz, qadamlarni tartiblaysiz yoki xato qatorni topasiz, har javobga izoh chiqadi.
3. **Eslab qol.** Bob oxiridagi nazorat savollari [Takrorlash](#takror) bo‘limiga tushadi va 1, 3, 7, 16 kundan keyin qaytadi.

Notanish so‘z uchrasa ham chiqib ketmang: tagiga nuqta chizilgan atamani bosing — izohi va qaysi bobda tushuntirilgani shu yerning o‘zida chiqadi. Hamma atamalar — [Lug‘at](#lugat) sahifasida, hamma simulyatsiyalar — [Laboratoriyada](#lab).

### Simulyatsiya oynasidagi tugmalar

| Tugma | Nima qiladi |
|---|---|
| **O‘ynatish**, **To‘xtatish** | Simulyatsiya oxirigacha o‘zi yuradi. To‘xtatsangiz, harakat turgan joyida qotadi, **Davom etish** esa aynan o‘sha joydan davom ettiradi |
| **Keyingi** | Navbatdagi qadamga o‘tadi, o‘ynash to‘xtamaydi. Tugma tagidagi chiziq to‘lganda keyingi qadam o‘zi boshlanadi |
| Qadamlar yo‘lagi | Sahna tagidagi chiziqlardan birini bossangiz, o‘sha qadam boshidan ko‘rsatiladi |
| **O‘ylab ko‘ring** | Ba’zi qadamlarda savol ochiladi. Javob bersangiz, izohi chiqadi; **Javobsiz davom etish** bilan o‘tkazib ham yuborsa bo‘ladi |
| **1×** | Tezlik. 0,5× tanlansa, hammasi ikki barobar sekin yuradi |
| **3D**, **2D**, **Sxema** | Bitta jarayonning uch ko‘rinishi. **3D** — haqiqiy qurilmalar. **2D** — yassi chizma: kim kimga ulangani aniq ko‘rinadi. **Sxema** — xabarlar yuborilgan tartibda, yuqoridan pastga |
| **Aylantirish**, **Surish** | Sahnani bosib turib sudraganda nima bo‘lishini tanlaysiz. **Aylantirish** uni har tomondan ko‘rsatadi, **Surish** istalgan tomonga siljitadi. Sichqonchaning o‘ng tugmasi bilan sudrasangiz, tanlanmagan ikkinchisi ishlaydi |
| Ikki marta bosish | Bosilgan joy yaqinlashadi. Yana ikki marta bossangiz, umumiy ko‘rinish qaytadi |
| **+**, **−**, g‘ildirak | Yaqinlashtiradi va uzoqlashtiradi. Tugmani bosib tursangiz, to‘xtovsiz ishlaydi. G‘ildirak kursor turgan joyni yaqinlashtiradi: `Ctrl` (Mac’da `⌘`) bilan birga yoki sahnani bir marta sudragandan keyin. Telefonda ikki barmoq bilan |
| **Joyiga** | Kamera boshlang‘ich holatiga qaytadi. Tugma sahna siljigandan keyin chiqadi |
| To‘liq ekran belgisi | Sahna butun oynani egallaydi, `Esc` — qaytish |
| Qurilma | Bossangiz, sahnaning o‘zida izohi chiqadi: bu nima va shu jarayonda nima ish qiladi. Hammasining ro‘yxati sahna ostida, **Sahnadagi qurilmalar** bo‘limida |
| Xabar | Bossangiz, ichi ochiladi: qanday ma’lumot bor va har qatori nimani bildiradi |

Hamma simulyatsiyada hamma tugma bo‘lavermaydi: masalan, **Sxema** faqat qismlar bir-biriga xabar yuboradigan jarayonlarda bor.

::: tip Maslahat
Yechimni ochishdan oldin kamida 10 daqiqa urinib ko‘ring. Xato qilib topilgan javob o‘qib chiqilganidan ancha uzoq esda qoladi.
:::

## O‘z kompyuteringizni tayyorlash

0-tomni o‘tish uchun brauzer yetadi. Lekin 1-tomdan boshlab haqiqiy loyiha qilasiz, shuning uchun kerakli dasturlarni hozir o‘rnatib qo‘ying. Uchta narsa kerak:

- **Terminal** — buyruq yoziladigan oyna.
- **Node.js** — JavaScript’ni brauzersiz, kompyuterning o‘zida ishga tushiradigan dastur. Uning bilan birga **npm** ham o‘rnatiladi: u tayyor kutubxonalarni yuklab beradi.
- **Git** — loyihadagi har o‘zgarishni saqlab boradigan dastur.

| Tizim | Terminal | O‘rnatish |
|---|---|---|
| **Windows** | WSL 2 ichidagi Ubuntu — haqiqiy Linux | PowerShell: `wsl --install Ubuntu-26.04`, kompyuterni qayta yoqing, keyin Start menyusidan Ubuntu |
| **macOS** | Terminal ilovasi (zsh) | Avval [Homebrew](https://brew.sh), keyin `brew install git node` |
| **Linux** | Tayyor | `sudo apt update && sudo apt install git curl` |

Windows’da oddiy `cmd` yoki PowerShell ham bor. Lekin qo‘llanmadagi buyruqlar, serverlar va Docker Linux uchun yozilgan. **WSL** — Windows ichida haqiqiy Linux’ni ishga tushiradigan imkoniyat, shuning uchun hamma buyruq o‘zgarishsiz ishlaydi. Loyihalarni WSL ichidagi `~/` papkada saqlang: `/mnt/c/...` (Windows diski) dagi fayllar bilan ishlash bir necha baravar sekin.

Ubuntu yoki WSL ichida Node.js’ni versiya menejeri orqali o‘rnating. Bu — kompyuterda Node.js’ning bir nechta versiyasini saqlab, keraklisiga o‘tkazib beradigan dastur. U kerak, chunki har loyiha o‘z versiyasini talab qiladi:

```bash
curl -fsSL https://fnm.vercel.app/install | bash     # fnm — Node versiya menejeri
exec bash                                             # terminal sozlamalarini qayta o‘qish
fnm install 26 && fnm default 26
node -v && npm -v && git --version                    # uchalasi ham versiya chiqarishi kerak
```

::: izoh
`curl -fsSL …| bash` :: `curl` o‘rnatish skriptini internetdan yuklaydi, `| bash` esa uni darhol ishga tushiradi. Natijada `fnm` o‘rnatiladi.
`exec bash` :: Terminalni qaytadan ishga tushiradi, shunda u yangi o‘rnatilgan `fnm` ni taniydi.
`fnm install 26`, `fnm default 26` :: Node.js’ning 26-versiyasini yuklaydi va uni asosiy qilib belgilaydi. `&&` — “birinchisi xatosiz tugasa, ikkinchisini bajar”.
`node -v`, `npm -v`, `git --version` :: Har dasturning versiyasini so‘raydi.
= Uch qator raqam chiqsa, masalan `v26.0.0`, hammasi joyida. `command not found` chiqsa, o‘sha dastur o‘rnatilmagan.
:::

Kod yoziladigan dastur (muharrir) — [VS Code](https://code.visualstudio.com). Windows’da unga “WSL” kengaytmasini qo‘shing, keyin Ubuntu terminalida `code .` deb yozing: nuqta — “shu papka” degani, VS Code uni ochadi.

::: note Eslatma
`curl … | bash` ko‘rinishidagi buyruqlar internetdan kelgan skriptni darhol bajaradi. Bunday buyruqni faqat rasmiy sahifadan oling. Bu haqda — 1-bobning xavfsizlik bo‘limida.
:::

## Bo‘limlar va vaqt

Tom sakkizta mavzudan iborat. Vaqt — o‘qish va mashqlar bilan birga, kuniga bir-ikki soatdan hisoblangan. Tanish mavzuni faqat mashqlarini bajarib o‘tkazib yuborsangiz ham bo‘ladi.

| Bob | Nimani o‘rganasiz | Vaqt |
|---|---|---|
| 1 · Terminal | Fayl tizimi, buyruqlar, quvurlar, ruxsatlar, jarayonlar, skriptlar | 6–8 soat |
| 2 · Git va GitHub | Commit, branch, merge, rebase, xatoni qaytarish, PR | 8–10 soat |
| 3 · Tarmoq | IP, port, DNS, TCP, TLS, HTTP versiyalari, diagnostika | 5–6 soat |
| 4 · Baytlar va kodlash | Sonlar, UTF-8, Base64, xesh, imzo, vaqt | 5–6 soat |
| 5 · HTML | Semantika, formalar, qulaylik (accessibility) | 5–6 soat |
| 6 · CSS | Kaskad, quti modeli, Flexbox, Grid, responsiv | 8–10 soat |
| 7 · Algoritmlar | Big-O, hash jadval, saralash, daraxt, graf | 8–10 soat |
| 8 · Ilovalar | Lug‘at, shpargalkalar, yakuniy loyiha | 3–4 soat |

Boblar deyarli mustaqil. Terminal va Git’ni birinchi o‘ting — ular qolgan hammasida ishlatiladi.

::: src
- [Microsoft: WSL’ni o‘rnatish](https://learn.microsoft.com/windows/wsl/install)
- [Ubuntu: Install Ubuntu on WSL 2](https://ubuntu.com/wsl/docs/stable/howto/install-ubuntu-wsl2/)
- [fnm — Fast Node Manager](https://github.com/Schniz/fnm)
- [Node.js: relizlar jadvali](https://nodejs.org/en/about/previous-releases)
:::
