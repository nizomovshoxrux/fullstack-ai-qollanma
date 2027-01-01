---
num: 13
title: Ilovalar: tezkor varaqlar, raqamlar va yo‘riqnomalar
short: Ilovalar
en: Cheat sheets, ports, incident card, contacts, glossary pointers
zone: navy
zonename: Ma’lumotnoma
roadmap: Kerak bo‘lganda
time: Ma’lumotnoma
lead: Shoshilganda ochiladigan sahifa. Bu yerda yangi mavzu yo‘q: telefon raqamlari, tartiblar va jadvallar.
---

::: oddiy telefon / Raqamlar / kimga qo‘ng‘iroq | hujjat / Varaqlar / nima qilish tartibi | qulf / Xotirjamlik / hammasi yozilgan
Muzlatkichda yopishtirilgan varaq: gaz xizmati, shifokor, qo‘shnining raqami. Tinch kunda unga hech kim qaramaydi, kerak kuni esa izlab o‘tirmaysiz. Bu sahifani ham shunday chop etib qo‘ysangiz bo‘ladi.
- Kimga murojaat qilishni darhol topasiz
- Hujum turiga mos varaqni ochasiz
- Atama va raqamlarni bir joyda ko‘rasiz
:::

## Shoshilinch varaq

### Kartadan pul ketdi yoki begona ilova o‘rnatildi

1. Samolyot rejimi.
2. Boshqa telefondan **bankka**: kartani bloklash (raqam kartaning orqasida).
3. Boshqa qurilmadan Telegram → Sozlamalar → Qurilmalar → boshqa seanslarni yakunlash.
4. **102** ga murojaat.
5. Telefonni zavod holatiga qaytarish, keyin parollar.

### Hisobim o‘g‘irlandi

1. Parolni tiklash (boshqa, toza qurilmadan).
2. “Hamma qurilmadan chiqish”.
3. Tiklash manzillari va telefon raqami almashtirilmaganini tekshirish.
4. Passkey yoki ilovadagi kod.
5. Shu parol ishlatilgan **hamma** joyda almashtirish.
6. Tanishlarga: “mening nomimdan kelgan xabarga ishonmang”.

### Serverga kirishdi

