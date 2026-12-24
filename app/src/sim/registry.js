// Barcha simulyatsiyalar ro‘yxati. `vol`/`ch` — qaysi bobga tegishli, `load` — kod bo‘linishi (lazy chunk).
import { reactive } from 'vue'

export const KINDS = { flow: ['Oqim', 'scene'], trace: ['Kod ijrosi', 'code'], widget: ['Sozlanadigan', 'sliders'] }

export const SIMS = [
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
