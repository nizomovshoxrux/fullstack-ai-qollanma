// Barcha simulyatsiyalar ro‘yxati. `vol`/`ch` — qaysi bobga tegishli, `load` — kod bo‘linishi (lazy chunk).
import { reactive } from 'vue'

export const KINDS = { flow: ['Oqim', 'scene'], trace: ['Kod ijrosi', 'code'], widget: ['Sozlanadigan', 'sliders'], term: ['Terminal', 'terminal'] }

export const SIMS = [
  { id: 'terminal-asos', kind: 'term', vol: 0, ch: 1, t: 'Terminal: birinchi qadamlar', d: 'Papkalar, fayllar, nusxa olish, o‘chirish va ruxsat — 8 ta topshiriq, fayllar daraxti ko‘z oldingizda o‘zgaradi.', load: () => import('./terminal/packs/terminal-asos.js') },
  { id: 'terminal-matn', kind: 'term', vol: 0, ch: 1, t: 'Quvurlar: log ichidan javob topish', d: '`grep`, `awk`, `sort`, `uniq`, `sed`: sayt nega yiqilganini faqat terminal bilan aniqlang.', load: () => import('./terminal/packs/terminal-matn.js') },
  { id: 'terminal-jarayon', kind: 'term', vol: 0, ch: 1, t: 'Jarayonlar, portlar va muhit', d: 'Band port, `export`, `&&`, fon jarayoni, `curl`, `chmod 600` va SSH kaliti.', load: () => import('./terminal/packs/terminal-jarayon.js') },
  { id: 'git-asos', kind: 'term', vol: 0, ch: 2, t: 'Git: birinchi commitlar', d: 'Ish papkasi → index → commit: fayllar qayerdan qayerga o‘tishini jonli kuzating.', load: () => import('./terminal/packs/git-asos.js') },
  { id: 'git-branch', kind: 'term', vol: 0, ch: 2, t: 'Branch, merge va rebase', d: 'Fast-forward, haqiqiy merge, konflikt, rebase, squash va cherry-pick — grafik har buyruqda o‘zgaradi.', load: () => import('./terminal/packs/git-branch.js') },
  { id: 'git-qaytarish', kind: 'term', vol: 0, ch: 2, t: 'Xatoni qaytarish: restore, revert, reset, reflog', d: 'Buzilgan fayldan `reset --hard` falokatigacha: sakkiz vaziyat va har birining yechimi.', load: () => import('./terminal/packs/git-qaytarish.js') },
  { id: 'git-jamoa', kind: 'term', vol: 0, ch: 2, t: 'GitHub bilan jamoada: push, pull, PR', d: 'Rad etilgan push, `pull --rebase`, PR’dan keyingi tozalash va `--force-with-lease`.', load: () => import('./terminal/packs/git-jamoa.js') },
  { id: 'tcp', kind: 'flow', vol: 0, ch: 3, t: 'TCP: ulanish, yo‘qolgan paket, yopiq port', d: 'SYN → SYN-ACK → ACK, qayta yuborish, “refused” va “timeout” farqi, UDP bilan solishtirish.', load: () => import('./scenes/tcp.js') },
  { id: 'tls', kind: 'flow', vol: 0, ch: 3, t: 'TLS 1.3: HTTPS’dagi “S”', d: 'Kalit almashinuvi, sertifikat tekshiruvi, muddati o‘tgan sertifikat va soxta Wi-Fi.', load: () => import('./scenes/tls.js') },
  { id: 'cidr', kind: 'widget', vol: 0, ch: 3, t: 'CIDR: manzilning qaysi qismi — tarmoq', d: 'Prefiksni suring: 32 bit ikkiga bo‘linadi, ikki manzil bir tarmoqdami — darhol ko‘rinadi.', load: () => import('./widgets/Cidr.vue') },
  { id: 'http-versiya', kind: 'widget', vol: 0, ch: 3, t: 'HTTP/1.1, 2 va 3 poygasi', d: 'Masofa, yo‘qotish va fayllar sonini o‘zgartiring: bitta yo‘qolgan paket kimni to‘xtatadi?', load: () => import('./widgets/HttpVersiya.vue') },
  { id: 'baytlar', kind: 'widget', vol: 0, ch: 4, t: 'Belgi, kod nuqta, bayt', d: 'Matn yozing: UTF-8 baytlari, emoji ichi, `.length` nega “noto‘g‘ri” va buzilgan matn qanday paydo bo‘ladi.', load: () => import('./widgets/Baytlar.vue') },
  { id: 'float', kind: 'widget', vol: 0, ch: 4, t: 'Son kompyuterda: nega 0.1 + 0.2 ≠ 0.3', d: '64 ta bitni bosib o‘zgartiring va aslida qaysi son saqlanganini ko‘ring.', load: () => import('./widgets/Float.vue') },
  { id: 'xesh', kind: 'widget', vol: 0, ch: 4, t: 'Xesh, HMAC imzo va parol', d: 'Ko‘chki effekti, webhook imzosi va parolni topishga ketadigan vaqt.', load: () => import('./widgets/Xesh.vue') },
  { id: 'vaqt', kind: 'widget', vol: 0, ch: 4, t: 'Bitta lahza, besh xil soat', d: 'UTC, vaqt zonalari va yozgi vaqt: sana qayerda almashadi, qaysi soat “yo‘q”.', load: () => import('./widgets/Vaqt.vue') },
  { id: 'semantika', kind: 'widget', vol: 0, ch: 5, t: 'Bir xil ko‘rinish, ikki xil HTML', d: '`<div>` larni to‘g‘ri teglarga almashtiring: klaviatura va ekran o‘quvchi nimani ko‘rishini kuzating.', load: () => import('./widgets/Semantika.vue') },
  { id: 'kaskad', kind: 'widget', vol: 0, ch: 6, t: 'Kaskad: qaysi qoida yutadi', d: 'Beshta qoida bitta tugma uchun kurashadi: `!important`, `@layer`, aniqlik va tartib qaysi bosqichda hal qiladi.', load: () => import('./widgets/Kaskad.vue') },
  { id: 'quti', kind: 'widget', vol: 0, ch: 6, t: 'Quti modeli', d: '`width: 100%` nega ekrandan chiqib ketadi, `border-box` nimani tuzatadi, marginlar nega “yo‘qoladi”.', load: () => import('./widgets/Quti.vue') },
  { id: 'flexbox', kind: 'widget', vol: 0, ch: 6, t: 'Flexbox: sakkiz topshiriq', d: 'Kodni tanlang, qutilarni punktir nishonga tushiring: markaz, cho‘zilish, o‘ram va uzun matn tuzog‘i.', load: () => import('./widgets/Flexbox.vue') },
  { id: 'grid', kind: 'widget', vol: 0, ch: 6, t: 'Grid: yetti topshiriq', d: 'Ustunlar, `fr`, `auto-fit`, nomlangan joylar va ustma-ust qo‘yish — hammasini o‘zingiz tering.', load: () => import('./widgets/Grid.vue') },
  { id: 'bigo', kind: 'widget', vol: 0, ch: 7, t: 'Big-O: ma’lumot o‘ssa, ish qancha ko‘payadi', d: 'Slayder bilan 10 dan 10 milliongacha, keyin `includes` va `Set` ni o‘z qurilmangizda o‘lchang.', load: () => import('./widgets/BigO.vue') },
  { id: 'hash-jadval', kind: 'widget', vol: 0, ch: 7, t: 'Hash jadval ichida', d: 'Kalit → xesh → katak: to‘qnashuv, kengayish va yomon xesh O(1) ni qanday O(n) ga aylantiradi.', load: () => import('./widgets/HashJadval.vue') },
  { id: 'ikkilik', kind: 'widget', vol: 0, ch: 7, t: 'Ikkilik qidiruv', d: 'Har qadamda yarmi tashlanadi: 1000 tadan 10 urinishda. O‘yin ham bor.', load: () => import('./widgets/Ikkilik.vue') },
  { id: 'saralash', kind: 'widget', vol: 0, ch: 7, t: 'Saralash poygasi', d: 'Uch algoritm bitta ma’lumotda: tasodifiy, deyarli saralangan, teskari — kim qachon yutadi.', load: () => import('./widgets/Saralash.vue') },
  { id: 'rekursiya', kind: 'trace', vol: 0, ch: 7, t: 'Rekursiya va chaqiruvlar steki', d: 'Papka hajmi, unutilgan baza (`Maximum call stack`) va memo bilan tejash — qatorma-qator.', load: () => import('./scenes/rekursiya.js') },
  { id: 'graf', kind: 'widget', vol: 0, ch: 7, t: 'Yo‘l topish: BFS, DFS, Dijkstra, A*', d: 'Devor chizing va to‘rt algoritm qanday tarqalishini, qaysi biri eng arzon yo‘lni topishini ko‘ring.', load: () => import('./widgets/Graf.vue') },
  { id: 'url-sahifa', kind: 'flow', vol: 1, ch: 1, t: 'URL’dan sahifagacha: DNS, TCP, TLS, HTTP', d: 'Manzil satridan birinchi baytgacha: har bosqich necha marta “borib-keladi” va qayerda tejash mumkin.', load: () => import('./scenes/url-sahifa.js') },
  { id: 'dns', kind: 'flow', vol: 1, ch: 1, t: 'DNS: nom qanday manzilga aylanadi', d: 'Ildiz → `.uz` → `app.uz`: resolver daraxt bo‘ylab yuradi, keyin TTL va server ko‘chirish tuzog‘i.', load: () => import('./scenes/dns.js') },
  { id: 'cors', kind: 'flow', vol: 1, ch: 1, t: 'CORS: brauzer nega so‘rovni bloklaydi', d: 'Oddiy so‘rov, preflight, rad etilgan preflight va cookie bilan so‘rov — to‘rt ssenariy.', load: () => import('./scenes/cors.js') },
  { id: 'event-loop', kind: 'trace', vol: 1, ch: 2, t: 'Event loop: qaysi callback oldin bajariladi', d: 'Stack, microtask va task navbatlari: `setTimeout`, `Promise` va `await` tartibi qatorma-qator.', load: () => import('./scenes/event-loop.js') },
  { id: 'closure', kind: 'trace', vol: 1, ch: 2, t: 'Closure: funksiya o‘z muhitini eslab qoladi', d: 'Hisoblagich, `var` tsikl tuzog‘i va `let` yechimi — xotirada nima yashab qolishini ko‘ring.', load: () => import('./scenes/closure.js') },
  { id: 'havola', kind: 'trace', vol: 1, ch: 2, t: 'Havola va nusxa: obyektlar xotirada', d: '`=`, spread va `structuredClone` farqi — nega bitta o‘zgarish ikki joyda ko‘rinadi.', load: () => import('./scenes/havola.js') },
  { id: 'vue-reaktivlik', kind: 'trace', vol: 1, ch: 4, t: 'Vue reaktivligi: o‘zgarish qanday ekranga yetadi', d: '`ref` kuzatuvchilari, dangasa `computed` va yig‘ilgan yangilash navbati.', load: () => import('./scenes/vue-reaktivlik.js') },
  { id: 'nuxt-render', kind: 'flow', vol: 1, ch: 6, t: 'SSR, CSR, ISR: foydalanuvchi qachon ko‘radi', d: 'Bir sahifa to‘rt usulda: kontent vaqti, interaktiv vaqti va hydration xatosi.', load: () => import('./scenes/nuxt-render.js') },
  { id: 'xss', kind: 'flow', vol: 1, ch: 9, t: 'XSS: izohga yozilgan kod qanday ishga tushadi', d: '`v-html` bilan himoyasiz, `{{ }}` bilan xavfsiz, CSP bilan qatlamli himoya.', load: () => import('./scenes/xss.js') },
  { id: 'csrf', kind: 'flow', vol: 1, ch: 9, t: 'CSRF: begona sayt sizning cookie’ngiz bilan', d: '`SameSite=None`, `Lax` va `Origin` tekshiruvi — so‘rov qayerda to‘xtaydi.', load: () => import('./scenes/csrf.js') },
  { id: 'node-loop', kind: 'trace', vol: 2, ch: 1, t: 'Node.js event loop va thread pool', d: 'Fazalar tartibi, bloklovchi `…Sync` kod serverni qanday to‘xtatadi va asinxron yechim.', load: () => import('./scenes/node-loop.js') },
  { id: 'idempotentlik', kind: 'flow', vol: 2, ch: 3, t: 'Idempotentlik: qayta urinishda pul ikki marta yechiladimi', d: 'Javob yo‘lda yo‘qolsa: kalitsiz va `Idempotency-Key` bilan.', load: () => import('./scenes/idempotentlik.js') },
  { id: 'nest-pipeline', kind: 'flow', vol: 2, ch: 6, t: 'NestJS: so‘rov bosqichlari', d: 'Middleware → guard → interceptor → pipe → controller; uch xil xato qayerda ushlanadi.', load: () => import('./scenes/nest-pipeline.js') },
  { id: 'jwt-refresh', kind: 'flow', vol: 2, ch: 8, t: 'JWT va refresh token rotatsiyasi', d: '15 daqiqalik access, 30 kunlik refresh va o‘g‘irlangan token qanday fosh bo‘ladi.', load: () => import('./scenes/jwt-refresh.js') },
  { id: 'passkey', kind: 'flow', vol: 2, ch: 8, t: 'Passkey: parolsiz kirish', d: 'Kalit juftligi, imzo va soxta sayt (fishing) nega ishlamaydi.', load: () => import('./scenes/passkey.js') },
  { id: 'webhook', kind: 'flow', vol: 2, ch: 10, t: 'Webhook: imzoni tekshirish', d: 'HMAC imzo, soxta so‘rov, takrorlash hujumi va takror yetkazish.', load: () => import('./scenes/webhook.js') },
  { id: 'izolyatsiya', kind: 'flow', vol: 3, ch: 5, t: 'Parallel tranzaksiyalar: yo‘qolgan yangilanish', d: 'READ COMMITTED’da xato, `FOR UPDATE`, `SERIALIZABLE` + retry va deadlock.', load: () => import('./scenes/izolyatsiya.js') },
  { id: 'kesh', kind: 'flow', vol: 3, ch: 7, t: 'Redis kesh: miss, hit, invalidatsiya va stampede', d: 'Cache-aside qanday tezlashtiradi va qayerda sindiradi.', load: () => import('./scenes/kesh.js') },
  { id: 'outbox', kind: 'flow', vol: 3, ch: 8, t: 'Navbat, outbox va DLQ', d: 'Buyurtma saqlandi, email yo‘qoldi: dual write muammosi, outbox yechimi va qayta urinish.', load: () => import('./scenes/outbox.js') },
  { id: 'docker-qatlam', kind: 'trace', vol: 3, ch: 9, t: 'Docker qatlam keshi', d: 'Dockerfile qatorma-qator: qaysi qatlam keshdan, qaysi biri qayta bajariladi.', load: () => import('./scenes/docker-qatlam.js') },
  { id: 'nginx-proxy', kind: 'flow', vol: 3, ch: 10, t: 'Nginx: reverse proxy va load balancing', d: 'TLS, statik fayllar, ikkita API nusxasi va `trust proxy` tuzog‘i.', load: () => import('./scenes/nginx-proxy.js') },
  { id: 'cicd', kind: 'flow', vol: 3, ch: 11, t: 'CI/CD: kommitdan production’gacha', d: 'Yashil yo‘l, yiqilgan test va avtomatik rollback.', load: () => import('./scenes/cicd.js') },
  { id: 'fayl-yuklash', kind: 'flow', vol: 3, ch: 13, t: 'Presigned URL bilan fayl yuklash', d: 'Fayl API’ni chetlab o‘tadi; hajm haqida aldash qanday ushlanadi.', load: () => import('./scenes/fayl-yuklash.js') },
  { id: 'claude-oqim', kind: 'flow', vol: 4, ch: 2, t: 'Claude oqimi: SSE hodisalari', d: 'Javob bo‘lak-bo‘lak keladi: `message_start`, `delta`, `stop_reason` va bekor qilish.', load: () => import('./scenes/claude-oqim.js') },
  { id: 'tool-calling', kind: 'flow', vol: 4, ch: 5, t: 'Tool calling sikli', d: 'Model so‘raydi, siz bajarasiz: bitta, parallel va xatoli asbob.', load: () => import('./scenes/tool-calling.js') },
  { id: 'rag', kind: 'flow', vol: 4, ch: 7, t: 'RAG: indekslash va savol-javob', d: 'Hujjat → vektor → qidiruv → manbali javob; va “topilmadi” holati.', load: () => import('./scenes/rag.js') },
  { id: 'agent-sikl', kind: 'flow', vol: 4, ch: 8, t: 'Agent sikli va to‘xtash shartlari', d: 'O‘qi → tuzat → tekshir; kontekst o‘sishi va cheksiz urinish chegarasi.', load: () => import('./scenes/agent-sikl.js') },
  { id: 'mcp', kind: 'flow', vol: 4, ch: 9, t: 'MCP: kashf, ro‘yxat va chaqiruv', d: '`server/discover`, `tools/list`, `tools/call` va OAuth.', load: () => import('./scenes/mcp.js') },
  { id: 'prompt-injection', kind: 'flow', vol: 4, ch: 11, t: 'Prompt injection: sahifa buyruq beradi', d: 'Yashirin matn, sizib chiqish va modeldan tashqaridagi himoya qatlamlari.', load: () => import('./scenes/prompt-injection.js') },
  { id: 'subagent', kind: 'flow', vol: 5, ch: 7, t: 'Subagentlar: parallel qidiruv va reviewer', d: '135k token o‘qildi, asosiy kontekstga 1.5k — qanday.', load: () => import('./scenes/subagent.js') },
  { id: 'hooklar', kind: 'flow', vol: 5, ch: 8, t: 'Hook’lar: majburiy qoidalar', d: 'PreToolUse bloklaydi, PostToolUse formatlaydi, Stop testni majbur qiladi.', load: () => import('./scenes/hooklar.js') },
  { id: 'agent-ci', kind: 'flow', vol: 5, ch: 13, t: 'CI’dagi agent: PR review va fork xavfi', d: '`claude -p`, cheklangan token va `pull_request_target` tuzog‘i.', load: () => import('./scenes/agent-ci.js') },
  { id: 'load-balancer', kind: 'widget', vol: 3, ch: 10, t: 'Load balancer: kimga berish kerak?', d: 'Round robin, least connections va “ikkitadan yaxshisi”: p95 va navbatni jonli kuzating.', load: () => import('./widgets/LoadBalancer.vue') },
  { id: 'retry', kind: 'widget', vol: 2, ch: 11, t: 'Qayta urinish va thundering herd', d: 'Yiqilgan xizmatni darhol qayta urinishlar qanday “o‘ldiradi”, jitter va circuit breaker esa qutqaradi.', load: () => import('./widgets/Retry.vue') },
  { id: 'rate-limit', kind: 'widget', vol: 2, ch: 10, t: 'Rate limit: uch algoritm', d: 'Fixed window, sliding window va token bucket bir xil trafikda.', load: () => import('./widgets/RateLimit.vue') },
  { id: 'sql-tartib', kind: 'widget', vol: 3, ch: 1, t: 'SQL so‘rovi qaysi tartibda bajariladi', d: 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT: qatorlar ko‘z oldingizda filtrlanadi.', load: () => import('./widgets/SqlTartib.vue') },
  { id: 'join', kind: 'widget', vol: 3, ch: 1, t: 'JOIN turlari', d: 'INNER, LEFT, RIGHT, FULL — qaysi qator natijaga tushadi, qayerda NULL chiqadi.', load: () => import('./widgets/JoinTuri.vue') },
  { id: 'indeks', kind: 'widget', vol: 3, ch: 4, t: 'Indeks: B-daraxt va to‘liq skan', d: 'Jadval hajmi va tanlovni o‘zgartiring — PostgreSQL qachon indeksni ishlatmasligini ko‘ring.', load: () => import('./widgets/Indeks.vue') },
  { id: 'keyingi-token', kind: 'widget', vol: 4, ch: 1, t: 'Model keyingi so‘zni qanday tanlaydi', d: 'Ehtimollar, harorat va top-p: nega bir xil savolga har xil javob.', load: () => import('./widgets/KeyingiToken.vue') },
  { id: 'vektor', kind: 'widget', vol: 4, ch: 6, t: 'Vektor qidiruv: ma’no xaritasi', d: 'Savol nuqtasini suring: top-k va chegara qaysi hujjatlarni tanlaydi.', load: () => import('./widgets/Vektor.vue') },
  { id: 'kontekst', kind: 'widget', vol: 5, ch: 4, t: 'Kontekst oynasi nimaga ketadi', d: 'Fayllar, loglar, MCP va suhbat: oyna qanday to‘ladi va /compact nima qiladi.', load: () => import('./widgets/Kontekst.vue') },
  { id: 'ruxsatlar', kind: 'widget', vol: 5, ch: 10, t: 'Ruxsatlar: deny → ask → allow → rejim', d: 'Buyruq va qoidalarni o‘zgartiring, qaror qayerda qabul qilinishini ko‘ring.', load: () => import('./widgets/Ruxsat.vue') },
]

export const simById = id => SIMS.find(s => s.id === id)
export const simsOf = (vol, ch) => SIMS.filter(s => s.vol === vol && (ch == null || s.ch === ch))

// ko‘rilgan simulyatsiyalar — faqat shu brauzerda (XP bermaydi)
const KEY = 'fq-sims'
export const seen = reactive(read())
function read() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch { return {} } }
export function markSeen(id) { if (seen[id]) return; seen[id] = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(seen)) } catch { /* xotira yo‘q */ } }