Tekshir → ajrat (o‘chirma) → saqla → almashtir → ayt. Batafsil — [11-bob](#t7-bob-11), [simulyatsiya](#lab-hodisa-60).

### Raqamlar

| Kim | Aloqa |
|---|---|
| Ichki ishlar organlari | **102** |
| Kiberxavfsizlik markazi: hodisalar | +998 (55) 502-10-10 |
| Kiberxavfsizlik markazi: sayt va ariza | [csec.uz](https://csec.uz/en/contacts) |
| Bankingiz | Kartaning orqa tomonida |

Raqamlar 2027-yil yanvar holatiga. O‘zgargan bo‘lishi mumkin, rasmiy saytdan tekshiring.

## Hujum va himoya: bitta jadval

| Hujum | Asosiy himoya | Bob | Ko‘rish |
|---|---|---|---|
| Fishing, soxta sayt | Passkey, parol menejeri | 2 | [sim](#lab-fishing-aitm) |
| Zararli APK | `.apk` ni o‘rnatmaslik, SMS ruxsati yo‘q | 2 | [sim](#lab-apk-taklifnoma) |
| Ovoz va video aldovi | Qaytib qo‘ng‘iroq, ikki kishi | 2 | [sim](#lab-deepfake) |
| Parol terish, ro‘yxat | Uch tomonlama chegara, passkey | 2 | [sim](#lab-parol-hujumi) |
| SQL va buyruq injeksiyasi | Parametr, argumentlar ro‘yxati | 3 | [sim](#lab-sqli) |
| XSS | Matn sifatida chiqarish, CSP | 3 | [sim](#lab-xss) |
| CSRF | SameSite, Origin | 1-tom | [sim](#lab-csrf) |
| IDOR | Egalik sharti + test | 4 | [sim](#lab-idor) |
| Poyga | Bitta bo‘linmas amal | 4 | [sim](#lab-poyga) |
| SSRF | Manzil ro‘yxati, ichki tarmoq yopiq | 4 | [sim](#lab-ssrf) |
| DDoS | CDN, kesh, chegara | 5 | [sim](#lab-ddos) |
| Eski zaiflik | 1–3 kunda yangilash | 5, 8 | [sim](#lab-server-qalqon) |
| Kalit sizishi | Push protection, OIDC, bekor qilish | 6 | [sim](#lab-sir-sizishi) |
| Zararli paket | Lockfile, kutish, skript o‘chiq | 6 | [sim](#lab-paket-qurti) |
| AI agentlar (ARTEX) | Yashirish, yangilash, qisqa kalit, chiqish ro‘yxati, tuzoq | 7, 8 | [sim](#lab-artex-himoya) |
| Prompt injection | Ruxsatni cheklash, uchlikni buzish | 9 | [sim](#lab-prompt-injection) |
| Zaharlangan asbob | Ro‘yxat, xesh, ajratish | 9 | [sim](#lab-mcp-zahar) |
| LLMjacking | Pul chegarasi, darvoza | 9 | [sim](#lab-llmjacking) |
| Ransomware | O‘chmaydigan zaxira, tiklash mashqi | 10, 11 | [sim](#lab-ransomware) |

## Internetga ochiq bo‘lmasligi kerak bo‘lgan portlar

| Port | Nima | Port | Nima |
|---|---|---|---|
| 22 | SSH (VPN ortida) | 6379 | Redis |
| 2375, 2376 | Docker API | 8080, 9000 | Panel, Portainer, MinIO |
| 3306 | MySQL | 9200 | Elasticsearch |
| 3389 | Windows masofaviy ish stoli | 11434 | Ollama |
| 5432 | PostgreSQL | 5678 | n8n |
| 5672, 15672 | RabbitMQ | 27017 | MongoDB |

Tashqariga odatda faqat **80** (yo‘naltirish uchun) va **443** kerak.

## Muddatlar

| Nima | Ko‘pi bilan |
|---|---|
| Internetga qaragan, hujumda ishlatilayotgan zaiflik | 3 kun |
| Boshqa jiddiy zaiflik | 14 kun |
| Ketgan xodimning kirishi | O‘sha kun |
| Parol tiklash havolasi | 15 daqiqa, bir martalik |
| Oddiy foydalanuvchi sessiyasi | 30 kun, muhim amaldan oldin qayta so‘rash |
| Admin sessiyasi | 8 soat |
| CI va server kaliti | 15–60 daqiqa (rol, OIDC) |
| Uzoq muddatli kalit, boshqa iloji bo‘lmasa | 90 kun |
| Zaxira saqlanishi | 30 kun va undan ko‘p, 30 kun o‘chmaydi |
| Zaxiradan tiklash mashqi | Har 3 oy |

## Bepul asboblar

Faqat o‘zingizning tizimingiz uchun.

| Ish | Asbob |
|---|---|
| Sirlarni qidirish | gitleaks, TruffleHog, GitHub secret scanning |
| Kod tahlili | Semgrep, CodeQL |
| Paketlar | Dependabot, `npm audit`, OSV-Scanner |
| Image va konteyner | Trivy, Grype |
| Ishlab turgan sayt | OWASP ZAP |
| Sarlavhalar va TLS | Mozilla Observatory, SSL Labs |
| O‘z domeningiz nomlari | crt.sh |
| Tuzoq | Canarytokens |
| Parol menejeri | Bitwarden, KeePassXC, brauzerniki |

## Kattalar uchun bir varaq

Ota-onangizga chiqarib bering:

1. Bank, politsiya, hech kim **kodni so‘ramaydi**. So‘radimi — firibgar.
2. Shoshirsa — go‘shakni qo‘ying. Kartaning orqasidagi raqamga o‘zingiz qo‘ng‘iroq qiling.
3. Telegram’dan kelgan `.apk` faylni ochmang, **tanishingizdan** kelsa ham.
4. “Pulni ikki barobar qilaman” degan odam pulingizni olib ketadi.
5. Shubha bo‘lsa — menga qo‘ng‘iroq qiling. Uyalmang, hech qachon urishmayman.

Oxirgi qator eng muhimi.

::: src
- [Kiberxavfsizlik markazi: aloqa](https://csec.uz/en/contacts)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [CISA: Secure Our World](https://www.cisa.gov/secure-our-world)
- [Canarytokens](https://canarytokens.org)
:::
