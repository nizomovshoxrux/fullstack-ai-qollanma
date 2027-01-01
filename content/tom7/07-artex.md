---
num: 7
title: ARTEX va AI agentlar hujumi: nima o‘zgardi, nima o‘zgarmadi
short: ARTEX va AI hujumlari
en: Agentic AI attacks, ARTEX, attack tempo, detection signals
zone: coral
zonename: AI davri
roadmap: Istalgan paytda
time: 2–3 soat
versions: Ma’lumotlar 2027-yil 1-yanvar holatiga
lead: 2026-yilning ikkinchi yarmida xavfsizlik yangiliklarida bitta so‘z takrorlana boshladi — ARTEX. Bu virus ham, maxfiy qurol ham emas: AI agentlarga hujum qadamlarini topshiradigan dastur. Uni tushunsangiz, qo‘rquv o‘rniga aniq ishlar ro‘yxati paydo bo‘ladi.
---

::: oddiy odam / Odam / maqsad beradi | ai:evil / AI agentlar / tinmay sinaydi | javon / Serverlar / ochiq joyi topiladi
Ilgari o‘g‘ri bir kechada o‘nta eshikni tortib ko‘rardi. Endi uning mingta tinmas yordamchisi bor: uxlamaydi, zerikmaydi, har eshikni o‘n xil usulda sinaydi. Yangi sehr yo‘q, o‘sha eski usullar, faqat juda tez. Yopiq eshik esa mingtasiga ham yopiq.
- ARTEX nima va nima emasligini aytasiz
- Hujum bosqichlarini vaqt bo‘yicha ko‘rasiz
- Qaysi himoya shoshilinchroq bo‘lib qolganini bilasiz
:::

## ARTEX nima

**Bu nima.** 2026-yil iyulda ochiq kod qilib chiqarilgan dastur. U tayyor AI modeliga ulanadi va unga “shu tizimga kirish yo‘lini top” degan vazifani bajarishda yordam beradi: ishni bo‘laklaydi, natijani eslab qoladi, navbatdagi qadamni tanlaydi.

**Vazifasi.** Kompaniyalar o‘zini tekshirishi uchun yozilgan. Mutaxassis bir hafta qiladigan tekshiruvni AI bir necha soatda qiladi.

**Muammo.** Qulf ustasining asbobi o‘g‘riga ham kerak. Chiqqaniga bir oy bo‘lmay, avgustda u haqiqiy hujumlarda ko‘rindi. Farqi — dasturda emas, **kim va kimning ruxsati bilan** ishlatayotganida.

::: sim artex-voqealar | Ikki yilda nima bo‘lgani. Oxirgi uchta voqeaga alohida e’tibor bering.
:::

## Ichkarida qanday ishlaydi

::: sim artex-sikl | Bu yerda faqat ishlash tartibi ko‘rsatiladi. Odam necha marta aralashdi?
:::

Ichida bir nechta agent bor, har birining vazifasi alohida: **bosh agent** maqsadni ushlab turadi, **rejalovchi** uni kichik vazifalarga bo‘ladi, **ishchilar** bajaradi. Hammasi topilgan narsalarni **umumiy xotiraga** yozadi. Keyingi reja shu xotiraga qarab tuziladi.

Oddiy skanerdan farqi uchta:

| | Oddiy skaner | AI agentlar |
|---|---|---|
| Ro‘yxat | Oldindan tayyor | Javobga qarab **o‘zi o‘zgartiradi** |
| Xotira | Har tekshiruv alohida | Kechagi topilma bugun ham ishlatiladi |
| Odam | Natijani odam o‘qiydi | Odam bir necha joyda qaror qiladi, xolos |

