// Agent SDK: sizning kodingiz siklni boshqaradi
const nodes = {
  y: { label: 'Sizning ilovangiz', sub: 'query({ … })', icon: 'server', x: 8, y: 50, mx: 24, my: 9, c: 'blue' },
  q: { label: 'Agent sikli', sub: 'SDK ichida', icon: 'loop', x: 44, y: 50, mx: 74, my: 34, c: 'violet' },
  c: { label: 'Claude API', sub: 'model', icon: 'sparkle', x: 72, y: 14, mx: 24, my: 54, c: 'violet' },
  t: { label: 'Asboblar', sub: 'Read, Bash, MCP', icon: 'tool', x: 92, y: 60, mx: 78, my: 66, c: 'teal' },
  u: { label: 'canUseTool()', sub: 'sizning qaroringiz', icon: 'shield', x: 52, y: 92, mx: 30, my: 88, c: 'amber' },
}
const kinds = { p: ['Topshiriq', 'blue'], m: ['Model', 'violet'], t: ['Asbob', 'teal'], s: ['Xabar oqimi', 'green'], u: ['Ruxsat', 'amber'], no: ['Rad', 'coral'] }
export default {
  title: 'Agent SDK: sikl tayyor, qaror sizniki', nodes, kinds, intro: '**Agent SDK** — Claude Code’ning ichki mexanizmi kutubxona ko‘rinishida. Fayl o‘qish, buyruq ishlatish va aylanma unda tayyor. **Maqsad, chegara va ruxsat** — sizdan.', watch: ['Dasturingiz nechta xabar oldi?', 'Nima uchun sizdan so‘raldi?'],
  variants: [
    { id: 'run', label: 'Oddiy ish', steps: [
      { t: 'query()', d: '`query()` ga vazifa va chegaralar beriladi: ko‘pi bilan 20 qadam (`maxTurns`), 1 dollar (`maxBudgetUsd`).', m: [{ f: 'y', t: 'q', k: 'p', l: '“yiqilgan testni top”' }, { f: 'q', t: 'y', k: 's', l: 'system/init' }] },
      { t: 'Sikl o‘zi aylanadi', d: 'Aylanma o‘zi ishlaydi: model → funksiya → natija → model. Har qadam sizga **xabar** bo‘lib keladi, ekranda ko‘rsatsangiz bo‘ladi.', m: [{ f: 'q', t: 'c', k: 'm', l: 'kontekst' }, { f: 'c', t: 'q', k: 'm', l: 'tool_use: Grep' }, { f: 'q', t: 't', k: 't', l: 'Grep' }, { f: 't', t: 'q', k: 't', l: 'natija' }, { f: 'q', t: 'y', k: 's', l: 'assistant, user' }] },
      { t: 'result', d: 'Oxirgi xabarda holati, narxi va qadamlar soni. **Holatini tekshiring:** tugadi degani uddaladi degani emas.', m: [{ f: 'q', t: 'y', k: 's', l: 'result · $0.12 · 9 turn', p: [['subtype', '`success`'], ['total_cost_usd', '`0.12`'], ['num_turns', '`9`']] }] },
    ], end: { t: 'Qachon SDK, qachon oddiy API', d: 'Fayl va buyruqlar bilan ishlaydigan agentga — SDK. Oddiy chat yoki matnga — 4-tomdagi API: soddaroq va arzonroq.' } },
    { id: 'perm', label: 'Ruxsat so‘rovi', steps: [
      { t: 'Ro‘yxatda bor — so‘ramaydi', d: '`allowedTools` da yozilganlari so‘ramasdan bajariladi: o‘qish, qidirish, test.', m: [{ f: 'c', t: 'q', k: 'm', l: 'Bash: pnpm test' }, { f: 'q', t: 't', k: 't', l: 'bajarildi' }] },
      { t: 'Qoida yo‘q — sizdan so‘raydi', d: '`git push` ro‘yxatda yo‘q, shuning uchun sizning funksiyangizdan so‘raldi (`canUseTool`). U odamga tugma ko‘rsatishi yoki darhol rad etishi mumkin.', m: [{ f: 'c', t: 'q', k: 'm', l: 'Bash: git push' }, { f: 'q', t: 'u', k: 'u', l: 'mumkinmi?' }, { f: 'u', t: 'q', k: 'no', l: 'deny: “faqat PR”' }] },
      { t: 'Agent boshqa yo‘l topdi', d: 'Rad etish sababi modelga qaytdi va u boshqa yo‘lni tanladi: `gh pr create`. Shuning uchun sababga **o‘rniga nima qilishni** ham yozing.', m: [{ f: 'q', t: 'c', k: 'm', l: '“faqat PR”' }, { f: 'c', t: 'q', k: 'm', l: 'gh pr create' }], ask: { q: '`allowedTools: ["Read"]` yozdingiz. Agent `Bash` ni chaqira oladimi?', o: ['Yo‘q, faqat Read', 'Ha, urinib ko‘radi: bu ro‘yxat faqat **so‘ramay** o‘tadiganlar', 'Bash o‘chirilgan'], a: 1, w: 'Taqiqlash uchun — `disallowedTools` yoki `permissionMode: "dontAsk"`.' } },
    ], end: { t: 'Uch qulf', d: 'Uch xil: `disallowedTools` — umuman mumkin emas, `allowedTools` — so‘ramasdan, qolgani — sizning funksiyangiz hal qiladi. Serverda ishlatsangiz, alohida konteyner ham kerak.' } },
  ],
}