Muhim: uning **o‘z aqli yo‘q**. U begona AI modeliga ulanadi. Shuning uchun hujumchilar birovning AI serverini yoki sizib chiqqan kalitini qidiradi ([9-bob](#t7-bob-9)).

## Nima o‘zgardi

**Tezlik.** 2026-yil dekabrda chiqqan tadqiqotda AI agentning ikki buyrug‘i orasi o‘rtacha **1,4 soniya**, odamda **23,9 soniya**. Ayrim hujumlarda boshlanishdan to‘liq nazoratgacha uch soatdan kam vaqt ketgan (FBI).

**Hajm.** Bitta guruh (VAPOR PANDA) oktabr-dekabrda 60 ga yaqin davlatdagi **290 ga yaqin** tashkilotga uringan. Taxminlarga ko‘ra, buyruqni bitta odam bergan. Dekabr oxirida internetda shunday tizimlar o‘rnatilgan **23 755 ta** server ko‘ringan.

**Ostona.** Ilgari bunday ish uchun yillar davomida o‘rganish kerak edi. Endi maqsadni yozishni bilish yetadi.

## Nima o‘zgarmadi

CISA (AQSH kiberxavfsizlik idorasi) ogohlantirishining eng muhim gapi: bunday tizimlar **yangi usul qo‘llamaydi**. Ular eski usullarni ko‘proq joyga va tezroq qo‘llaydi. FBI sanagan kirish yo‘llari:

- zaif yoki o‘g‘irlangan parol;
- yangilanmagan dastur;
- internetga ochiq boshqaruv paneli;
- ortiqcha ruxsatli hisob.

To‘rttasi ham bu tomning oldingi boblarida bor. Ya’ni himoyaning **asosi** o‘sha. O‘zgaradigani — **muddatlar**: “bir oyda yangilaymiz” endi kech, “ertalab ko‘ramiz” ham.

Yana bir narsani unutmang: agentlar **adashadi**. Tadqiqotlarda ular “kirdim” degan holatlarning katta qismi tasdiqlanmagan. Sinab ko‘rilgan 108 ta login-parol juftligidan birortasi ham ishlamagan holat qayd etilgan. Yaxshi himoyalangan joyda ular aylanaveradi, xolos.

## Afsonalar

Yangi narsa atrofida mish-mish ko‘p bo‘ladi. Eng ko‘p aytiladigan gaplar va aslida qanday ekani:

| Gap | Aslida |
|---|---|
| “ARTEX hamma himoyani buzadi” | U ochiq qolgan eshikni topadi. Yopiq bo‘lsa, aylanib yuradi |
| “Uni GitHub o‘chirdi, xavf tugadi” | 2026-yil oktabrda asl repo olib tashlandi, lekin nusxalari ko‘p |
| “Bizga kim qiziqadi” | Tanlab kelmaydi. Ro‘yxat bo‘yicha aylanadi |
| “AI’dan faqat AI himoya qiladi” | Birinchi beshta ish oddiy: yopish, yangilash, passkey, kam ruxsat, chiqishni cheklash |
| “Antivirus topadi” | Ko‘p qadam oddiy, ruxsat etilgan buyruqlar bilan bajariladi |

## Uni qanday tanish mumkin

Bitta belgi yetmaydi: tez so‘rov ofisda ham, qidiruv robotida ham bo‘ladi. Bir nechta belgi **birga** kelsa, ishonch oshadi:

- **Tezlik:** ikki soniyadan kam oraliqda har xil buyruqlar, to‘xtamasdan.
- **Variantlar:** bitta manzilni o‘nlab xil yozib ko‘rish, har javobdan keyin o‘zgartirib.
- **Xatolar ko‘p:** 401, 403, 404 ulushi odatdagidan ancha yuqori.
- **Uzluksizlik:** kechasi ham, tushlikda ham bir xil sur’at.
- **Bir nechta hisob:** soniyalar ichida ketma-ket ochilgan yangi hisoblar.

::: sim surat | Avval “bitta belgi” bilan qancha begunoh bloklanganini ko‘ring. Keyin ikkitaga o‘ting. Oxirida agentni sekinlashtiring.
:::

Oxirgi tajriba muhim: agent ataylab sekinlashtirilsa, tezlik belgisi yo‘qoladi. Shuning uchun aniqlash — yordamchi. Asosiy himoya: topgan narsasi **yo‘q** bo‘lsin, kirsa ham **hech qayerga bora olmasin**. Bu keyingi bob.

## Sizga qanchalik tegishli

Vahima ham, beparvolik ham kerak emas. O‘z holatingizni toping va birinchi ishni bugun qiling.

| Vaziyat | Xavf | Birinchi ish |
|---|---|---|
| Internetga ochiq panel yoki VPN qurilmasi bor | Yuqori | Bugun yashiring, yangilang |
| Ochiq turgan AI server (Ollama va h.k.) | Yuqori | Bugun yoping: uni “miya” qilib ishlatishlari mumkin |
| Oddiy sayt, CDN ortida, yangilanib turadi | O‘rta | 8-bobdagi besh ish |
| Faqat telefon va pochta | Past | 2-bob: passkey, soxta xabarlar |

::: note Raqamlar tez eskiradi
Bu bob 2027-yil 1-yanvar holatiga yozilgan. Yangi ogohlantirishlarni [CISA](https://www.cisa.gov/news-events/cybersecurity-advisories) va [Kiberxavfsizlik markazi](https://csec.uz) sahifalaridan kuzating.
:::

## Mashqlar

:::: ex o‘rta | Sur’atni o‘lchash
Jurnal qatorlari berilgan: `{ ip, at, path, status }` (`at` — millisekund). `profile(rows)` yozing: har `ip` uchun `{ ip, n, gap, err, variants }`:

- `n` — so‘rovlar soni; `gap` — ketma-ket so‘rovlar orasidagi vaqtning **medianasi** soniyada (bitta so‘rov bo‘lsa — `null`); juft sonda ikki o‘rtadagisining o‘rtachasi;
- `err` — `400` va undan yuqori javoblar ulushi, 0…1;
- `variants` — eng ko‘p “variant”ga ega manzilda nechta xil yozuv borligi. Ikki yo‘l bitta manzilning varianti, agar oxirgi bo‘lagi (so‘rov qismisiz, kichik harfda) bir xil bo‘lsa: `/api/v1/users`, `/api/v2/users`, `/api/Users?role=admin` — uchtasi bitta manzilning varianti;
- natija `n` bo‘yicha kamayish tartibida. Qatorlar vaqt bo‘yicha aralash kelishi mumkin.
::: ans
```js
const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return !s.length ? null : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }
function profile(rows) {
  const by = Map.groupBy(rows, r => r.ip)
  return [...by].map(([ip, list]) => {
    const t = list.map(r => r.at).sort((a, b) => a - b)
    const seen = new Map()
    for (const { path } of list) {
      const tail = path.split('?')[0].split('/').filter(Boolean).pop()?.toLowerCase() ?? '/'
      if (!seen.has(tail)) seen.set(tail, new Set())
      seen.get(tail).add(path)
    }
    const gap = median(t.slice(1).map((x, i) => x - t[i]))
    return { ip, n: list.length, gap: gap === null ? null : gap / 1000, err: list.filter(r => r.status >= 400).length / list.length, variants: Math.max(...[...seen.values()].map(s => s.size)) }
  }).sort((a, b) => b.n - a.n)
}
```
O‘rtacha emas, **mediana**: odam tushlikka chiqib, bir soat to‘xtasa, o‘rtacha buziladi, mediana esa yo‘q.
:::
::::

:::: ex o‘rta | Qaror qoidasi
`verdict(p, rules)` yozing. `p` — oldingi mashqdagi natija. `rules = { gap: 2, err: 0.4, variants: 8, minRequests: 20 }`.

- So‘rov `minRequests` dan kam — `'kuzat'` (xulosa uchun erta);
- uchta belgi: `gap` dan **kam**, `err` dan **ko‘p**, `variants` dan **ko‘p**;
- belgi 0 yoki 1 ta — `'otkaz'`; 2 ta — `'sekinlashtir'`; 3 ta — `'toxtat'`;
- `gap` `null` bo‘lsa, u belgi hisoblanmaydi.
::: ans
```js
function verdict(p, rules) {
  if (p.n < rules.minRequests) return 'kuzat'
  const hits = [p.gap !== null && p.gap < rules.gap, p.err > rules.err, p.variants > rules.variants].filter(Boolean).length
  return ['otkaz', 'otkaz', 'sekinlashtir', 'toxtat'][hits]
}
```
Ikki belgida darhol bloklamaymiz, **sekinlashtiramiz**: adashgan bo‘lsak, odam biroz kutadi, xolos. Agent uchun esa sekinlik — eng qimmat zarar.
:::
::::

:::: ex oson | Haqiqatmi yoki afsona?
ARTEX haqidagi oltita gap. Qaysi biri to‘g‘ri?
::: ans
Asosiy uchta fikr: u yangi zaiflik ixtiro qilmaydi, o‘z modeli yo‘q va uni “taqiqlash” himoya emas. Ishonchli manba — hisobot va raqam, qo‘rqinchli sarlavha emas.
:::
::::

::: q
1. ARTEX oddiy zaiflik skaneridan nimasi bilan farq qiladi?
   = Javobga qarab rejasini o‘zi o‘zgartiradi, topilmalarni eslab qoladi va odamsiz uzoq ishlaydi. [Simulyatsiya](#lab-artex-sikl)
2. CISA “nima o‘zgarmadi” deyapti?
   = Usullar: zaif parol, yangilanmagan dastur, ochiq panel, ortiqcha ruxsat. O‘zgargani — tezlik va hajm.
3. Nega faqat tezlikka qarab bloklash yomon?
   = Ofis, qidiruv roboti ham tez. Agent esa ataylab sekinlashishi mumkin. Bir nechta belgi birga qaraladi. [Simulyatsiya](#lab-surat)
4. Asl repo o‘chirildi. Xavf kamaydimi?
   = Deyarli yo‘q, nusxalari va o‘xshashlari ko‘p. Himoya dasturni yo‘q qilishga emas, eshiklarni yopishga quriladi.
5. “Uch soatdan kam” degan raqam sizning rejangizga qanday ta’sir qiladi?
   = Birinchi javob avtomatik bo‘lishi kerak: kalitni bekor qilish, serverni ajratish. Odam keyin tekshiradi.
:::

::: src
- [CrowdStrike: ARTEX nima](https://www.crowdstrike.com/en-us/cybersecurity-101/artificial-intelligence/artex/)
- [Trellix: ARTEX va agentli hujum tizimlari](https://www.trellix.com/blogs/research/artex-and-the-rise-of-agentic-ai-exploitation-frameworks/)
- [Global Policy Watch: CISA va FBI ogohlantirishlari](https://www.globalpolicywatch.com/2026/12/cisa-and-fbi-issue-alerts-on-malicious-use-of-agentic-ai-frameworks/)
- [BleepingComputer: FBI avtomatik himoyaga chaqirmoqda](https://www.bleepingcomputer.com/news/security/fbi-urges-automated-defenses-against-ai-powered-cyberattacks)
- [Bellekens: agent va odam sur’ati (arXiv 2612.11607)](https://arxiv.org/pdf/2612.11607)
- [CyberScoop: ochiq qolgan ARTEX serverlari](https://cyberscoop.com/exposed-servers-artex-ai-agents-target-us-government-defense-suppliers/)
:::
